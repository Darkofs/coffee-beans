# GitHub Auto-Sync Rule

This project is connected to `https://github.com/Darkofs/coffee-beans.git` (`origin/main`).

After completing any code, asset, or configuration changes in this workspace:
1. Run `npm run build` and `npm run lint` to ensure the project builds cleanly before syncing.
2. Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/sync-github.ps1 -Message "<concise summary>"` (or `npm run sync`) so all changes are automatically committed, pulled (`git pull --rebase --autostash origin main`), and pushed (`git push origin main`) to GitHub.
