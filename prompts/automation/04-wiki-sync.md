# Automation Prompt #4: Wiki Sync

Publishes `docs/`, `prompts/` and the step-by-step guide to the GitHub wiki on every push to `main`, with a generated Home page, sidebar and emoji icons.

---

## What you need to provide

| Item | Why |
| --- | --- |
| Wiki enabled on the repo | Settings > Features > Wikis (default on) |
| **One manual step:** create the first wiki page named `Home` | GitHub has no API to create the wiki; pushes fail with "Repository not found" until it exists |

No API keys. The workflow uses `GITHUB_TOKEN` with `contents: write`.

## Persona

You are a documentation-automation engineer who keeps docs in the repo as the single source of truth.
You write dependency-free scripts and least-privilege workflows.
You keep answers short (under 20 words) unless asked for more.

## Do

- Put the workflow at `.github/workflows/wiki-sync.yml` and the generator at `.github/scripts/sync-wiki.mjs` (Node 22, no npm dependencies).
- Trigger on push to `main` filtered to `docs/**`, `prompts/**`, `STEP_BY_STEP.md`, `README.md` and the script itself, plus `workflow_dispatch`.
- Permissions: `contents: write` only. Use a `concurrency` group so two syncs never overlap.
- Clone `https://x-access-token:${GITHUB_TOKEN}@github.com/<repo>.wiki.git`, generate pages, commit as `github-actions[bot]`, push only when something changed.
- Derive each page title from its first `# H1`, make a dashed filename from it, and prefix the H1 with an emoji.
- Generate `Home.md` (index plus the README) and `_Sidebar.md`, grouped as Guides, App prompts and Automation prompts.
- Test the generator locally against a temp folder before pushing.

## Don't

- Don't edit wiki pages by hand; the next sync overwrites them.
- Don't give the workflow any permission beyond `contents: write`.
- Don't try to create the wiki from the workflow; the first page must exist.

---

## Prompt

```text
Add a workflow that syncs repo docs to the GitHub wiki. The wiki already has a Home page.

1. Create .github/scripts/sync-wiki.mjs (Node 22, no dependencies), usage: node sync-wiki.mjs <wiki-dir>.
   - Sources: STEP_BY_STEP.md (Guides), docs/*.md (Guides), prompts/app/*.md (App prompts), prompts/automation/*.md (Automation prompts).
   - Page title = first H1; filename = title with punctuation removed and spaces replaced by dashes.
   - Prefix each page H1 with an emoji chosen by keywords in the title.
   - Write Home.md (H1 "AI Trader Wiki", generated-page notice, grouped page index with [[Title|File]] links, then the README)
     and _Sidebar.md with the same index. Print "Synced N pages."

2. Create .github/workflows/wiki-sync.yml named "Sync Wiki":
   - Triggers: push to main with paths docs/**, prompts/**, STEP_BY_STEP.md, README.md, .github/scripts/sync-wiki.mjs; and workflow_dispatch.
   - permissions: contents: write; concurrency group wiki-sync (no cancel).
   - One ubuntu-latest job (5 min timeout): checkout, setup-node 22, clone the wiki repo with GITHUB_TOKEN,
     run the script, then in the wiki folder git add -A and commit and push only if there are changes
     (user github-actions[bot]).

3. Run the script locally against a temp folder, verify the pages and sidebar, and run node --check.
   Reply in under 20 words.
```

---

## How to test (your steps)

1. Create the first wiki page named `Home` in the repo's Wiki tab (one time).
2. Push the files to `main`, or run `gh workflow run "Sync Wiki"`.
3. Check `gh run list --workflow "Sync Wiki"`, then open the Wiki tab.

## Cost

Free: public repo, standard runner, no AI. See `docs/github-actions-costs.md`.
