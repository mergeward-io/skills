---
name: triage-ticket
description: Triage a ticket Mergeward sent back (mergeward:needs-info or mergeward:failed), answered (mergeward:answered), is holding for another ticket (mergeward:waiting) or whose pull request it handed to a person. Reads Mergeward's comment, explains what is missing, what failed or what it waits for, helps fix the description and puts the ready label back, or posts a /mergeward comment, after the user confirms.
---

# Triage a ticket Mergeward sent back

Use the `gh` (GitHub) or `glab` (GitLab) CLI. If it is missing or not logged in, stop and say so.

## 1. Read the ticket

Read the ticket, its labels and its comments. Find Mergeward's latest comment.

Look at the labels:

- `mergeward:needs-info`: go to "Needs info".
- `mergeward:failed`: go to "Failed".
- `mergeward:pr-open`: go to "Handed to a person".
- `mergeward:answered`: go to "Answered".
- `mergeward:waiting`: go to "Waiting".
- Anything else (running, merged, or no Mergeward label): say which state the ticket is in
  and stop. Edit nothing, add no label.

The ready label is the one the repository's Mergeward setup uses (usually `ready`). If it is
not clear from the comment, which names it ("add the `…` label again"), ask the user.

## Reason and confidence

Give every change you propose to a ticket (a new description or added acceptance criteria, a label, a duplicate to close) a one-line reason and a confidence:

- **high**: the ticket's own text or the repository's recent tickets settle it.
- **medium**: they point that way but do not settle it.
- **low**: it is a guess.

Show both beside each change. When you offer the choice, offer "apply all", "apply the high
ones, ask me about the rest" and "apply none". Apply nothing before the user answers. The ready
label is never one of the high ones: it stays a separate question, asked as below.

When you change a ticket that exists, put each change's reason in the comment you leave on it.

## Needs info

1. Quote Mergeward's questions from its comment, as they are written.
2. Ask the user the questions one at a time, in plain words. Do not invent answers.
3. Draft the new description: the user's answers worked into the existing text, keeping what is
   already there. It needs a scope and acceptance criteria as a task list (`- [ ] ...`), or an
   "Acceptance criteria" heading with a list under it.
4. A long answer, or a picture, can go in a comment from the user instead. Mergeward reads a
   comment only from someone the repository trusts (the owner, a member or a trusted author), so
   use this only when the user is one of them. The description still gets the scope and the
   acceptance criteria. Post the comment only after the user confirms its exact text. A picture
   is one the user attaches to the comment themselves.
5. Show the full new description and wait for the user to confirm it. Then edit the ticket
   (`gh issue edit` or `glab issue update`).
6. Offer to add the ready label (see "Put the ready label back").

## Failed

1. Summarise Mergeward's failure comment in a few lines: what it tried and what went wrong.
2. Say whether retrying as is makes sense:
   - Retry as is when the cause is outside the ticket: a runner or network problem, a usage limit
     that has reset, a flaky check.
   - Change the ticket first when the cause is in it: unclear scope, criteria that cannot be met,
     a change too big for one run, or the same failure twice. Say what to change. Offer to
     edit the description with the user, as in "Needs info".
3. Offer to add the ready label.

## Handed to a person

A ticket whose pull request Mergeward gave up fixing keeps `mergeward:pr-open`, so its labels look
fine. Find its pull request (linked from the ticket or Mergeward's comments) and read the pull
request's comments (`gh pr view <n> --comments` or `glab mr view <n> --comments`).

1. If Mergeward's latest comment there is not the hand-over ("Mergeward tried N times to fix this
   pull request and is handing it to you"), or someone commented after it, say the pull request is
   in progress and stop. Edit nothing.
2. Otherwise summarise in a few lines what Mergeward tried and why the pull request still cannot merge.
3. Offer the two ways on: push a fix to the branch, or comment `/mergeward <what to change>` on the
   pull request (for a conflict, `/mergeward Resolve conflicts`).
4. Post a comment only after the user confirms its exact text. Otherwise change nothing.

## Answered

Mergeward answered the ticket instead of changing code. The answer is in its comment.

1. Summarise the answer in a few lines and point to the comment.
2. Say that a reply starting `/mergeward` on the ticket follows it up. Offer to draft one.
3. Post the comment only after the user confirms its exact text. Otherwise change nothing.

## Waiting

Mergeward holds the ticket until another one is done.

1. Name the ticket Mergeward's comment says it waits for.
2. Say the ticket starts on its own once that one is merged or closed, and that adding the
   ready label starts it now.
3. Offer to add the ready label. Only after a clear yes, add it (see the note on trust at the
   end). Otherwise change nothing.

## Put the ready label back

Ask the user to confirm. Only after a clear yes, add the ready label and remove
`mergeward:needs-info` or `mergeward:failed`. If the user says no or does not answer, leave the
labels as they are.

A ready ticket starts only when its author or an assignee is someone the repository trusts, so assign it when someone else or Mergeward wrote it.
