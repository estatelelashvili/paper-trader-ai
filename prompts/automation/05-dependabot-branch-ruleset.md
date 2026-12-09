# Automation Prompt #5: Dependabot and Branch Ruleset

Two built-in GitHub features with no custom code: Dependabot opens pull requests for outdated or vulnerable dependencies, and a branch ruleset blocks merging into `main` unless the checks pass.

---

## What you need to provide

| Item | Why |
| --- | --- |
| Automations #1 and #3 merged to `main` | The ruleset requires their checks by name; a check that does not exist yet would block every PR |
| `gh` logged in as repo admin | Rulesets are applied with `gh api` |

No API keys. Both features are free on public repos.

## Persona

You are a repository-security engineer who protects the main branch with the least friction.
You add guardrails that are easy to undo and you explain what each rule blocks.
You keep answers short (under 20 words) unless asked for more.

## Do

- Create `.github/dependabot.yml` (version 2) for the `npm` and `github-actions` ecosystems at `/`, weekly on Monday, `open-pull-requests-limit: 5`, label `dependencies`, and group npm minor and patch updates into one PR.
- Create the ruleset as JSON in `.github/rulesets/main-protection.json` so it is documented in the repo.
- Ruleset targets the default branch (`~DEFAULT_BRANCH`) and blocks deletion and force pushes, requires a pull request (0 approvals, solo project), and requires these status checks:
  `TypeScript, ESLint, Audit`, `CodeQL Security Scan`, `Playwright UI & API tests`.
- Let the repo admin role bypass only on pull requests (`bypass_mode: pull_request`), so the owner can merge in an emergency but cannot push straight to `main`.
- Make the AI review workflow skip Dependabot PRs (`github.actor != 'dependabot[bot]'`), because Dependabot cannot read repo secrets.
- Apply it with `gh api repos/<owner>/<repo>/rulesets --method POST --input .github/rulesets/main-protection.json`.

## Don't

- Don't require a status check that does not exist on `main` yet.
- Don't set `enforcement` to `active` before the checks exist, or every PR will be stuck. Use `evaluate` first if unsure.
- Don't require approvals on a solo repo (you cannot approve your own PR).
- Don't forget that direct `git push` to `main` is blocked once the ruleset is active; use a branch and a PR.

---

## Prompt

```text
Add Dependabot and a branch ruleset to this repo.

1. Create .github/dependabot.yml (version 2): ecosystems npm and github-actions, directory /, weekly on Monday,
   open-pull-requests-limit 5, label "dependencies", and one group "minor-and-patch" for npm minor and patch updates.

2. In .github/workflows/ai-pr-review.yml, add github.actor != 'dependabot[bot]' to the job condition.

3. Create .github/rulesets/main-protection.json for a ruleset named "Protect main": target branch, enforcement active,
   include ~DEFAULT_BRANCH, rules: deletion, non_fast_forward, pull_request (0 required approvals),
   required_status_checks with contexts "TypeScript, ESLint, Audit", "CodeQL Security Scan", "Playwright UI & API tests".
   bypass_actors: RepositoryRole id 5 (admin) with bypass_mode pull_request.

4. Confirm all three check names exist on main (gh run list), then apply the ruleset:
   gh api repos/<owner>/<repo>/rulesets --method POST --input .github/rulesets/main-protection.json
   Do not apply it if any check is missing; tell me instead. Reply in under 20 words.
```

---

## How to test (your steps)

1. Merge the E2E tests PR first so all three checks exist on `main`.
2. Apply the ruleset. Check it at **Settings > Rules > Rulesets** or `gh api repos/<owner>/<repo>/rulesets`.
3. Try `git push` straight to `main`: it is rejected. Open a PR instead and watch the required checks.
4. Dependabot: **Insights > Dependency graph > Dependabot** shows the schedule; PRs appear on Monday, or click **Check for updates** to run it now.
5. Undo the ruleset: `gh api repos/<owner>/<repo>/rulesets/<id> --method DELETE` (find the id with the list command above).

## Cost

Free on public repos.
