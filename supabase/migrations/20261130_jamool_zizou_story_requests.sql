-- Zizou's private print and publication submissions.
begin;

create table if not exists public.jamool_story_books (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  summary text not null,
  attribution jsonb,
  layout text not null check (layout in ('single', 'spread')),
  scenes jsonb not null check (jsonb_typeof(scenes) = 'array' and jsonb_array_length(scenes) between 1 and 8),
  created_at timestamptz not null default now()
);

create table if not exists public.jamool_story_requests (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.jamool_story_books(id) on delete cascade,
  kind text not null check (kind in ('print', 'publish')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (book_id, kind)
);

create index if not exists jamool_story_requests_queue_idx on public.jamool_story_requests (status, created_at desc);
alter table public.jamool_story_books enable row level security;
alter table public.jamool_story_requests enable row level security;
revoke all on public.jamool_story_books, public.jamool_story_requests from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jamool-story-books', 'jamool-story-books', false, 2400000, array['image/webp'])
on conflict (id) do nothing;

create or replace function public.jamool_can_read_story_art(object_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.jamool_story_books b
    where (storage.foldername(object_path))[1] = b.owner_id::text
      and (storage.foldername(object_path))[2] = b.id::text
      and (
        b.owner_id = auth.uid() or public.jamool_has_role(array['admin'])
        or exists (select 1 from public.jamool_story_requests r where r.book_id = b.id and r.kind = 'publish' and r.status = 'approved')
      )
  );
$$;

drop policy if exists jamool_story_art_upload on storage.objects;
create policy jamool_story_art_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'jamool-story-books'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[1-8]\.webp$'
);

drop policy if exists jamool_story_art_read on storage.objects;
create policy jamool_story_art_read on storage.objects for select to anon, authenticated using (
  bucket_id = 'jamool-story-books'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.jamool_can_read_story_art(name)
  )
);

create or replace function public.jamool_submit_story_book(
  requested_book uuid, request_kind text, book_title text, book_summary text,
  book_attribution jsonb, book_layout text, book_scenes jsonb, adult_consent boolean
)
returns table (ticket uuid, state text)
language plpgsql security definer set search_path = '' as $$
declare
  owner uuid := auth.uid();
  existing public.jamool_story_books;
  scene jsonb;
  scene_index integer := 0;
begin
  if owner is null or adult_consent is distinct from true then
    raise exception 'adult consent required';
  end if;
  if requested_book is null or request_kind is null or request_kind not in ('publish', 'print') then
    raise exception 'invalid request';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner::text, 0));
  select * into existing from public.jamool_story_books where id = requested_book;
  if found and existing.owner_id <> owner then
    raise exception 'invalid request';
  end if;
  return query select r.id, r.status from public.jamool_story_requests r where r.book_id = requested_book and r.kind = request_kind;
  if found then return; end if;
  if (select count(*) from public.jamool_story_requests r join public.jamool_story_books b on b.id = r.book_id
      where b.owner_id = owner and r.created_at > now() - interval '24 hours') >= 12 then
    raise exception 'story request limit';
  end if;

  if existing.id is null then
    if book_title is null or char_length(trim(book_title)) not between 1 and 160
      or book_summary is null or char_length(book_summary) > 700
      or book_layout is null or book_layout not in ('single', 'spread')
      or jsonb_typeof(book_scenes) is distinct from 'array' then raise exception 'invalid book'; end if;
    if jsonb_array_length(book_scenes) not between 1 and 8 then raise exception 'invalid book'; end if;
    if book_attribution is not null and (
      jsonb_typeof(book_attribution) <> 'object'
      or char_length(coalesce(book_attribution->>'title', '')) not between 1 and 160
      or char_length(coalesce(book_attribution->>'author', '')) not between 1 and 160
    ) then raise exception 'invalid book attribution'; end if;

    for scene in select value from pg_catalog.jsonb_array_elements(book_scenes) loop
      scene_index := scene_index + 1;
      if jsonb_typeof(scene) <> 'object' or scene - 'title' - 'text' <> '{}'::jsonb
        or jsonb_typeof(scene->'title') is distinct from 'string'
        or jsonb_typeof(scene->'text') is distinct from 'string'
        or char_length(trim(scene->>'title')) not between 1 and 110
        or char_length(trim(scene->>'text')) not between 1 and 1700
      then raise exception 'invalid scene'; end if;
      if not exists (
        select 1 from storage.objects o where o.bucket_id = 'jamool-story-books'
          and o.name = owner::text || '/' || requested_book::text || '/' || scene_index || '.webp'
      ) then raise exception 'story art incomplete'; end if;
    end loop;
    insert into public.jamool_story_books (id, owner_id, title, summary, attribution, layout, scenes)
    values (requested_book, owner, trim(book_title), book_summary,
      case when book_attribution is not null then jsonb_build_object('title', book_attribution->>'title', 'author', book_attribution->>'author') end,
      book_layout, book_scenes);
  end if;
  return query insert into public.jamool_story_requests (book_id, kind)
    values (requested_book, request_kind) returning id, status;
end;
$$;

create or replace function public.jamool_review_story_request(request_id uuid, decision text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.jamool_has_role(array['admin']) then raise exception 'staff only'; end if;
  if decision is null or decision not in ('approved','rejected') then raise exception 'invalid decision'; end if;
  update public.jamool_story_requests set status = decision, reviewed_at = now()
  where id = request_id and status = 'pending';
  if not found then raise exception 'request already reviewed'; end if;
end;
$$;

create or replace function public.jamool_story_review_queue()
returns table (id uuid, book_id uuid, title text, kind text, status text, created_at timestamptz, contact text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.jamool_has_role(array['admin']) then raise exception 'staff only'; end if;
  return query
    select r.id, r.book_id, b.title, r.kind, r.status, r.created_at,
      case when r.kind = 'print' then u.email::text else null::text end
    from public.jamool_story_requests r
    join public.jamool_story_books b on b.id = r.book_id
    join auth.users u on u.id = b.owner_id
    order by (r.status <> 'pending'), r.created_at desc limit 150;
end;
$$;

create or replace function public.jamool_published_story_books()
returns table (id uuid, title text, cover_path text, pages integer)
language sql stable security definer set search_path = '' as $$
  select b.id, b.title, b.owner_id::text || '/' || b.id::text || '/1.webp', jsonb_array_length(b.scenes)
  from public.jamool_story_books b
  join public.jamool_story_requests r on r.book_id = b.id
  where r.kind = 'publish' and r.status = 'approved'
  order by r.reviewed_at desc limit 100;
$$;

create or replace function public.jamool_read_story_book(requested_book uuid)
returns table (id uuid, title text, summary text, attribution jsonb, layout text, scenes jsonb, art_prefix text)
language sql stable security definer set search_path = '' as $$
  select b.id, b.title, b.summary, b.attribution, b.layout, b.scenes, b.owner_id::text || '/' || b.id::text
  from public.jamool_story_books b
  where b.id = requested_book and (
    b.owner_id = auth.uid() or public.jamool_has_role(array['admin'])
    or exists (select 1 from public.jamool_story_requests r where r.book_id = b.id and r.kind = 'publish' and r.status = 'approved')
  );
$$;

revoke execute on function public.jamool_can_read_story_art(text),
  public.jamool_submit_story_book(uuid,text,text,text,jsonb,text,jsonb,boolean),
  public.jamool_review_story_request(uuid,text), public.jamool_story_review_queue(),
  public.jamool_published_story_books(), public.jamool_read_story_book(uuid) from public, anon, authenticated;
grant execute on function public.jamool_submit_story_book(uuid,text,text,text,jsonb,text,jsonb,boolean),
  public.jamool_review_story_request(uuid,text), public.jamool_story_review_queue() to authenticated;
grant execute on function public.jamool_can_read_story_art(text), public.jamool_published_story_books(),
  public.jamool_read_story_book(uuid) to anon, authenticated;

commit;
