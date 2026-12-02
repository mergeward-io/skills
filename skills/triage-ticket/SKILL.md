---
name: triage-ticket
description: Triage a ticket Mergeward sent back, labelled mergeward:needs-info or mergeward:failed. Reads Mergeward's comment, explains what is missing or what failed, helps fix the description and puts the ready label back after the user confirms.
---

# Triage a ticket Mergeward sent back

Use the `gh` (GitHub) or `glab` (GitLab) CLI. If it is missing or not logged in, stop and say so.

## 1. Read the ticket

Read the ticket, its labels and its comments. Find Mergeward's latest comment.

Look at the labels:

- `mergeward:needs-info`: go to "Needs info".
- `mergeward:failed`: go to "Failed".
- Anything else (running, pr-open, waiting, answered, merged, or no Mergeward label): say
  which state the ticket is in and stop. Edit nothing, add no label.

The ready label is the one the repository's Mergeward setup uses (usually `mergeward`). If it is
not clear from the comment, which names it ("add the `…` label again"), ask the user.

## Needs info

1. Quote Mergeward's questions from its comment, as they are written.
2. Ask the user the questions one at a time, in plain words. Do not invent answers.
3. Draft the new description: the user's answers worked into the existing text, keeping what is
   already there. It needs a scope and acceptance criteria as a task list (`- [ ] ...`), or an
   "Acceptance criteria" heading with a list under it.
4. Show the full new description and wait for the user to confirm it. Then edit the ticket
   (`gh issue edit` or `glab issue update`).
5. Offer to add the ready label (see "Put the ready label back").

## Failed

1. Summarise Mergeward's failure comment in a few lines: what it tried and what went wrong.
2. Say whether retrying as is makes sense:
   - Retry as is when the cause is outside the ticket: a runner or network problem, a usage limit
     that has reset, a flaky check.
   - Change the ticket first when the cause is in it: unclear scope, criteria that cannot be met,
     a change too big for one run, or the same failure twice. Say what to change. Offer to
     edit the description with the user, as in "Needs info".
3. Offer to add the ready label.

## Put the ready label back

Ask the user to confirm. Only after a clear yes, add the ready label and remove
`mergeward:needs-info` or `mergeward:failed`. If the user says no or does not answer, leave the
labels as they are.
