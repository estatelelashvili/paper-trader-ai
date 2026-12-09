# Step-by-Step: From Zero to Running GitHub Automation

## 1. Install tools (once)

```
winget install GitHub.cli
npm i -g vercel
```

Close your whole terminal app or VS Code (not just Claude), reopen it, and run `claude --resume`.
A running session keeps the old PATH, so `gh` shows "command not found" until you do this.
Quick workaround: use the full path `"C:\Program Files\GitHub CLI\gh.exe"`.

## 2. Log in (once)

```
gh auth login
vercel login
```

- GitHub: choose GitHub.com, HTTPS, "Login with a web browser", then paste the one-time code.
- Logins are saved on your machine, so Claude can use them too.
- Inside Claude Code, run commands with the `!` prefix, e.g. `! gh auth login`.
- Add the `workflow` permission, required to push files in `.github/workflows/`:
  `gh auth refresh -h github.com -s workflow` (approve in the browser).
  Inside Claude Code the `-h github.com` is required; without it you get "--hostname required when not running interactively".
- Browser login flow: the command prints a one-time code (also copied to your clipboard) and a URL
  (https://github.com/login/device). Open it, paste the code, click Authorize. The command then shows
  "Authentication complete". While it waits it looks stuck; that is normal. Inside Claude Code
  it may move to the background after 2 minutes (`ctrl+b` does this manually); it still finishes once you authorize.
- Check with `gh auth status`.

## 3. Add your API key

1. Get a key at https://aistudio.google.com/apikey.
2. Put it in `.env.local` as `GEMINI_API_KEY=...`. Never commit this file.

## 4. Test the app locally

```
npm install
npm run dev
```

Open http://localhost:3000. Restart the dev server only if you change `.env.local`.

## 5. Create the GitHub repo automatically (no GUI)

Check `git status` first: `.env.local` must NOT be listed.

```
git init
git add .
git commit -m "Initial commit"
git branch -M main
gh repo create paper-trader --public --source=. --remote=origin --push
```

Replace `paper-trader` with your repo name (we used `paper-trader-ai`).
If the push is rejected with "without `workflow` scope", run `gh auth refresh -h github.com -s workflow`, then `git push -u origin main`. Public is needed for free CodeQL and works with Vercel free hosting.

## 6. Watch the automation run

1. Open the repo > **Actions** tab. "Code Quality & Security" starts on the push.
2. CodeQL findings: **Security > Code scanning**.
3. Student demo: create a branch, add a deliberate type error, open a pull request, and watch the check fail.

Terminal shortcut: `gh run list` and `gh run watch`.

## 7. Automation #2: AI PR Reviewer

Reviews every pull request with Gemini (low-cost model) and posts inline feedback.
GitHub Models was retired in July 2026, so this uses your Gemini key as a repo secret.

1. Make sure the `workflow` permission is added (step 2) so you can push `.github/workflows/`.
   Add the secret: `gh secret set GEMINI_API_KEY --repo <owner>/<repo>` and paste the key.
2. The files `.github/workflows/ai-pr-review.yml` and `.github/scripts/ai-review.mjs` must be on `main`.
3. Create a test branch with an obvious bug, push it, then `gh pr create --fill`.
4. Wait about a minute: the PR gets an "AI Review" comment. Check with `gh run list`.
5. Details and prompt: `prompts/automation/02-ai-pr-reviewer.md`.

## 8. Automation #4: Wiki Sync

Copies `docs/`, `prompts/` and this guide into the GitHub wiki on every push to `main`,
and builds a 🏠 Home page and a sidebar with icons. No API key needed.

1. **One-time manual step** (GitHub has no API for it): open the repo's **Wiki** tab and click
   **Create the first page**. Name it `Home`, save. Until this is done, the sync cannot push.
2. Make sure `.github/workflows/wiki-sync.yml` and `.github/scripts/sync-wiki.mjs` are on `main`.
3. Run it once by hand: `gh workflow run "Sync Wiki"`, then `gh run list --workflow "Sync Wiki"`.
4. Open the **Wiki** tab: pages appear in the sidebar. After that it runs automatically whenever
   `docs/**`, `prompts/**`, `STEP_BY_STEP.md` or `README.md` change on `main`.
5. Edit docs in the repo, never in the wiki. The next sync overwrites wiki edits.
6. New doc? Add a `.md` file with a `# Title` line to `docs/` or `prompts/`; it becomes a wiki page automatically.
7. Cost: free (public repo, standard runner).

## 9. Automation #5: Dependabot and Branch Ruleset

Dependabot opens PRs for outdated or vulnerable dependencies. The ruleset blocks merging into `main` until the checks pass. Both are free.

1. Dependabot: `.github/dependabot.yml` is already in the repo. It checks npm and GitHub Actions every Monday.
   Run it now: **Insights > Dependency graph > Dependabot > Check for updates**.
2. Dependabot PRs cannot read repo secrets, so the AI reviewer skips them automatically.
3. Merge the E2E tests PR first. The ruleset requires three checks by name, and a missing check would block every PR.
4. Apply the ruleset (needs `gh` logged in as the repo admin):
   `gh api repos/<owner>/<repo>/rulesets --method POST --input .github/rulesets/main-protection.json`
5. From then on `git push` straight to `main` is rejected. Use a branch and `gh pr create`; the PR merges once the checks are green.
6. Undo it: `gh api repos/<owner>/<repo>/rulesets` to find the id, then `gh api repos/<owner>/<repo>/rulesets/<id> --method DELETE`.
7. Details and prompt: `prompts/automation/05-dependabot-branch-ruleset.md`.

## 10. Project Kanban Board

A GitHub Project is the board; it is created and filled from the terminal. Free.

1. Add the `project` permission to your login (once): `gh auth refresh -h github.com -s project` and approve in the browser.
2. Create the board: `gh project create --owner "@me" --title "AI Trader Board"`. It starts with the columns Todo, In Progress and Done.
3. Link it to the repo (use your username, not `@me`, here): `gh project link 1 --owner <username> --repo <username>/<repo>`.
4. Add a card: `gh project item-create 1 --owner <username> --title "Deploy app to Vercel"`.
5. See the board's ids: `gh project view 1 --owner <username> --format json` (project id) and
   `gh project field-list 1 --owner <username> --format json` (the Status field id and one option id per column).
6. Move a card to another column:
   `gh project item-edit --id <item-id> --project-id <project-id> --field-id <status-field-id> --single-select-option-id <column-option-id>`.
   List item ids with `gh project item-list 1 --owner <username> --format json`.
7. **Board view (one click, no CLI for it):** open the project, click **+ New view**, choose **Board**. Now you can also drag cards between columns.
8. Optional automation (clicks only): project **Settings > Workflows** has built-in toggles, such as "Item added to project" and "Pull request merged" (moves the card to Done).

## 11. Deploy to Vercel (when ready)

- Easiest: import the repo at https://vercel.com/new, add `GEMINI_API_KEY` under Environment Variables, Deploy. It auto-deploys on every push.
- Or CLI: `vercel` in the project folder, then `vercel env add GEMINI_API_KEY`.

## Prompts

| File | Purpose |
| --- | --- |
| `prompts/app/01-create-paper-trader-app.md` | Builds the Next.js app |
| `prompts/automation/01-code-quality-security-automation.md` | Adds the quality and security workflow |
| `prompts/automation/02-ai-pr-reviewer.md` | Adds the AI pull request reviewer |
| `prompts/automation/03-e2e-playwright-testing.md` | Adds Playwright UI and API tests |
| `prompts/automation/04-wiki-sync.md` | Syncs docs to the GitHub wiki |
| `prompts/automation/05-dependabot-branch-ruleset.md` | Adds Dependabot and the main branch ruleset |

## Turn the AI reviewer on or off

Repo variable `AI_REVIEW_ENABLED` controls it (anything except `false` means on):

- Off: `gh variable set AI_REVIEW_ENABLED --body false` (or Settings > Secrets and variables > Actions > Variables).
- On: `gh variable set AI_REVIEW_ENABLED --body true`.
- When off, the run still appears on the PR but the job shows as "skipped". Automation #1 is unaffected.
- Alternative: `gh workflow disable "AI PR Review"` stops the workflow from triggering at all.
