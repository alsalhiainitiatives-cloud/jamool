"use client";

/**
 * Creative competitions: the browser talks to Supabase directly with the
 * public key. Every rule (who may submit, vote, review, score) is enforced
 * in the database by row level security and triggers, see
 * supabase/migrations/20261129_jamool_creative_competitions.sql.
 */
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://bbpbixhfklnxvfevnpol.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_k_Wo9RsDeiHmlIO-PwZ4fg_K5djssEZ";
export const BUCKET = "jamool-entries";
export const SUPABASE = { URL, KEY };

let client: SupabaseClient | null = null;
export function db() {
  if (!client) client = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "jamool.auth", detectSessionInUrl: true } });
  return client;
}

/* ------------------------------------------------------------------ types */
export type Kind = "story" | "drawing" | "video" | "photo";
export type Phase = "soon" | "submit" | "review" | "vote" | "judging" | "results";
export type AccountKind = "parent" | "school" | "kindergarten";
export type StaffRole = "admin" | "reviewer" | "judge";
export type EntryStatus = "pending" | "approved" | "rejected" | "withdrawn";
export type MediaType = "image" | "video" | "pdf" | "text";

export type Competition = {
  id: string;
  slug: string;
  title: string;
  kind: Kind;
  theme: string;
  description: string;
  rules: string[];
  prizes: string[];
  age_min: number;
  age_max: number;
  opens_at: string;
  submit_until: string;
  vote_from: string;
  vote_until: string;
  results_at: string;
  jury_weight: number;
  max_votes_per_account: number;
  max_entries_per_child: number;
  status: "draft" | "published" | "archived";
};
export type CompetitionCard = Pick<Competition, "id" | "slug" | "title" | "kind" | "theme" | "description" | "age_min" | "age_max" | "opens_at" | "submit_until" | "vote_from" | "vote_until" | "results_at" | "status"> & {
  phase: Phase;
  entries: number;
  votes: number;
};
export type Account = { id: string; kind: AccountKind; display_name: string; org_name: string | null; city: string | null };
export type Child = { id: string; account_id: string; first_name: string; age: number; avatar: string };
export type GalleryEntry = {
  id: string;
  title: string;
  body: string | null;
  media_path: string | null;
  media_type: MediaType;
  created_at: string;
  child_name: string;
  child_age: number;
  child_avatar: string;
  account_kind: AccountKind;
  org_name: string | null;
  votes: number;
  my_vote: boolean;
  mine: boolean;
};
export type Ranked = {
  entry_id: string;
  rank: number;
  title: string;
  child_name: string;
  child_age: number;
  child_avatar: string;
  org_name: string | null;
  media_path: string | null;
  media_type: MediaType;
  votes: number;
  public_score: number;
  jury_score: number | null;
  judges: number | null;
  final_score: number;
  is_final: boolean;
};
export type MyEntry = {
  id: string;
  title: string;
  status: EntryStatus;
  review_note: string | null;
  media_type: MediaType;
  media_path: string | null;
  created_at: string;
  child_id: string;
  competition: { slug: string; title: string; kind: Kind } | null;
};
export type QueueEntry = {
  id: string;
  title: string;
  body: string | null;
  media_path: string | null;
  media_type: MediaType;
  status: EntryStatus;
  review_note: string | null;
  created_at: string;
  child_name: string;
  child_age: number;
  account_name: string;
  account_kind: AccountKind;
  org_name: string | null;
  votes: number;
  my_score: { creativity: number; theme: number; quality: number; effort: number; note: string | null } | null;
  jury_avg: number | null;
  judges: number;
};

/* ------------------------------------------------------------------ errors */
const MESSAGES: [RegExp, string][] = [
  [/submissions are closed/, "باب المشاركة مغلق الآن."],
  [/not your child/, "اختر طفلًا من أطفال حسابك."],
  [/age outside/, "عمر الطفل خارج الفئة العمرية لهذه المسابقة."],
  [/entry limit/, "شارك هذا الطفل في المسابقة من قبل."],
  [/voting is closed/, "التصويت غير متاح الآن."],
  [/own child/, "لا يمكنك التصويت لعمل طفلك."],
  [/vote limit/, "استخدمت كل أصواتك في هذه المسابقة."],
  [/account required/, "أكمل بيانات حسابك أولًا لتتمكن من التصويت."],
  [/judges only/, "التقييم للمحكّمين فقط."],
  [/admins only/, "هذه الصلاحية للمدير فقط."],
  [/no such account/, "لا يوجد حساب بهذا البريد. اطلب منه التسجيل في جمول أولًا."],
  [/cannot remove yourself/, "لا يمكنك إزالة صلاحيتك بنفسك."],
  [/jamool_competitions_slug_key|duplicate key.*slug/, "هذا الرابط مستخدم لمسابقة أخرى."],
  [/check constraint.*jamool_competitions/, "تحقّق من ترتيب التواريخ: البداية ثم نهاية المشاركة ثم التصويت ثم النتائج."],
  [/duplicate key.*votes/, "صوّتَّ لهذا العمل من قبل."],
  [/Invalid login credentials/, "البريد أو كلمة المرور غير صحيحة."],
  [/Email not confirmed/, "أكّد بريدك الإلكتروني أولًا من الرسالة التي وصلتك."],
  [/already registered|already been registered/, "هذا البريد مسجّل من قبل. سجّل الدخول بدلًا من ذلك."],
  [/Password should be/, "كلمة المرور قصيرة: ٨ أحرف على الأقل."],
  [/rate limit|security purposes/i, "محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا."],
  [/exceeded the maximum allowed size|Payload too large/i, "الملف أكبر من ٥٠ ميغابايت."],
  [/mime type|invalid_mime/i, "نوع الملف غير مدعوم."],
  [/Failed to fetch|NetworkError/i, "تعذّر الاتصال. تحقّق من الإنترنت ثم حاول مجددًا."],
];
export function arabicError(e: unknown) {
  const msg = typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  for (const [re, ar] of MESSAGES) if (re.test(msg)) return ar;
  return "حدث خطأ غير متوقع. حاول مرة أخرى.";
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function must<T>(r: { data: T; error: any }): T {
  if (r.error) throw r.error;
  return r.data as T;
}

/* ------------------------------------------------------------------ session */
export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const sb = db();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

export async function signIn(email: string, password: string) {
  const r = await db().auth.signInWithPassword({ email, password });
  if (r.error) throw r.error;
}
export async function signUp(email: string, password: string, fullName: string) {
  const redirect = typeof window !== "undefined" ? `${window.location.origin}/account` : undefined;
  const r = await db().auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: redirect } });
  if (r.error) throw r.error;
  return { needsConfirm: !r.data.session };
}
export async function resetPassword(email: string) {
  const redirect = typeof window !== "undefined" ? `${window.location.origin}/account` : undefined;
  const r = await db().auth.resetPasswordForEmail(email, { redirectTo: redirect });
  if (r.error) throw r.error;
}
export async function signOut() {
  await db().auth.signOut();
}

/* ------------------------------------------------------------------ account */
export async function getAccount(uid: string) {
  return must(await db().from("jamool_accounts").select("id,kind,display_name,org_name,city").eq("id", uid).maybeSingle()) as Account | null;
}
export async function saveAccount(a: Account) {
  must(await db().from("jamool_accounts").upsert(a));
}
export async function getRoles(uid: string) {
  const rows = must(await db().from("jamool_staff").select("role").eq("user_id", uid)) as { role: StaffRole }[];
  return rows.map((r) => r.role);
}
export async function listChildren(uid: string) {
  return must(await db().from("jamool_children").select("id,account_id,first_name,age,avatar").eq("account_id", uid).order("created_at")) as Child[];
}
export async function addChild(c: Omit<Child, "id">) {
  return must(await db().from("jamool_children").insert(c).select().single()) as Child;
}
export async function removeChild(id: string) {
  must(await db().from("jamool_children").delete().eq("id", id));
}
export async function myEntries(uid: string) {
  return must(
    await db()
      .from("jamool_entries")
      .select("id,title,status,review_note,media_type,media_path,created_at,child_id,competition:jamool_competitions(slug,title,kind)")
      .eq("account_id", uid)
      .order("created_at", { ascending: false }),
  ) as unknown as MyEntry[];
}
export async function withdrawEntry(id: string) {
  must(await db().from("jamool_entries").update({ status: "withdrawn" }).eq("id", id));
}

/* ------------------------------------------------------------------ competitions */
export async function listCompetitions() {
  return must(await db().rpc("jamool_competition_list")) as CompetitionCard[];
}
export async function getCompetition(slug: string) {
  return must(await db().from("jamool_competitions").select("*").eq("slug", slug).maybeSingle()) as Competition | null;
}
export async function saveCompetition(c: Partial<Competition> & { slug: string }) {
  if (c.id) return must(await db().from("jamool_competitions").update(c).eq("id", c.id).select().single()) as Competition;
  return must(await db().from("jamool_competitions").insert(c).select().single()) as Competition;
}
export async function gallery(competitionId: string) {
  return must(await db().rpc("jamool_gallery", { comp: competitionId })) as GalleryEntry[];
}
export async function leaderboard(competitionId: string) {
  return must(await db().rpc("jamool_leaderboard", { comp: competitionId })) as Ranked[];
}
export async function myVoteCount(competitionId: string, uid: string) {
  const r = await db().from("jamool_votes").select("entry_id", { count: "exact", head: true }).eq("competition_id", competitionId).eq("voter_id", uid);
  if (r.error) throw r.error;
  return r.count ?? 0;
}
export async function vote(entryId: string, uid: string, competitionId: string) {
  must(await db().from("jamool_votes").insert({ entry_id: entryId, voter_id: uid, competition_id: competitionId }));
}
export async function unvote(entryId: string, uid: string) {
  must(await db().from("jamool_votes").delete().eq("entry_id", entryId).eq("voter_id", uid));
}

/* ------------------------------------------------------------------ files */
const urlCache = new Map<string, { url: string; until: number }>();
export async function fileUrls(paths: string[]) {
  const now = Date.now();
  const need = [...new Set(paths)].filter((p) => p && (urlCache.get(p)?.until ?? 0) < now);
  if (need.length) {
    const r = await db().storage.from(BUCKET).createSignedUrls(need, 3600);
    if (r.error) throw r.error;
    r.data.forEach((d) => d.signedUrl && d.path && urlCache.set(d.path, { url: d.signedUrl, until: now + 50 * 60 * 1000 }));
  }
  return Object.fromEntries(paths.map((p) => [p, urlCache.get(p)?.url ?? ""]));
}

export function mediaTypeOf(file: File): MediaType | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type === "application/pdf") return "pdf";
  return null;
}

export async function submitEntry(input: {
  uid: string;
  competitionId: string;
  childId: string;
  title: string;
  body: string | null;
  file: File | null;
  onProgress?: (p: number) => void;
}) {
  let media_path: string | null = null;
  let media_type: MediaType = "text";
  if (input.file) {
    const t = mediaTypeOf(input.file);
    if (!t) throw new Error("invalid_mime");
    media_type = t;
    const ext = (input.file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    media_path = `${input.uid}/${crypto.randomUUID()}.${ext}`;
    input.onProgress?.(0.15);
    must(await db().storage.from(BUCKET).upload(media_path, input.file, { contentType: input.file.type, upsert: false }));
    input.onProgress?.(0.85);
  }
  try {
    must(
      await db().from("jamool_entries").insert({
        competition_id: input.competitionId,
        child_id: input.childId,
        account_id: input.uid,
        title: input.title,
        body: input.body,
        media_path,
        media_type,
        consent: true,
      }),
    );
  } catch (e) {
    if (media_path) await db().storage.from(BUCKET).remove([media_path]);
    throw e;
  }
  input.onProgress?.(1);
}

/* ------------------------------------------------------------------ staff */
export async function reviewQueue(competitionId: string) {
  return must(await db().rpc("jamool_review_queue", { comp: competitionId })) as QueueEntry[];
}
export async function setEntryStatus(id: string, status: EntryStatus, note: string | null) {
  must(await db().from("jamool_entries").update({ status, review_note: note }).eq("id", id));
}
export async function saveScore(entryId: string, uid: string, s: { creativity: number; theme: number; quality: number; effort: number; note: string | null }) {
  must(await db().from("jamool_jury_scores").upsert({ entry_id: entryId, judge_id: uid, ...s }));
}
export async function allCompetitions() {
  return must(await db().from("jamool_competitions").select("*").order("opens_at", { ascending: false })) as Competition[];
}

export type StaffMember = { user_id: string; email: string; name: string | null; role: StaffRole; created_at: string };
export async function staffList() {
  return must(await db().rpc("jamool_staff_list")) as StaffMember[];
}
export async function setRole(email: string, role: StaffRole | "none") {
  must(await db().rpc("jamool_set_role", { target_email: email, new_role: role }));
}
export async function updatePassword(password: string) {
  const r = await db().auth.updateUser({ password });
  if (r.error) throw r.error;
}
