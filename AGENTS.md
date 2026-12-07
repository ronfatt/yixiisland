# Project workflow

- Canonical repository: https://github.com/ronfatt/yixiisland.git
- User preference: push completed changes to GitHub before deploying to Vercel.
- After implementation and verification, commit and push to GitHub first. Deploy that revision to Vercel afterward when deployment is authorized.
- Never commit real API keys, `.env` files, `.vercel`, `node_modules`, `dist`, or `output` artifacts. `.env.example` may be committed with empty placeholders.
- Keep the mobile game UI compact and retain its three bottom navigation entries.
- Supabase project: `yixiisland` (`eyutmgjwcfpefoptdcfz`), RMS v2, Singapore. Preserve RLS, per-account local caches and atomic revision checks. Never automatically import guest data into an account.
- Current Git-connected Vercel project is `yixi-island` (`prj_dX35R5GYbYjf9M0Ktcm3MSvMsEQ3`), main domain `https://yixi-island.vercel.app`. The older `yixi-shrine-island` project is separate. Check the active project's environment variables before deploying.
- User explicitly chose email/password signup without email verification or emails. Supabase Confirm email is off. Do not re-enable it or add email-link/reset flows without a new user request.
