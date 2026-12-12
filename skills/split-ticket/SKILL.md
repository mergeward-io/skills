---
name: split-ticket
description: Split one large ticket into smaller tickets that can each ship alone, after the user confirms the parts. Use when a ticket is too big for one pull request.
---

# Split a ticket

Read one large ticket, propose smaller tickets that can each ship alone, and wait for
confirmation before creating anything. Every part follows the shapes in
[the templates](reference/template.md), which Mergeward's own readiness check accepts.

## Reason and confidence

Give every change you propose to a ticket (a split, a `model:` label, a dependency, a dropped criterion) a one-line reason and a confidence:

- **high**: the ticket's own text or the repository's recent tickets settle it.
- **medium**: they point that way but do not settle it.
- **low**: it is a guess.

Show both beside each change. When you offer the choice, offer "apply all", "apply the high
ones, ask me about the rest" and "apply none". Apply nothing before the user answers. The ready
label is never one of the high ones: it stays a separate question, asked as below.

## 1. Check the tools

Pick the CLI from the `origin` remote: `gh` for GitHub, `glab` for GitLab. Run
`gh auth status` or `glab auth status`. If the CLI is not installed or not logged in, stop
and say so plainly (for example "`gh` is not installed" or "`gh` is not logged in: run
`gh auth login`"). Do not try another way to reach the tracker.

## 2. Read the ticket and the size limits

- Read the ticket: `gh issue view <n> --comments` or `glab issue view <n> --comments`.
  Number its acceptance criteria (`- [ ]` items) so each one can be traced.
- Note what the comments hold: a specification, a stylesheet, a decision, a picture. Only the
  comments of people the repository trusts reach an agent, but the user decides what goes into
  the parts.
- Read `.mergeward/gate.yml` for `auto_merge.max_lines_changed` and
  `auto_merge.max_files_changed`. A change above them needs a human to merge, so a part
  should stay under them. If a key is missing, use the defaults (200 lines, 10 files) and
  say so. If the file is missing, or it is invalid or has an unknown key, the gate fails
  closed: every pull request waits for a person whatever its size, so part size does not
  decide auto-merge. Say so.
- Judge what is too large against those limits: estimate the lines and files each criterion
  touches by looking at the code. Say which limit the ticket would break. If the ticket
  already fits, tell the user and suggest not splitting it.

## 3. Propose the parts

- Each part can be merged alone and leaves the project working.
- Give each part a title, a scope, and its own `- [ ]` acceptance criteria, including tests.
- Every acceptance criterion of the original goes in exactly one part. A criterion the
  user does not want kept is listed as dropped, with the reason. Never drop one silently.
- Order the parts. A part that cannot start before another is merged gets a line of its own,
  `depends-on: <that part>` (several: `depends-on: <a>, <b>`). Parts that are independent
  carry no `depends-on:` line. Do not chain independent parts to make an order.
- Add a `Related: #<original>` line to every part.
- Copy the original's `repos:` line, and its `agent:` and `runner:` labels, to each part,
  unless the user says otherwise. A part without them runs across the whole project, or on
  the default agent and runner.
- A part is a new issue, so it is not given the original's comments. What Mergeward gives it:
  - The title, description and last comments of the issues the part names, and only on GitHub, for
    issues in the repository itself or in another GitHub repository of the account, or of an account
    that shares its owner. Any other issue is noted as not read.
  - Only the first five issues named anywhere in the description, the `Related:` line,
    `depends-on:` and `Part of #n` included.
  - Each description cut at 6,000 characters, and the last 10 comments at 1,500 characters each.

  So when the original's comments hold part of the specification, copy what each part needs into
  that part's description (or post it as a comment on the part after it is created), and quote it
  as written. Never rely on a named issue for a specification that lived in a comment on the original.
- Give every part a `model:` label, without waiting to be asked, from the labels the repository
  has (`gh label list` or `glab label list`), with a one-line reason. Follow the repository's
  habit on recent tickets first; otherwise pick by size and risk, as in
  [the templates](reference/template.md#model-labels). A part may need a different model from
  the original. Leave the label out only when the repository has no `model:` labels, and say so.
- The original is kept as the record, not as an umbrella Mergeward tracks: Mergeward treats an
  issue as an umbrella when it has the `umbrella` label; the `- [ ] #n` checklist in its
  description is what it tracks. The comment in step 6 links the parts in order. Do not create a separate umbrella
  ticket. Never mark the original `ready` while it is not an umbrella and its parts run: it would run again as one big ticket.

## 4. Confirm

Show, before anything is created: the parts in order with their full bodies and `model:` labels, the
dependencies between them, each with its reason and confidence, a table mapping each original criterion to its part (or to
"dropped"), and the estimated size against the limits. Do not create anything until the user
answers; offer the choices from "Reason and confidence". Apply their changes and show it again. Do not add a `ready` label to any part
unless the user says so. A ready ticket starts only when its author is the owner or an allowed author, or it is assigned to the owner or a member, or the owner or a member presses **Start** beside it on the Tickets page. So assign it when someone else wrote it, or when Mergeward wrote it on GitHub, where it writes as its App. On GitLab and Jira Mergeward writes as the owner of the stored token, a trusted author, so its parts need no assignment there. A member's own ticket starts once it is assigned to the owner or a member.

## 5. Create

Create the parts in dependency order, so a `depends-on:` line can name a real number:
write each body to a temporary file, then
`gh issue create --title "<title>" --body-file <file> --label "<model label>"` or
`glab issue create --title "<title>" --description "$(cat <file>)" --label "<model label>"`. Write the number the
CLI prints into later parts as `depends-on: #n`. Give each part the `agent:` and `runner:` labels copied from the original, unless the user said otherwise, and its own `model:` label. Before creating, check each body against
the shapes in the templates. These are this skill's own shape for a change part, not Mergeward's
rules: a scope, at least one `- [ ]` criterion, a title that starts with a verb rather than with a
question word, and no sentence ending in `?` in its title or body. Mergeward reads a ticket
as a question when either of those holds, and a change part read that way loses its criteria
check. The words it reads as a question are listed in
[create-ticket's template](https://github.com/mergeward-io/skills/blob/main/skills/create-ticket/reference/template.md#spike-a-question-to-answer-usually-no-code-change),
so keep to that list rather than a copy of it here. A spike part has a title that starts with `Spike:`, `## Questions` and no
criteria. That `Spike:` start is what makes Mergeward read the part as a question, so it asks for
no criteria. Stop and report if a create fails; do not retry blindly or create duplicates.

After creating a part with a `depends-on: #m` line, also add the platform's native link from
it (`#n`) to `#m`. Mergeward reads both the same way, but only for a blocker in the same repository. The GitHub API takes the blocker's id,
not its number:

- GitHub: `id=$(gh api "repos/{owner}/{repo}/issues/<m>" --jq .id)`, then
  `gh api -X POST "repos/{owner}/{repo}/issues/<n>/dependencies/blocked_by" -F issue_id="$id"`.
- GitLab (Premium and Ultimate): `glab api -X POST "projects/:id/issues/<n>/links" -f target_project_id=<project id> -f target_issue_iid=<m> -f link_type=is_blocked_by`,
  with the numeric `id` from `glab api projects/:id`.

If the platform refuses the link (GitLab Free, older GitHub Enterprise Server), say so and go
on: the `depends-on:` line already makes Mergeward wait (with the Mergeward server; the local script does not read `depends-on:`).

## 6. Link from the original

Add one comment to the original listing the parts, in order, as `- #n title` with their
dependencies and any dropped criteria: `gh issue comment <n> --body-file <file>` or
`glab issue note <n> --message "$(cat <file>)"`. Do not close, relabel or edit the original.
Then offer, and do only if the user agrees, one of: closing the original, or making it a real
umbrella (add the `umbrella` label and a `- [ ] #n` checklist of the parts to its description,
as `create-ticket`'s umbrella template shows). Mergeward reads an umbrella only when its author is trusted or it is assigned to the owner or a member, so assign it when someone else wrote it, as `create-ticket` says. Mergeward reads every `- [ ]` item that names a ticket as a subtask, so first turn the original's own acceptance criteria into plain list items or a sentence; only the parts stay checklist items. Add `ready` to it only when the user asks, and say what it does: a ready umbrella makes each ticket
of its checklist that has not started ready, once, and taking the label off does not undo that.
With the Mergeward server, Mergeward never runs the umbrella itself; the local script skips it too, and does not
read `depends-on:`. Report the URLs.
