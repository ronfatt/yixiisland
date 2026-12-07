# Project workflow

- Canonical repository: https://github.com/ronfatt/yixiisland.git
- User preference: push completed changes to GitHub before deploying to Vercel.
- After implementation and verification, commit and push to GitHub first. Deploy that revision to Vercel afterward when deployment is authorized.
- Never commit real API keys, `.env` files, `.vercel`, `node_modules`, `dist`, or `output` artifacts. `.env.example` may be committed with empty placeholders.
- Keep the mobile game UI compact and retain its three bottom navigation entries.
