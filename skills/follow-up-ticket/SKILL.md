---
name: follow-up-ticket
description: Turn a pull request or merge request review comment into a follow-up ticket that links the pull request, after the user confirms the draft. Use when a reviewer points out work that should not block the merge.
---

# Turn a review comment into a follow-up ticket

Read one comment on a pull request (GitHub) or merge request (GitLab), draft a ticket from it,
and wait for confirmation before creating anything. The draft follows the shape in
[the template](reference/template.md), which Mergeward's own readiness check accepts.

## 1. Check the tools

Pick the CLI from the `origin` remote: `gh` for GitHub, `glab` for GitLab. Run
`gh auth status` or `glab auth status`. If the CLI is not installed or not logged in, stop
and say so plainly (for example "`gh` is not installed" or "`gh` is not logged in: run
`gh auth login`"). Do not try another way to reach the tracker.

## 2. Find the comment

The user gives a comment URL or a pull request number and some words that identify the
comment. If more than one comment could match, list them (author, file and line, first
line) and ask which one. Never guess.

- GitHub: `gh pr view <n> --comments` for conversation comments;
  `gh api repos/{owner}/{repo}/pulls/<n>/comments` for comments on lines of code (each has
  `path`, `line`, `diff_hunk`, `html_url`). Read the replies in the same thread too.
- GitLab: `glab mr view <n> --comments`;
  `glab api projects/:id/merge_requests/<n>/discussions` for threads with their positions.

Note the pull request number and title, the comment's URL, the file and line if it has them,
and the author. Look at the code the comment is about before drafting.

## 3. Draft the ticket

- One comment, one ticket. If the comment holds several unrelated requests, say so and
  draft one ticket for the one the user picks, or one per request if they ask.
- The title is a short imperative sentence for the work, not the reviewer's words and not a
  question. If the comment is a question or asks for an investigation, draft a spike
  instead, with a title that starts with `Spike:`, as in [the template](reference/template.md).
- A change ticket's body has (this skill's own shape; Mergeward itself takes less) a scope, at least one `- [ ]` acceptance criterion that can be checked,
  including tests, and a `Related:` line that links the pull request, for example
  `Related: #123` (the pull request number; on GitLab a merge request is `!123`, since `#123` there is an
  issue; write the full URL if it is in another repository). Quote the comment's URL, file and
  line under the scope, and its words too, but leave off a question mark that ends them (or put the question in words:
  "The reviewer asks whether this should retry."), since Mergeward reads a ticket with a sentence ending in `?` as a question and checks no criteria: the agent that runs the ticket is given the
  description, not the comment behind an address.
- Only criteria the comment supports. Do not invent requirements; put doubts in the open
  questions you show the user instead.
- If it must wait for another ticket, add a line of its own, `depends-on: #<n>`.
- In a project of several repositories, a line of its own, `repos: <path>, <path>`, narrows the ticket to those members, as `create-ticket` shows.
- Pick labels only from `gh label list` or `glab label list`. Never add a `ready` label
  unless the user says so; if they do, add it. A ready ticket starts only when its author is the owner or an allowed author, or it is assigned to the owner or a member, or the owner or a member presses **Start** beside it on the Tickets page. So assign it when someone else wrote it, or when Mergeward wrote it on GitHub, where it writes as its App. On GitLab and Jira Mergeward writes as the owner of the stored token, a trusted author, so its own tickets need no assignment there. A member's own ticket starts once it is assigned to the owner or a member.
- Give the ticket a `model:` label, without waiting to be asked, with a one-line reason. Match
  the repository's recent tickets first; otherwise pick by size and risk, as in
  [the template](reference/template.md#model-labels). Leave it out only when the repository has
  no `model:` labels, and say so.

## 4. Confirm

Show the title, the full body, the labels and the comment it came from. Do not create
anything until the user confirms. Apply their changes and show it again. If they decide not
to file it, stop: nothing was created.

## 5. Create

Before creating, check the body against the rules in the template. A change needs a scope, at
least one `- [ ]` criterion and a title and a body with no sentence ending in `?` (this skill's own shape; Mergeward itself
takes a task item, an acceptance criteria heading with something under it, any list, or 20 words, and
reads no `## Scope` heading). A spike has a title that starts with
`Spike:`, a `## Questions` section (the expected shape; Mergeward does not check it) and no scope
or criteria. Write the body to a
temporary file, then `gh issue create --title "<title>" --body-file <file>` or
`glab issue create --title "<title>" --description "$(cat <file>)"`, with `--label` for the
confirmed labels. Stop and report if the create fails; do not retry blindly or create
duplicates.

If the body has a `depends-on: #m` line, also add the platform's native link from the new
ticket (`#n`) to `#m`. Mergeward reads both the same way, but only for a blocker in the same repository. The GitHub API takes the blocker's
id, not its number:

- GitHub: `id=$(gh api "repos/{owner}/{repo}/issues/<m>" --jq .id)`, then
  `gh api -X POST "repos/{owner}/{repo}/issues/<n>/dependencies/blocked_by" -F issue_id="$id"`.
- GitLab (Premium and Ultimate): `glab api -X POST "projects/:id/issues/<n>/links" -f target_project_id=<project id> -f target_issue_iid=<m> -f link_type=is_blocked_by`,
  with the numeric `id` from `glab api projects/:id`.

If the platform refuses the link (GitLab Free, older GitHub Enterprise Server), say so and go
on: the `depends-on:` line already makes Mergeward wait (with the Mergeward server; the local script does not read `depends-on:`).

## 6. Link back

Reply on the comment's thread with the new ticket, for example "Tracked in #<n>". For a
conversation comment, post a new comment: `gh pr comment <pr> --body-file <file>` or
`glab mr note <mr> --message "$(cat <file>)"`. For a review comment, reply in its thread:
`gh api -X POST repos/{owner}/{repo}/pulls/<pr>/comments/<id>/replies -F body=@<file>`; for a GitLab
discussion, `glab api -X POST projects/:id/merge_requests/<mr>/discussions/<id>/notes -f body="$(cat <file>)"`.
Do not resolve the thread, close anything or edit the pull request. Report the ticket URL.
