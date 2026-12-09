Here is the consolidated list of the 6 GitHub Actions automations that run inside your free $12/month (2,000 Linux minutes) credit with zero external paid APIs:

Code Quality & Security Scanning

Runs TypeScript checks (tsc --noEmit), ESLint, dependency vulnerability audits (npm audit), and GitHub’s native CodeQL security scanner on every push or pull request.

Free AI Pull Request Reviewer

Grabs git diff on every PR and sends it to GitHub Models (gpt-4o-mini / Llama-3.3-70B) using your built-in GITHUB_TOKEN (no external API key needed) to post automated bug and security feedback.

Automated Builds & Release Packaging

Triggers when you push a version tag (e.g., v1.0.0), compiles cross-platform builds or bundles, generates release notes, and publishes a downloadable .zip or binary on your repo's Releases page.

Scheduled Cloud Workers (Cron Jobs)

Runs automated scripts on a timer (e.g., daily backups, API data snapshots, web scrapers, or uptime health checks that open a GitHub Issue if your site goes down) without keeping your PC awake.

Repo & Issue Housekeeping

Automatically tags PRs (frontend, backend, docs) based on modified folders, closes stale issues/PRs after inactivity, or auto-updates stats and docs in your README.md.

Headless Browser E2E & Visual Testing

Launches real headless Chromium via Playwright or Cypress on Ubuntu runners to test full user flows and save UI screenshots/traces as downloadable artifacts.
