-- Jamool creative competitions (stories, drawings, videos, photos).
-- Lives in the association's Supabase project next to its website; every
-- object is prefixed jamool_ and guarded by row level security.
--
-- People: adults sign in (parent, school or kindergarten accounts). Children
-- never have their own login: an account adds its children (first name and
-- age only) and submits for them with a guardian's consent.
-- Staff: admin (everything), reviewer (approves or rejects uploads), judge
-- (scores approved works). The owner email in jamool_settings becomes admin
-- on first sign-up.
-- Winners: final = jury_weight × jury score + (1 − jury_weight) × public score,
-- both 0–100. Jury score = the judges' average of four 1–10 criteria × 10.
-- Public score = votes ÷ the most votes any entry got × 100, where that top
-- count is taken as at least 10 so a handful of votes cannot swing a result.
-- Ties: higher jury score, then more votes.
-- Votes: signed-in accounts only, inside the voting window, never for their
-- own child's work, at most max_votes_per_account per competition.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables
create table if not exists public.jamool_settings (
  id int primary key default 1 check (id = 1),
  owner_email text
);

create table if not exists public.jamool_accounts (
  id uuid primary key references auth.users (id) on delete cascade,
  kind text not null default 'parent' check (kind in ('parent', 'school', 'kindergarten')),
  display_name text not null check (char_length(display_name) between 2 and 60),
  org_name text check (org_name is null or char_length(org_name) <= 80),
  city text check (city is null or char_length(city) <= 40),
  created_at timestamptz not null default now()
);

create table if not exists public.jamool_staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'reviewer', 'judge')),
  created_at timestamptz not null default now()
);

create table if not exists public.jamool_children (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.jamool_accounts (id) on delete cascade,
  first_name text not null check (char_length(first_name) between 2 and 24),
  age int not null check (age between 3 and 15),
  avatar text not null default 'star',
  created_at timestamptz not null default now()
);
create index if not exists jamool_children_account on public.jamool_children (account_id);

create table if not exists public.jamool_competitions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  title text not null,
  kind text not null check (kind in ('story', 'drawing', 'video', 'photo')),
  theme text not null default '',
  description text not null default '',
  rules text[] not null default '{}',
  prizes text[] not null default '{}',
  age_min int not null default 4,
  age_max int not null default 12,
  opens_at timestamptz not null,
  submit_until timestamptz not null,
  vote_from timestamptz not null,
  vote_until timestamptz not null,
  results_at timestamptz not null,
  jury_weight numeric(3, 2) not null default 0.60 check (jury_weight between 0 and 1),
  max_votes_per_account int not null default 3 check (max_votes_per_account between 1 and 20),
  max_entries_per_child int not null default 1 check (max_entries_per_child between 1 and 5),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (opens_at < submit_until and submit_until <= vote_from and vote_from < vote_until and vote_until <= results_at)
);

create table if not exists public.jamool_entries (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.jamool_competitions (id) on delete cascade,
  child_id uuid not null references public.jamool_children (id) on delete cascade,
  account_id uuid not null references public.jamool_accounts (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 60),
  body text check (body is null or char_length(body) <= 8000),
  media_path text,
  media_type text not null check (media_type in ('image', 'video', 'pdf', 'text')),
  consent boolean not null check (consent),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'withdrawn')),
  review_note text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (media_path is not null or body is not null)
);
create index if not exists jamool_entries_comp on public.jamool_entries (competition_id, status);
create index if not exists jamool_entries_account on public.jamool_entries (account_id);

create table if not exists public.jamool_votes (
  entry_id uuid not null references public.jamool_entries (id) on delete cascade,
  voter_id uuid not null references auth.users (id) on delete cascade,
  competition_id uuid not null references public.jamool_competitions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entry_id, voter_id)
);
create index if not exists jamool_votes_voter on public.jamool_votes (voter_id, competition_id);

create table if not exists public.jamool_jury_scores (
  entry_id uuid not null references public.jamool_entries (id) on delete cascade,
  judge_id uuid not null references auth.users (id) on delete cascade,
  creativity smallint not null check (creativity between 1 and 10),
  theme smallint not null check (theme between 1 and 10),
  quality smallint not null check (quality between 1 and 10),
  effort smallint not null check (effort between 1 and 10),
  note text check (note is null or char_length(note) <= 400),
  updated_at timestamptz not null default now(),
  primary key (entry_id, judge_id)
);

-- ---------------------------------------------------------------- helpers
create or replace function public.jamool_has_role(roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.jamool_staff s where s.user_id = auth.uid() and (s.role = 'admin' or s.role = any (roles)));
$$;

create or replace function public.jamool_phase(c public.jamool_competitions)
returns text language sql stable set search_path = '' as $$
  select case
    when now() < c.opens_at then 'soon'
    when now() < c.submit_until then 'submit'
    when now() < c.vote_from then 'review'
    when now() < c.vote_until then 'vote'
    when now() < c.results_at then 'judging'
    else 'results' end;
$$;

-- the owner becomes admin on their first Jamool account
create or replace function public.jamool_on_account()
returns trigger language plpgsql security definer set search_path = '' as $$
declare owner text;
begin
  select lower(owner_email) into owner from public.jamool_settings where id = 1;
  if owner is not null and owner = (select lower(email) from auth.users where id = new.id) then
    insert into public.jamool_staff (user_id, role) values (new.id, 'admin') on conflict (user_id) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists jamool_on_account on public.jamool_accounts;
create trigger jamool_on_account after insert on public.jamool_accounts for each row execute function public.jamool_on_account();

-- entries: inside the submission window, own child, within the per-child limit; always start pending
create or replace function public.jamool_entry_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare c public.jamool_competitions; n int;
begin
  if tg_op = 'INSERT' then
    select * into c from public.jamool_competitions where id = new.competition_id;
    if c.status <> 'published' or public.jamool_phase(c) <> 'submit' then
      raise exception 'jamool: submissions are closed';
    end if;
    if not exists (select 1 from public.jamool_children ch where ch.id = new.child_id and ch.account_id = new.account_id) then
      raise exception 'jamool: not your child';
    end if;
    if (select age from public.jamool_children where id = new.child_id) not between c.age_min and c.age_max then
      raise exception 'jamool: age outside this competition';
    end if;
    select count(*) into n from public.jamool_entries e
      where e.competition_id = new.competition_id and e.child_id = new.child_id and e.status <> 'withdrawn';
    if n >= c.max_entries_per_child then
      raise exception 'jamool: entry limit reached';
    end if;
    new.status := 'pending';
    new.review_note := null; new.reviewed_by := null; new.reviewed_at := null;
    new.created_at := now();
    return new;
  end if;
  -- a deleted reviewer account only clears the link (foreign key set null)
  if new.reviewed_by is null and old.reviewed_by is not null
     and (to_jsonb(new) - 'reviewed_by') = (to_jsonb(old) - 'reviewed_by') then
    return new;
  end if;
  -- UPDATE: staff may review; the owner may only withdraw a pending entry
  if public.jamool_has_role(array['reviewer']) then
    if new.status is distinct from old.status then
      new.reviewed_by := auth.uid(); new.reviewed_at := now();
    end if;
    return new;
  end if;
  if old.account_id = auth.uid() and old.status = 'pending' and new.status = 'withdrawn'
     and new.title = old.title and new.body is not distinct from old.body and new.media_path is not distinct from old.media_path then
    return new;
  end if;
  raise exception 'jamool: not allowed';
end $$;
drop trigger if exists jamool_entry_guard on public.jamool_entries;
create trigger jamool_entry_guard before insert or update on public.jamool_entries for each row execute function public.jamool_entry_guard();

-- votes: approved entry, voting window, not your own child, per-competition cap
create or replace function public.jamool_vote_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare e public.jamool_entries; c public.jamool_competitions; n int;
begin
  select * into e from public.jamool_entries where id = new.entry_id;
  if e.id is null or e.status <> 'approved' then raise exception 'jamool: entry not open for votes'; end if;
  select * into c from public.jamool_competitions where id = e.competition_id;
  if public.jamool_phase(c) <> 'vote' then raise exception 'jamool: voting is closed'; end if;
  if e.account_id = new.voter_id then raise exception 'jamool: cannot vote for your own child'; end if;
  if not exists (select 1 from public.jamool_accounts a where a.id = new.voter_id) then raise exception 'jamool: account required'; end if;
  new.competition_id := e.competition_id;
  select count(*) into n from public.jamool_votes v where v.voter_id = new.voter_id and v.competition_id = e.competition_id;
  if n >= c.max_votes_per_account then raise exception 'jamool: vote limit reached'; end if;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists jamool_vote_guard on public.jamool_votes;
create trigger jamool_vote_guard before insert on public.jamool_votes for each row execute function public.jamool_vote_guard();

create or replace function public.jamool_unvote_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare c public.jamool_competitions;
begin
  select * into c from public.jamool_competitions where id = old.competition_id;
  if public.jamool_phase(c) <> 'vote' then raise exception 'jamool: voting is closed'; end if;
  return old;
end $$;
drop trigger if exists jamool_unvote_guard on public.jamool_votes;
create trigger jamool_unvote_guard before delete on public.jamool_votes for each row execute function public.jamool_unvote_guard();

create or replace function public.jamool_jury_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.jamool_has_role(array['judge']) then raise exception 'jamool: judges only'; end if;
  if (select status from public.jamool_entries where id = new.entry_id) <> 'approved' then raise exception 'jamool: entry not approved'; end if;
  new.judge_id := auth.uid();
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists jamool_jury_guard on public.jamool_jury_scores;
create trigger jamool_jury_guard before insert or update on public.jamool_jury_scores for each row execute function public.jamool_jury_guard();

-- ---------------------------------------------------------------- public reads
-- Approved works of one competition, with vote counts and the caller's own votes.
create or replace function public.jamool_gallery(comp uuid)
returns table (
  id uuid, title text, body text, media_path text, media_type text, created_at timestamptz,
  child_name text, child_age int, child_avatar text, account_kind text, org_name text,
  votes bigint, my_vote boolean, mine boolean
) language sql stable security definer set search_path = '' as $$
  select e.id, e.title, e.body, e.media_path, e.media_type, e.created_at,
         ch.first_name, ch.age, ch.avatar, a.kind, case when a.kind = 'parent' then null else a.org_name end,
         (select count(*) from public.jamool_votes v where v.entry_id = e.id),
         exists (select 1 from public.jamool_votes v where v.entry_id = e.id and v.voter_id = auth.uid()),
         e.account_id = auth.uid()
  from public.jamool_entries e
  join public.jamool_children ch on ch.id = e.child_id
  join public.jamool_accounts a on a.id = e.account_id
  join public.jamool_competitions c on c.id = e.competition_id
  where e.competition_id = comp and e.status = 'approved'
    and (c.status = 'published' or public.jamool_has_role(array['reviewer', 'judge']))
  order by e.created_at;
$$;

-- The ranking. Before results_at the public sees the live vote ranking only;
-- staff (and everyone after results_at) see jury, public and final scores.
create or replace function public.jamool_leaderboard(comp uuid)
returns table (
  entry_id uuid, rank bigint, title text, child_name text, child_age int, child_avatar text, org_name text,
  media_path text, media_type text, votes bigint, public_score numeric, jury_score numeric, judges bigint,
  final_score numeric, is_final boolean
) language sql stable security definer set search_path = '' as $$
  with c as (
    select * from public.jamool_competitions where id = comp
      and (status = 'published' or public.jamool_has_role(array['reviewer', 'judge']))
  ), base as (
    select e.id, e.title, e.created_at, e.media_path, e.media_type, ch.first_name, ch.age, ch.avatar,
           case when a.kind = 'parent' then null else a.org_name end as org,
           (select count(*) from public.jamool_votes v where v.entry_id = e.id) as votes,
           (select avg((j.creativity + j.theme + j.quality + j.effort) / 4.0) * 10 from public.jamool_jury_scores j where j.entry_id = e.id) as jury,
           (select count(*) from public.jamool_jury_scores j where j.entry_id = e.id) as judges
    from public.jamool_entries e
    join public.jamool_children ch on ch.id = e.child_id
    join public.jamool_accounts a on a.id = e.account_id
    where e.competition_id = comp and e.status = 'approved' and exists (select 1 from c)
  ), scored as (
    select b.*,
           round(b.votes * 100.0 / greatest(max(b.votes) over (), 10), 1) as pub,
           (select now() >= c.results_at or public.jamool_has_role(array['reviewer', 'judge']) from c) as full_view,
           (select jury_weight from c) as w
    from base b
  ), final as (
    select s.*,
           case when s.full_view then round(coalesce(s.jury, 0), 1) end as jury_out,
           case when s.full_view then round(s.w * coalesce(s.jury, 0) + (1 - s.w) * s.pub, 1) else s.pub end as fin
    from scored s
  )
  select f.id, rank() over (order by f.fin desc, coalesce(f.jury_out, 0) desc, f.votes desc),
         f.title, f.first_name, f.age, f.avatar, f.org, f.media_path, f.media_type,
         f.votes, f.pub, f.jury_out, case when f.full_view then f.judges end, f.fin, f.full_view
  from final f
  order by 2, f.created_at;
$$;

-- Staff queue: every entry of a competition with its child and scores.
create or replace function public.jamool_review_queue(comp uuid)
returns table (
  id uuid, title text, body text, media_path text, media_type text, status text, review_note text, created_at timestamptz,
  child_name text, child_age int, account_name text, account_kind text, org_name text,
  votes bigint, my_score jsonb, jury_avg numeric, judges bigint
) language sql stable security definer set search_path = '' as $$
  select e.id, e.title, e.body, e.media_path, e.media_type, e.status, e.review_note, e.created_at,
         ch.first_name, ch.age, a.display_name, a.kind, a.org_name,
         (select count(*) from public.jamool_votes v where v.entry_id = e.id),
         (select to_jsonb(j) - 'judge_id' - 'entry_id' from public.jamool_jury_scores j where j.entry_id = e.id and j.judge_id = auth.uid()),
         (select round(avg((j.creativity + j.theme + j.quality + j.effort) / 4.0) * 10, 1) from public.jamool_jury_scores j where j.entry_id = e.id),
         (select count(*) from public.jamool_jury_scores j where j.entry_id = e.id)
  from public.jamool_entries e
  join public.jamool_children ch on ch.id = e.child_id
  join public.jamool_accounts a on a.id = e.account_id
  where e.competition_id = comp and public.jamool_has_role(array['reviewer', 'judge'])
  order by case e.status when 'pending' then 0 when 'approved' then 1 else 2 end, e.created_at;
$$;

-- Competition list with live counts for the hub.
create or replace function public.jamool_competition_list()
returns table (
  id uuid, slug text, title text, kind text, theme text, description text, age_min int, age_max int,
  opens_at timestamptz, submit_until timestamptz, vote_from timestamptz, vote_until timestamptz, results_at timestamptz,
  status text, phase text, entries bigint, votes bigint
) language sql stable security definer set search_path = '' as $$
  select c.id, c.slug, c.title, c.kind, c.theme, c.description, c.age_min, c.age_max,
         c.opens_at, c.submit_until, c.vote_from, c.vote_until, c.results_at, c.status, public.jamool_phase(c),
         (select count(*) from public.jamool_entries e where e.competition_id = c.id and e.status = 'approved'),
         (select count(*) from public.jamool_votes v where v.competition_id = c.id)
  from public.jamool_competitions c
  where c.status = 'published' or public.jamool_has_role(array['reviewer', 'judge'])
  order by case public.jamool_phase(c) when 'vote' then 0 when 'submit' then 1 when 'review' then 2 when 'judging' then 3 when 'soon' then 4 else 5 end, c.opens_at desc;
$$;

-- ---------------------------------------------------------------- row level security
alter table public.jamool_settings enable row level security;
alter table public.jamool_accounts enable row level security;
alter table public.jamool_staff enable row level security;
alter table public.jamool_children enable row level security;
alter table public.jamool_competitions enable row level security;
alter table public.jamool_entries enable row level security;
alter table public.jamool_votes enable row level security;
alter table public.jamool_jury_scores enable row level security;

drop policy if exists jamool_settings_admin on public.jamool_settings;
create policy jamool_settings_admin on public.jamool_settings for all to authenticated
  using (public.jamool_has_role(array['admin'])) with check (public.jamool_has_role(array['admin']));

drop policy if exists jamool_accounts_self on public.jamool_accounts;
create policy jamool_accounts_self on public.jamool_accounts for all to authenticated
  using (id = (select auth.uid()) or public.jamool_has_role(array['reviewer'])) with check (id = (select auth.uid()));

drop policy if exists jamool_staff_read on public.jamool_staff;
create policy jamool_staff_read on public.jamool_staff for select to authenticated
  using (user_id = (select auth.uid()) or public.jamool_has_role(array['admin']));
drop policy if exists jamool_staff_admin on public.jamool_staff;
create policy jamool_staff_admin on public.jamool_staff for all to authenticated
  using (public.jamool_has_role(array['admin'])) with check (public.jamool_has_role(array['admin']));

drop policy if exists jamool_children_owner on public.jamool_children;
create policy jamool_children_owner on public.jamool_children for all to authenticated
  using (account_id = (select auth.uid()) or public.jamool_has_role(array['reviewer'])) with check (account_id = (select auth.uid()));

drop policy if exists jamool_competitions_read on public.jamool_competitions;
create policy jamool_competitions_read on public.jamool_competitions for select to anon, authenticated
  using (status = 'published' or public.jamool_has_role(array['reviewer', 'judge']));
drop policy if exists jamool_competitions_admin on public.jamool_competitions;
create policy jamool_competitions_admin on public.jamool_competitions for all to authenticated
  using (public.jamool_has_role(array['admin'])) with check (public.jamool_has_role(array['admin']));

drop policy if exists jamool_entries_read on public.jamool_entries;
create policy jamool_entries_read on public.jamool_entries for select to anon, authenticated
  using (status = 'approved' or account_id = (select auth.uid()) or public.jamool_has_role(array['reviewer', 'judge']));
drop policy if exists jamool_entries_insert on public.jamool_entries;
create policy jamool_entries_insert on public.jamool_entries for insert to authenticated
  with check (account_id = (select auth.uid()));
drop policy if exists jamool_entries_update on public.jamool_entries;
create policy jamool_entries_update on public.jamool_entries for update to authenticated
  using (account_id = (select auth.uid()) or public.jamool_has_role(array['reviewer']));

drop policy if exists jamool_votes_own on public.jamool_votes;
create policy jamool_votes_own on public.jamool_votes for select to authenticated using (voter_id = (select auth.uid()));
drop policy if exists jamool_votes_cast on public.jamool_votes;
create policy jamool_votes_cast on public.jamool_votes for insert to authenticated with check (voter_id = (select auth.uid()));
drop policy if exists jamool_votes_take_back on public.jamool_votes;
create policy jamool_votes_take_back on public.jamool_votes for delete to authenticated using (voter_id = (select auth.uid()));

drop policy if exists jamool_jury_judges on public.jamool_jury_scores;
create policy jamool_jury_judges on public.jamool_jury_scores for all to authenticated
  using (judge_id = (select auth.uid()) or public.jamool_has_role(array['admin']))
  with check (judge_id = (select auth.uid()));

grant execute on function public.jamool_gallery(uuid), public.jamool_leaderboard(uuid), public.jamool_competition_list() to anon, authenticated;
grant execute on function public.jamool_review_queue(uuid) to authenticated;
revoke execute on function public.jamool_review_queue(uuid) from anon;

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jamool-entries', 'jamool-entries', false, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'video/mp4', 'video/webm', 'video/quicktime', 'application/pdf'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types, public = false;

drop policy if exists jamool_entries_upload on storage.objects;
create policy jamool_entries_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'jamool-entries' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists jamool_entries_files_read on storage.objects;
create policy jamool_entries_files_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'jamool-entries' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.jamool_has_role(array['reviewer', 'judge'])
    or exists (select 1 from public.jamool_entries e where e.media_path = name and e.status = 'approved')
  ));
drop policy if exists jamool_entries_files_delete on storage.objects;
create policy jamool_entries_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'jamool-entries' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- triggers are not API endpoints
revoke execute on function public.jamool_entry_guard(), public.jamool_vote_guard(), public.jamool_unvote_guard(), public.jamool_jury_guard(), public.jamool_on_account() from public, anon, authenticated;
-- policies call jamool_has_role for every visitor
grant execute on function public.jamool_has_role(text[]) to anon, authenticated;

-- ---------------------------------------------------------------- staff management (admins)
create or replace function public.jamool_set_role(target_email text, new_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if not public.jamool_has_role(array['admin']) then raise exception 'jamool: admins only'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(target_email));
  if uid is null then raise exception 'jamool: no such account'; end if;
  if new_role is null or new_role = 'none' then
    if uid = auth.uid() then raise exception 'jamool: cannot remove yourself'; end if;
    delete from public.jamool_staff where user_id = uid;
    return 'removed';
  end if;
  if new_role not in ('admin', 'reviewer', 'judge') then raise exception 'jamool: bad role'; end if;
  insert into public.jamool_staff (user_id, role) values (uid, new_role)
    on conflict (user_id) do update set role = excluded.role;
  return 'ok';
end $$;

create or replace function public.jamool_staff_list()
returns table (user_id uuid, email text, name text, role text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.user_id, u.email::text, a.display_name, s.role, s.created_at
  from public.jamool_staff s
  join auth.users u on u.id = s.user_id
  left join public.jamool_accounts a on a.id = s.user_id
  where public.jamool_has_role(array['admin'])
  order by s.created_at;
$$;

revoke execute on function public.jamool_set_role(text, text), public.jamool_staff_list() from public, anon;
grant execute on function public.jamool_set_role(text, text), public.jamool_staff_list() to authenticated;
