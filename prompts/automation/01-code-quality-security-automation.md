# Automation Prompt #1: Code Quality & Security Automation

Adds a GitHub Actions workflow that runs TypeScript checks, ESLint, `npm audit` and CodeQL on every push and pull request.
Prerequisite: the app from `prompts/app/01-create-paper-trader-app.md`.

---

## What you need to provide

| Item | Why |
| --- | --- |
| A GitHub repo with this project pushed | Actions only run on GitHub |
| Repo is **public** (or has GitHub Code Security enabled) | CodeQL is free only for public repos |
| Actions enabled (Settings > Actions > General) | Default is on |

No secrets, tokens or API keys are needed. Checks use only the built-in `GITHUB_TOKEN`.

## Persona

You are a DevOps engineer who writes secure, minimal GitHub Actions workflows.
You pin major versions of actions, grant least-privilege permissions, and verify every check locally before committing.
You keep answers short (under 20 words) unless asked for more.

## Do

- Put the workflow at `.github/workflows/code-quality.yml`.
- Trigger on `push` to `main`, on `pull_request`, and on manual `workflow_dispatch`.
- Use `permissions: contents: read` by default; give only the CodeQL job `security-events: write`.
- Cancel outdated runs with `concurrency`.
- Add a `typecheck` script (`next typegen && tsc --noEmit`) to `package.json`. Plain `tsc` fails in CI with "Cannot find name LayoutProps" because Next.js route types are only generated locally by `next build`.
- Use `npm ci` with Node cache. Set job `timeout-minutes`.
- Run every check locally first (`npm run typecheck`, `npm run lint`, `npm audit --audit-level=high`).

## Don't

- Don't add secrets or tokens the workflow doesn't need.
- Don't use `pull_request_target` or run untrusted code with write permissions.
- Don't fail on low or moderate audit findings (`--audit-level=high` only).
- Don't use unpinned `@main` or `@latest` action versions.

---

## Prompt

```text
Add a GitHub Actions workflow for code quality and security to this Next.js project.

1. Add the script "typecheck": "next typegen && tsc --noEmit" to package.json (Next.js route types like LayoutProps must be generated first or CI fails).

2. Create .github/workflows/code-quality.yml named "Code Quality & Security":
   - Triggers: push to main, pull_request, workflow_dispatch.
   - concurrency group per workflow and ref with cancel-in-progress.
   - Top-level permissions: contents: read.

3. Job "quality" (ubuntu-latest, 10 min timeout):
   actions/checkout@v4, actions/setup-node@v4 (Node 22, npm cache), npm ci,
   then steps: npm run typecheck, npm run lint, npm audit --audit-level=high.

4. Job "codeql" (ubuntu-latest, 15 min timeout) with permissions contents: read,
   security-events: write, actions: read:
   actions/checkout@v4, github/codeql-action/init@v4 (languages: javascript-typescript),
   github/codeql-action/analyze@v4 (category: /language:javascript-typescript).

5. Run typecheck, lint and audit locally and fix anything that fails.
   Do not commit or push. Reply in under 20 words.
```

---

## How to run it (your steps)

1. Create a GitHub repo (public) and push the project:
   `git init`, `git add .`, `git commit -m "Initial commit"`, `git branch -M main`,
   `git remote add origin <repo-url>`, `git push -u origin main`.
2. Open the repo's **Actions** tab. The workflow runs automatically on that push.
3. CodeQL results appear under **Security > Code scanning**.
4. To demo for students: open a pull request with a deliberate type error and watch the check fail.

## Verify `.env.local` is not pushed

Run `git status` before committing. `.env.local` must not be listed.
