# Ticket templates

Mergeward runs a ticket only when its body has acceptance criteria, a list, or at least 20 words, or when it is a question. Keep these shapes:
Mergeward's own tests run them through the checks it applies to every ticket, to questions
and to dependency lines.

## Change

Title: a short imperative sentence, such as `Add a retry to the upload step`.

```markdown
Why this is needed, in one or two sentences.

## Scope

- What is in.
- What is out.

## Acceptance criteria

- [ ] First observable outcome.
- [ ] Second observable outcome, including the tests that prove it.

Related: #12, #15
depends-on: #12
```

Leave out `Related:` and `depends-on:` when there are none. When part of the work is a
person's (a purchase, a setting on the host, a text to supply), list it under
`## Owner's steps (not for the agent)` before the scope.

### Comments and images

The agent is given the description and the comments from the people the repository trusts
(the owner, members and trusted authors): the newest 20. A comment is cut at 65,536 characters, and all of them together stay under
200,000 characters, the oldest left out first. On GitHub it is also given
up to 10 images attached to the description or to those comments: PNG, JPEG, GIF or WebP, 5 MB
at most each. A long specification, a stylesheet, a decision or a screenshot can therefore go in
a comment, or be attached to one. Comments from anyone else are left out, and so are images on
GitLab and Jira. Keep the scope and the acceptance criteria in the description.

## Spike (a question to answer, usually no code change)

Mergeward treats a ticket as a question when its title starts with `Spike:`, `Investigate`, `Research`,
`Explore`, `Evaluate`, `Should`, `How`, `What`, `Why` or `Which`, or when the title or body has a sentence
ending in `?`. No criteria are required, but the description is: a spike with an empty body is sent back with
"What should change? The ticket has no description." The agent answers on the ticket, or changes code if it judges it must.

A title that starts with one of those words makes Mergeward treat the ticket as a question: it only waives
the acceptance criteria, and the agent decides whether to answer or to change code. So start a change's
title with a verb such as "Add" or "Fix" and keep questions out of its body, or it is read as a question.

`## Questions` is the expected shape, for whoever answers: the list the agent works from. Mergeward does not
check for it.

```markdown
What we need to find out, and why.

## Questions

- First question?
- Second question?

Related: #12
```

## Umbrella (tracks several tickets, is never run)

Title: the goal the tickets share, such as `Uploads that survive a lost connection`.

```markdown
Umbrella for <the goal>. It tracks <n> tickets; each one lists what it waits for.

## Tickets

- [ ] #21 First ticket title
- [ ] #22 Second ticket title (after #21)
- [ ] #23 Third ticket title

## Order

#21 and #23 can start now. #22 follows #21.

Related: #12
```

Give it the `umbrella` label and no `model:` label. Without the label Mergeward would run its
task list as acceptance criteria; with it, the umbrella is never run, even when it carries the
ready label. But that label marks every ticket in the checklist that has not started as
ready, once, and removing it does not undo that: add it only when the user asks for the
whole group to run. Mergeward tracks the umbrella only once its author is the owner or one of the
repository's allowed authors (on GitLab and Jira, also Mergeward's own user), or it is assigned to the owner or a member
(a member's own umbrella needs an assignment; assigning an allowed author vouches for nothing). It then reads each
`- [ ] #n` item (or `owner/repo#n` in another repository) as a subtask and keeps a status block
at the end of the description, between `<!-- mergeward:umbrella:start -->` and
`<!-- mergeward:umbrella:end -->` (on Jira an item is the issue key, `- [ ] SHOP-12`, and no status block is written there). It takes the first ticket named anywhere in a checklist item,
so `- [ ] Fix the regression from #98` makes #98 a subtask. The description therefore holds no
other `- [ ]` item that names a ticket. The rest of the description is free text, so a
ticket put off until later is named in a sentence, not as a checklist item. A checklist item in a repository that is not in this Mergeward account is listed as *Not tracked*. Leave out
`Related:` when there is nothing to link.

## Agent and runner labels, and the repos line

- `agent:<name>` makes Mergeward use that coding agent for the ticket. The only names it runs are `agent:claude` and `agent:copilot`; with the Mergeward server any other name gets a question back instead of a job, and with the local script an unknown agent fails the ticket.
- `runner:<way>` makes Mergeward run the ticket in that way (for example on GitHub Actions).

Add one only when the user asks for it and the repository has the label; ask before creating
one. Never add either unasked.

When the repository has a `.mergeward/project.yml` with no problems, a ticket runs across all the
project's repositories; otherwise it runs in its own repository alone. To narrow it, put a line of its own in the body, with member paths separated by
commas; the ticket's own repository is always included:

```markdown
repos: api, web
```

A member matches by `path` or `owner/name`. A name that matches no member is left out. Only the ticket's
page in Mergeward says so; nothing is written on the issue. So copy the paths from `project.yml`.

Write it only when the user says which repositories the change touches.

## Model labels

A `model:<name>` label picks the model Mergeward implements the ticket with. Use only the
`model:` labels the repository has (`gh label list` or `glab label list`).

1. Follow the repository's own habit first. List recent tickets with a model label
   (`gh issue list --state all --limit 40 --json number,title,labels` or
   `glab issue list --all --per-page 40 --output json`) and match the new ticket to the closest
   ones in size and risk.
2. Without enough history, rank the labels the repository has from smallest model to largest
   and pick by the work:

   | Work | Pick |
   | --- | --- |
   | Docs, copy, renames, config, a one-file change with no new logic | The smallest (for example `model:haiku`) |
   | A contained feature or fix in one area, with its tests; a page or a component in a layout that exists | A middle one (for example `model:sonnet`) |
   | Changes across several modules; schema migrations; auth, security, payments, concurrency; anything the gate always sends to a person; a new page whose design and copy are the work, such as a landing page | A large one (for example `model:opus`) |
   | A spike or open design question; the hardest cross-cutting change | The largest the repository has (for example `model:fable`), else the large one |

Every ticket gets one, with a short reason in the draft. Leave it out only when the repository
has no `model:` labels (say so), and never put one on an umbrella.

## Dependencies

One line per ticket list, on a line of its own: `depends-on: #12` or `depends-on: #12, #13`. On Jira the line takes the issue key instead: `depends-on: PROJ-12`.
Once the ticket exists (say as #20), add the native link as well, one per dependency. Mergeward
reads it the same way as the line: the ticket waits until #12 is merged or closed.

- GitHub ("blocked by"; the API takes the blocker's id, not its number):

  ```sh
  id=$(gh api "repos/{owner}/{repo}/issues/12" --jq .id)
  gh api -X POST "repos/{owner}/{repo}/issues/20/dependencies/blocked_by" -F issue_id="$id"
  ```

- GitLab ("is blocked by"; Premium and Ultimate only), with the project's numeric `id` from
  `glab api projects/:id`:

  ```sh
  glab api -X POST "projects/:id/issues/20/links" \
    -f target_project_id=<project id> -f target_issue_iid=12 -f link_type=is_blocked_by
  ```

Only link tickets of the same repository: Mergeward ignores a blocker in another one in the link. A `depends-on:` line holds only tickets of this repository too: it reads the number after `#` and drops the repository before it, so `depends-on: acme/api#12` would wait for this repository's #12. Name a ticket of another repository in a sentence instead, but never start that sentence with "Depends on" or "depends-on": Mergeward reads any line that starts so, and "Depends on acme/api#12" would wait for this repository's #12. Write "Needs acme/api#12 merged first." instead. When
adding a dependency to a ticket that already exists, change its `depends-on:` line and add
the link, so the two agree.
