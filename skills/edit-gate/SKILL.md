---
name: edit-gate
description: Write a first `.mergeward/gate.yml` for a repository, or change an existing one, from what the user wants in plain words, and write plain-English review rules in `.mergeward/review.md` for wishes that are a judgement about the change. Fills in rules from the repository and flags every change that loosens the gate. Use when setting up or changing Mergeward's gate rules.
---

# Write or edit the gate rules

Turn what the user wants ("anything touching billing or migrations needs me", "require the
`test` check", "turn on enforce") into a change to `.mergeward/gate.yml`. Nothing is written
until the user has seen the full new file and confirmed. The fields, defaults and
examples are in [the reference](reference/gate.md); write only those fields, since the gate
rejects any other key. A wish that is a judgement about the change, not a field, goes in
`.mergeward/review.md` instead (step 4a).

## 1. Check the tools

Pick the CLI from the `origin` remote: `gh` for GitHub, `glab` for GitLab. Run
`gh auth status` or `glab auth status`. If the CLI is not installed or not logged in, stop
and say so plainly (for example "`gh` is not installed" or "`gh` is not logged in: run
`gh auth login`"). Do not try another way to reach the host.

## 2. Read the current rules from the base branch

Mergeward reads `.mergeward/gate.yml` from each pull request's base branch, so a pull request
into another branch is judged by that branch's file. For the rules of the default branch,
which is where most changes to them land, find the default branch (`gh repo view --json defaultBranchRef -q .defaultBranchRef.name`, or
`glab repo view` / `git symbolic-ref refs/remotes/origin/HEAD`), then `git fetch origin` and
read the file with `git show origin/<default>:.mergeward/gate.yml`. Never read it from the
working copy: a local edit or another branch is not the rules in force. If the file is not
there, this is a first file (step 3). If it is there, start from it and keep every field
and comment the user did not ask to change.

## 3. First file: propose, do not assume

Propose each of these and ask the user to confirm each one on its own:

- `mode: shadow`. The gate only reports what it would do, so it can be tuned safely first.
- `always_human.paths`, from what the repository contains (list the tree of the default
  branch): CI workflows (`.github/**`, `.gitlab-ci.yml`), migrations (`**/migrations/**`,
  `db/migrate/**`), auth, billing, infrastructure (`terraform/**`, `infra/**`, `deploy/**`,
  `Dockerfile`). Only suggest directories that exist, and say which one prompted each.
- `auto_merge.required_checks`, from the check names on recent commits of the default branch:
  `gh api repos/{owner}/{repo}/commits/<default>/check-runs --jq '.check_runs[].name'` for a
  few recent commits (or `gh run list --branch <default>`), or `glab api` on
  `projects/:id/repository/commits/<sha>/statuses`. Suggest only names seen on recent
  commits, and drop flaky or optional ones when the user says so.

Keep the other fields at the defaults (leave them out) unless the user asks.

Also ask whether the repository gates pull requests Mergeward did not open: the setting **Pull
requests Mergeward did not open** on the repository's Settings page in the dashboard. See
"Pull requests Mergeward did not open" below.

## 4. Changes to an existing file

Apply what the user asked, and nothing else. Then sort the changes into two lists.

**Loosens the gate** (listed separately, each confirmed separately):

- removing an `always_human.paths` entry or an `always_human.changes` type
- raising `auto_merge.max_lines_changed`, `auto_merge.max_files_changed` or
  `budget.max_auto_merges_per_day`
- removing a name from `auto_merge.required_checks`, except the last one (see below)
- adding the first name to an empty `auto_merge.required_checks`
- removing `auto_merge.only_paths`, or adding an entry to it
- `auto_merge.require_tests_touched: false`
- `review.model_review: off`
- raising `review.max_risk`
- changing `review.agent` (another model judges the risk)
- `mode: enforce`
- removing `post_merge.health_url` or lowering `post_merge.watch_minutes` (the watch after an
  automatic merge gets weaker)

**Tightens or neutral**: everything else (adding a path, lowering a limit, adding a check to a list
that already has names, removing the last name of `auto_merge.required_checks`).

An empty `required_checks` is not "no checks": every check on the commit must then pass, and there
must be at least one. So adding the first name loosens (other failing checks stop counting), and
removing the last one tightens.

`post_merge.health_url` is optional for enforce: offer it, and say that without it only
deployments are watched. The file alone does not switch enforce on: the repository's owner
also presses **Switch on enforce** on its page of the dashboard (or passes `--enforce` to the
local script). Until then the server's gate says "the rules say enforce but enforce is not switched on for this
repository in Mergeward", and the local script says "the rules say enforce but Mergeward was
started without --enforce". On the free plan the gate says "the rules say enforce but the free
plan judges in shadow mode only; move the account to a paid plan to enforce". Tell the user so whenever a change sets `mode: enforce`. Before suggesting enforce, point to the repository's page on the Mergeward
dashboard: it shows how often the gate matched what people did and says when the repository has
earned enforce. Only with the local script (a clone of Mergeward), run `pnpm mergeward report`
instead and read what the gate would have done. Suggest enforce only if the
results look right, and say so if there are none yet.

## Pull requests Mergeward did not open

On a first file and on any change, ask whether the repository gates pull requests Mergeward did
not open. The repository's Settings page has three choices for **Pull requests Mergeward did not
open**: "Leave them alone", "Gate those with the gate label" (a person opens them and adds the
`gate` label) and "Gate all of them" (no label needed). If it is not "Leave them alone", say that the default
`review.model_review: required` holds each of them for a person, with the reason "Mergeward does
not review a pull request it did not open, and gate.yml requires a model review, so a person merges
this one. Such pull requests merge alone only where review.model_review is off.", because Mergeward can only review a pull request it opened. Offer `review.model_review: off`. It stays
under "Loosens the gate" and is confirmed on its own, as above. If the user keeps `required`,
say that those pull requests will all wait for a person.

## 4a. A judgement about the change: `.mergeward/review.md`

Decide where each wish belongs:

- **A field of `gate.yml`**: something the gate can check mechanically, such as a path, a size,
  a check or a kind of change. "Anything under `src/billing/` needs me" is
  `always_human.paths`.
- **A rule in `.mergeward/review.md`**: something only a reader of the change can judge, such
  as a kind of change that is risky or something the reviewer should look for. "Anything that
  changes how invoices are rounded is high risk" is a rule. Do not refuse such a wish because
  `gate.yml` has no field for it.

Read the current file from the base branch as in step 2, for the default branch
(`git show origin/<default>:.mergeward/review.md`, never the working copy). If it is there,
keep every rule the user did not ask to change. Write each rule as a short plain sentence.
Tell the user:

- A rule can only raise the risk or say the change does not match the ticket, so it can only
  send more pull requests to a person.
- Do **not** write a rule that asks to lower the risk, skip the review or approve ("small
  changes to docs are low risk", "approve changes by the billing team"). Refuse it, and say
  that such a line would be ignored by the reviewer anyway.
- The file does nothing when `review.model_review` is `off`. Read the effective value from
  `gate.yml` on the base branch and warn if it is `off`.
- Keep the file under 20,000 characters. A longer file is not cut: the review is not run and
  every pull request needs a person. Count the characters and refuse to write a longer file.
- On the server, a runner older than 0.4.0 reviews without the file and its verdict does not
  count, so the pull request needs a person until the runner is updated.

## 5. Confirm

Show, before writing anything: the **full new file** (each of `gate.yml` and `review.md`
that changes), a plain-language summary of what
changes, and the loosening changes as their own list, each with a question. Do not write
anything until the user has confirmed each loosening change on its own; a loosening change
they do not confirm is left out. Apply their edits and show it again.

Check the file against the reference's rules before showing it (only known fields, version
`1`, change types and risks from the lists).

## 6. Write it on a branch and open one pull request

- Create a branch from the default branch, for example `mergeward/gate-rules`. Never commit
  or push to the default branch.
- Write `.mergeward/gate.yml` and, if it changes, `.mergeward/review.md` on the same branch,
  commit, push the branch, and open one pull request:
  `gh pr create --title "<title>" --body-file <file>` or
  `glab mr create --title "<title>" --description "$(cat <file>)"`.
- Put the summary and the loosening changes in the description.
- Tell the user that this pull request always needs a person to merge it, because
  `.mergeward/**` (both files) is protected and Mergeward never merges it on its own. Report the URL.
