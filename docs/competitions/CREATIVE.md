# Creative competitions (المسابقات الإبداعية)

Stories, drawings, videos and photos. Families, schools and kindergartens submit their children's work; the association's team reviews it; registered accounts vote; a jury scores; the platform ranks the winners.

## Pages
| Route | What |
|---|---|
| `/competitions/creative` | Hub: kinds, competition cards with live phase, how to take part, how winners are chosen |
| `/competitions/creative/[slug]` | Competition: timeline, what you can do now, gallery with hearts, leaderboard (podium + table), rules and prizes |
| `/competitions/creative/[slug]/submit` | 3 steps: child → work (file or written story) → consent and send |
| `/account` | Sign in / sign up, account kind (parent, school, kindergarten), children (first name + age + emblem), my entries and their status |
| `/competitions/creative/review` | Team console: review queue, jury scoring, results preview, competition editor (admin), team roles (admin) |

## Data (Supabase, the association's «website» project)
All objects are prefixed `jamool_` and protected by row level security. Schema, triggers and functions: `supabase/migrations/20261129_jamool_creative_competitions.sql`.

- Children never log in. An adult account adds them with first name and age only; only those two appear publicly.
- Files go to the private bucket `jamool-entries` under the uploader's folder; the public can read a file only once its entry is approved.
- Every rule is enforced in the database (not only in the UI):
  - submissions only inside the window, for your own child, inside the age range, up to `max_entries_per_child`; entries always start `pending`;
  - only reviewers/admins approve or reject; owners may withdraw a pending entry;
  - votes: signed-in accounts with a Jamool profile, only approved entries, only in the voting window, never for your own child, one per entry, up to `max_votes_per_account` per competition (default 3); votes can be taken back during the window;
  - jury scores: judges/admins only, approved entries only, one score card per judge per entry.

## Scoring
- Jury score (0–100) = average over judges of mean(creativity, theme, quality, effort) × 10.
- Public score (0–100) = votes ÷ max(top vote count, 10) × 100. The floor of 10 stops one or two votes from swinging a small competition.
- Final = `jury_weight` × jury + (1 − `jury_weight`) × public. `jury_weight` defaults to 0.60 and is set per competition.
- Ties: higher jury score, then more votes (standard competition ranking: 1, 2, 2, 4).
- Before `results_at` the public sees only the live vote ranking; the team sees the full scores. After `results_at` everyone sees the final ranking.

## Roles
- The owner email in `jamool_settings` becomes **admin** the first time it creates a Jamool account.
- The admin adds **reviewers** and **judges** from the console (Team tab) by the email they registered with.

## Setup notes
- Env vars (set on Vercel): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (public, RLS protects the data).
- Sign-up uses Supabase email confirmation. Add the Jamool site URL (e.g. `https://jamool.vercel.app/**`) to Supabase → Authentication → URL Configuration → Redirect URLs, so confirmation and password-reset links come back to `/account`.
- New Jamool sign-ups also get the association website's default `member` profile (its existing `on_auth_user_created` trigger).
