# Project workflow

- Canonical repository: https://github.com/ronfatt/yixiisland.git
- User preference: push completed changes to GitHub before deploying to Vercel.
- After implementation and verification, commit and push to GitHub first. Deploy that revision to Vercel afterward when deployment is authorized.
- Never commit real API keys, `.env` files, `.vercel`, `node_modules`, `dist`, or `output` artifacts. `.env.example` may be committed with empty placeholders.
- Keep the mobile game UI compact and retain its three bottom navigation entries.
- Supabase project: `yixiisland` (`eyutmgjwcfpefoptdcfz`), RMS v2, Singapore. Preserve RLS and atomic revision checks. All new game saves require login; read saved member data from Supabase. Local storage is only for auth sessions, a per-account unsynced outbox and explicit legacy guest import. Never use a clean local cache as the authoritative save or automatically import guest data.
- Consultation history lives in `yixi_consultations`; record a pending question before the AI request, update the same ID for its answer, and read history through the owner-filtered search/pagination RPC.
- Current Git-connected Vercel project is `yixi-island` (`prj_dX35R5GYbYjf9M0Ktcm3MSvMsEQ3`), main domain `https://yixi-island.vercel.app`. The older `yixi-shrine-island` project is separate. Check the active project's environment variables before deploying.
- User explicitly chose email/password signup without email verification or emails. Supabase Confirm email is off. Do not re-enable it or add email-link/reset flows without a new user request.

- Player-visible copy must not mention infrastructure/provider brands (Supabase, Vercel, OpenAI). Use simple game language; retain necessary privacy disclosure and clear offline-answer labels without vendor names.
- Support Chinese and English through i18n.js; include getLanguage() in new reading/chat requests. Preserve original user input and stored consultation text. Account language preference is the validated zh/en progress field; do not add a local authoritative preference cache. Keep translation/API keys server-side.
- Independent multi-game admin app lives in `admin/`, deployed as `rms-games-admin` (`prj_EuGkCSaeQUhL3cVy4URz8N558e0Q`), root directory `admin`. Keep game and admin builds separate. Administrator grants live only in private `game_admin_private.operators`, never editable user metadata or client code; privileged RPCs must validate grant and live session before reading member data. Do not expose passwords or auth tokens. Analytics must never contain names, emails, birth details or consultation content.
