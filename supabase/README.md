# Supabase membership and cloud saves

Project: `yixiisland` (`eyutmgjwcfpefoptdcfz`), RMS v2, Singapore.

The migration in `migrations/20261207090000_member_cloud_save.sql` has been applied to this project. Apply migrations through Supabase migrations tooling; do not rerun this initial migration on an existing schema.

## Configuration

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in local `.env.local` and the Vercel project's Preview/Production environments. Only the project URL and public key are returned by `/api/public-config`. Never put a secret/service-role key in the browser or repository.

Auth uses Supabase email/password login and registration. At the user's explicit request, email confirmation is disabled: registration immediately creates a signed-in session and does not send a confirmation email. Email-format identifiers are not proof of mailbox ownership. The UI does not offer email-link login or password-reset email. Remember the password; recovery would require a separate, explicitly configured flow. SMTP is not needed for this mode. The default Site URL is `https://yixi-island.vercel.app`.

## Stored data

- `auth.users`: authentication identity and email, managed by Supabase Auth.
- `yixi_member_profiles`: display name, birth date/time/gender, time certainty, avatar and tutorial progress.
- `yixi_member_saves`: readings, questions/answers, wishes, zodiac visits and blessings as versioned JSON progress.
- `yixi_consultations`: independently stored questions/answers, conversation IDs, timestamps and pending/answered/failed/offline states. History search and cursor pagination always query Supabase. Existing JSON consultation records are migrated into this table; new game progress JSON excludes duplicate consultation storage.

Both public tables use row-level security keyed to `auth.uid()`. Anonymous users have no table or RPC access. The save RPC atomically updates both tables, and rejects stale revisions with `40001`. Members must choose explicitly between cloud/local versions after a conflict.

Guest data stays under local `zhiming`. Each signed-in account has a separate local cache. Guest data is imported only when the member explicitly chooses it. A successful explicit signout removes the member cache; failed/offline dirty saves block explicit signout until synced. This avoids losing pending progress or exposing one account's save through another account's UI.

Updated storage policy: new game saves require a signed-in member and Supabase is authoritative on load. Clean local caches are not read and are removed after successful sync. Per-account local data is only an unsynced outbox for failed writes. The old `zhiming` guest data is retained solely for explicit one-time import; new guest actions do not write game progress. Logout clears the active game state rather than loading a guest save.

## Verification

Run `npm test` for state, conflict and API regressions. `scripts/verify-supabase-live.js` and `scripts/verify-membership-ui.js` use disposable test identities/configuration supplied through files in `/tmp`; credentials are not committed. They verify real Auth, RPC saves, RLS isolation and fresh-browser restoration. Delete only the test identities created for that verification after finishing.
