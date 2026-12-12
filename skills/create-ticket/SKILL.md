---
name: create-ticket
description: Draft one or more tickets with a scope, acceptance criteria and a model label that Mergeward can run, plus an umbrella ticket for a group, and create them after the user confirms. Use when the user wants to write new tickets.
---

# Create a ticket

Turn the user's short description into a ticket with a title, a scope and a checklist of
acceptance criteria. Show the full draft and wait for confirmation before creating anything.
The shapes to use are in [the templates](reference/template.md).

## Reason and confidence

Give every change you propose to a ticket (a label, a `model:` label, a type, a milestone, a duplicate to close, added acceptance criteria) a one-line reason and a confidence:

- **high**: the ticket's own text or the repository's recent tickets settle it.
- **medium**: they point that way but do not settle it.
- **low**: it is a guess.

Show both beside each change. When you offer the choice, offer "apply all", "apply the high
ones, ask me about the rest" and "apply none". Apply nothing before the user answers. The ready
label is never one of the high ones: it stays a separate question, asked as below.

When you change a ticket that exists (an umbrella you add tickets to), put each change's reason in the comment you leave on it.

## 1. Check the tools

Pick the CLI from the `origin` remote: `gh` for GitHub, `glab` for GitLab. Run
`gh auth status` or `glab auth status`. If the CLI is not installed or not logged in, stop
and say so plainly (for example "`gh` is not installed" or "`gh` is not logged in: run
`gh auth login`"). Do not draft further and do not try another way to reach the tracker.

## 2. Gather context

- Ask a question only if the description leaves the goal unclear.
- For a large goal (a launch, a milestone, "everything needed for X"), settle the decisions
  that could remove or shrink tickets before drafting: who it is for, what is supported, what
  the user will do by hand. Ask a few at a time, each with a recommended answer and what it
  saves, and draft only what the answers leave.
- Read the tracker and the default branch as they are now (`git fetch` first). Tickets get
  merged and closed while a session is open: do not depend on a closed ticket, and do not
  draft what has already landed.
- List open tickets to find related work and duplicates:
  `gh issue list --state open --search "<keywords>"` or `glab issue list --search "<keywords>"`.
  If one is a duplicate, tell the user before drafting. Link related ones with a
  `Related: #n` line.
- If the ticket cannot start before another one is merged, that ticket is a dependency. So is
  a ticket that adds something this one uses (a setting, a table, a page, a command), and one
  that rewrites the same code.

## 3. Draft

Use the change template. If the user is asking a question rather than for a change, use the
spike template (title starting `Spike:`; no criteria needed).

- Scope says what is in and what is out.
- Every acceptance criterion is a `- [ ]` item someone can check, including the tests.
- The agent is given the ticket's description and the comments from the people the repository
  trusts (the owner, members, and trusted authors): the newest 20. A comment is cut at 65,536 characters, and all of them together stay under
  200,000 characters, the oldest left out first. On GitHub it is
  also given up to 10 images attached to the description or to those comments: PNG, JPEG, GIF or
  WebP, 5 MB at most each. So a long specification, a stylesheet, a decision or a screenshot can
  go in a comment or be attached there. Comments from anyone else are left out, and so are images
  on GitLab and Jira. The scope and the acceptance criteria stay in the description, where a
  reader sees them first. Say so in the draft when a long part is meant to go in a comment.
- Write each dependency as a line of its own, `depends-on: #n` (several: `depends-on: #n, #m`; on Jira, the issue key, `depends-on: PROJ-12`).
  After creating, also add the platform's own "blocked by" link (step 8). Mergeward reads
  both, except on Jira, where only the `depends-on:` line is read; the line is what works everywhere.
- Steps only a person can do (buying a domain, changing a setting on the host, supplying a
  text or a secret) go under their own heading, such as `## Owner's steps (not for the agent)`,
  outside the scope and the criteria.
- Do not point the reader of the result at a file they cannot open, such as a document in a
  private repository for the users of a hosted service. Say where it has to be served.
- Never add a `ready` label to the draft unless the user says so (step 7).

## 4. Pick a model label

Every ticket gets a `model:` label in the draft, without waiting to be asked. List the
repository's labels (`gh label list` or `glab label list`) and choose with the rules in
[the templates](reference/template.md#model-labels): the repository's own habit first, then
the size and risk of the work. Give the reason in one line. Leave the label out only when the
repository has no `model:` labels, and say so. If the user wants a `model:` label that does not
exist, ask before creating it (`gh label create` or `glab label create`). Do not create labels
without an answer.

## Agent, way to run and repositories

- An `agent:<name>` label picks the coding agent for the ticket; the only names Mergeward runs
  are `agent:claude` and `agent:copilot`, and with the Mergeward server any other name gets a question back instead of a job, while with the local script an unknown agent fails the ticket; a `runner:<way>` label picks the
  way to run it (for example on GitHub Actions). Add one only when the user asks for an agent
  or a way to run, and only when the repository has that label (`gh label list`). If it does not,
  ask before creating it, as for `model:` labels. Never add either unasked. The local script ignores
  the `runner:` label.
- When the repository has a `.mergeward/project.yml` with no problems, a ticket runs across the project's
  repositories; otherwise it runs in its own repository alone. A line of its own, `repos: <path>, <path>`, narrows it to those members by their
  `path` or `owner/name`; the ticket's own repository is always included. A name that matches no member
  is left out: only the ticket's page in Mergeward says so, and nothing is written on the issue, so copy the paths from `project.yml`. Write the line only when the user says
  which repositories the change touches. The local script ignores the `repos:` line.

## 5. Several tickets at once

When the user asks for more than one ticket for the same goal (a feature in parts, the
outcome of a spike, a list agreed in conversation):

- Draft each ticket as in steps 3 and 4, each with its own `model:` label.
- Order them so a `depends-on:` line can name a ticket created before it.
- Write every dependency down, so the user can mark the whole group ready at once and
  Mergeward runs it in a workable order. Check that no two tickets wait for each other.
- Tickets the user puts off until later are not part of the group: leave them out of the
  milestone and out of the umbrella's checklist, and name them in the umbrella as plain text.
- With three or more tickets, also draft an umbrella ticket that lists them in order with what
  each waits for, using the umbrella template in [the templates](reference/template.md). With
  two, offer one. If an open umbrella already covers this goal, propose adding the tickets to it
  instead of creating another.
- The umbrella gets the `umbrella` label and no `model:` label. Mergeward never runs it, even
  with the ready label (neither the Mergeward server nor the local script runs an umbrella).
  It tracks the tickets in its checklist (status, pull requests, cost) only once someone the
  repository trusts vouches for the umbrella, as for a ticket: its author is the owner or one of
  the repository's allowed authors (on GitLab and Jira, also Mergeward's own user), or it is
  assigned to the owner or a member. A member's own umbrella therefore needs an assignment, and
  assigning an allowed author vouches for nothing. So assign an umbrella that someone else wrote.
  The ready label on an umbrella makes every ticket in its checklist that has not started
  ready, once; taking the label off afterwards does not undo that. So add it to an umbrella
  only when the user asks for the whole group to run.
  Without the label Mergeward would run its task list as acceptance criteria. If the
  repository has no `umbrella` label yet, say so in the draft and create it with the umbrella
  (`gh label create umbrella` or `glab label create umbrella`) once the user confirms.

## 6. Milestone and issue type

Follow what the repository already does; add neither where it uses neither.

- **Milestone.** When the tickets are for a milestone the user names, or the repository's
  recent tickets carry one, put each ticket and the umbrella in it. Name a new milestone in the
  draft and create it only once the user confirms.
- **Issue type** (GitHub, where the repository has them). See how recent tickets are typed
  (`gh api "repos/{owner}/{repo}/issues?state=all&per_page=50" --jq '.[] | "\(.type.name) \(.title)"'`)
  and match: usually the umbrella is an Epic, a defect in what exists a Bug, a change a
  Feature, and documentation, operations or a spike a Task. Show the type in the draft.

## 7. Confirm

Show the whole draft: title, full body, labels (the `model:` label and its reason included),
milestone and issue type where used, and whether it will carry the ready label (default: no).
For more than a few tickets, write the full drafts to a file the user can open and show a table
of titles, labels and dependencies in the conversation. For several tickets, show every one
and the umbrella. Do not create anything until the user answers; offer the choices from "Reason and confidence". Add the ready label (named
`ready` unless the user says the repository uses another) only if the user asks for it. A ready ticket starts only when its author is the owner or an allowed author, or it is assigned to the owner or a member, or the owner or a member presses **Start** beside it on the Tickets page. So assign it when someone else wrote it, or when Mergeward wrote it on GitHub, where it writes as its App. On GitLab and Jira Mergeward writes as the owner of the stored token, a trusted author, so its own tickets need no assignment there. A member's own ticket starts once it is assigned to the owner or a member.

## 8. Create

- GitHub: `gh issue create --title "<title>" --body-file <file> [--label "<label>"] [--milestone "<title>"]`
- GitLab: `glab issue create --title "<title>" --description "$(cat <file>)" [--label "<label>"] [--milestone "<title>"]`
- Issue type on GitHub, once the ticket exists: `gh api -X PATCH "repos/{owner}/{repo}/issues/<n>" -f type=<Type>`

Write the body to a temporary file instead of putting it on the command line. Report the URL
the CLI prints. For several tickets, create them in dependency order and the umbrella last, so
it can name their real numbers. Do not edit or close any other ticket, except an existing
umbrella the user agreed to add the tickets to.

Then, for each `depends-on:` ticket, add the native link from the new ticket to it, with the
commands in [the templates](reference/template.md#dependencies). If the platform refuses
(GitLab Free has no blocking links, older GitHub Enterprise Server no dependencies), say so
and leave it: the `depends-on:` line already makes Mergeward wait (with the Mergeward server; the local script does not read `depends-on:`).
