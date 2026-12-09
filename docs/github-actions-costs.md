# GitHub Actions: Cost and Feedback FAQ

## Is our automation free?

Yes. This repo is **public** and every job uses `ubuntu-latest`, a **standard runner**.
Standard runners are free and unlimited on public repositories.

## What is a standard runner?

GitHub's default free virtual machine (Ubuntu, Windows or macOS) that runs your workflow.
Larger runners, GPU runners and self-hosted setups can cost extra. We use none of them.

## What about the $12 / 2,000 minutes credit?

That monthly free allowance applies to **private** repositories only.
Public repos don't use it. If you make the repo private, minutes start counting against it
(Linux = 1x, Windows = 2x, macOS = 10x).

## Does the AI reviewer cost money?

Runner minutes are free (public repo). It calls Gemini with your key, so usage counts against your Google AI Studio quota. GitHub Models was retired in July 2026.

## How do I know if a run failed?

- Red ✗ on the commit and the repo's **Actions** tab.
- GitHub emails you about failed runs by default.
- Terminal: `gh run list` and `gh run view <run-id>`.

## Why do I see "cancelled" runs?

`code-quality.yml` uses `concurrency: cancel-in-progress`. If you push again while a run is
still going, the older run is cancelled and replaced by the newer one.
Cancelled runs are not failures; only the latest run on `main` matters. They also save minutes.

## CodeQL shows a "!" or question mark

Usually a cancelled run (see above). Check the latest run for the real result.
Findings appear under **Security > Code scanning**.
