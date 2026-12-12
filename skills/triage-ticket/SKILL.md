---
name: triage-ticket
description: Triage a ticket Mergeward sent back (mergeward:needs-info or mergeward:failed), answered (mergeward:answered), is holding for another ticket (mergeward:waiting) or whose pull request is open (mergeward:pr-open) or was closed without being merged, or a pull request Mergeward did not open that is still being worked on, left for a person, waiting to merge, waiting for the user's reply to a question Mergeward asked on it, in shadow mode, or a ticket that is paused or not started. Reads Mergeward's comment, explains what is missing, what failed, what it waits for or what the pull request needs, helps fix the description and puts the ready label back, or posts a /mergeward comment, after the user confirms.
---

# Triage a ticket Mergeward sent back

Use the `gh` (GitHub) or `glab` (GitLab) CLI. If it is missing or not logged in, stop and say so.

## 1. Read the ticket

Read the ticket, its labels and its comments. Find Mergeward's latest comment.

If the user gives a pull request that no ticket names, go to "Pull request Mergeward did not open"
instead of reading labels.

Look at the labels:

- `mergeward:needs-info`: go to "Needs info".
- `mergeward:failed`: go to "Failed".
- `mergeward:pr-open`: go to "Pull request open".
- `mergeward:answered`: go to "Answered".
- `mergeward:waiting`: go to "Waiting".
- `mergeward:running` with a latest comment starting "Mergeward paused this ticket": go to
  "Paused".
- A latest comment starting "**Mergeward cannot start this ticket yet:" or "**Mergeward has not
  started this ticket:", on a ready ticket, whatever its Mergeward labels (the first comes with
  `mergeward:running`, the second with none): go to "Not started".
- Anything else (running, merged, or no Mergeward label): say which state the ticket is in
  and stop. Edit nothing, add no label. Two cases to name:
  - Latest comment "The pull request was closed without merging.": quote it and say adding the
    repository's ready label starts the ticket again, with a
    new pull request (see "Pull request open"). Offer it as under "Put the ready label back".
  - A ready ticket with no Mergeward label and no comment has not been vouched for (see the note
    on trust at the end).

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
   already there. This skill asks for a scope and acceptance criteria as a task list (`- [ ] ...`);
   that is the skill's own shape. Mergeward itself needs less: a task item, an "Acceptance criteria"
   heading with something under it, any list, or 20 words, and it reads no `## Scope` heading.
4. A long answer can go in a comment from the user instead, and so can a picture. Mergeward reads a
   comment only from someone the repository trusts (the owner, a member or a trusted author), so
   use this only when the user is one of them. The description still gets the scope and the
   acceptance criteria. Post the comment only after the user confirms its exact text. A picture
   the user attaches to the comment reaches the agent on GitHub only. On GitLab or Jira, the user
   describes the picture in words in the comment instead.
5. Show the full new description and wait for the user to confirm it. Then edit the ticket
   (`gh issue edit` or `glab issue update`).
6. Offer to add the ready label (see "Put the ready label back").

## Failed

1. Summarise Mergeward's failure comment in a few lines: what it tried and what went wrong.
2. Say whether retrying as is makes sense:
   - Fix the setup first, then retry, when the cause's next step is setup: a Claude credential, Claude
     Code missing on the runner, a runner too old, a job never picked up, cloning, containers or the
     toolchain. The comment and the ticket's page link to the step to fix. A retry before that fails the
     same way.
   - Retry as is only for a passing problem: the network, a flaky check. (A usage limit is not a
     failure: see "Paused".)
   - Change the ticket first when the cause is in it: unclear scope, criteria that cannot be met,
     a change too big for one run, or the same failure twice. Say what to change. Offer to
     edit the description with the user, as in "Needs info".
   - When the comment says `The agent timed out`, read whether it names unfinished work: a paragraph
     starting "What the agent had changed when it stopped is on a branch of its own", then a
     `mergeward/partial/…` branch with a link. Say what that paragraph says a retry does:
     - "A retry starts from it and carries on, checking it first; delete the branch to have the
       retry start from scratch instead.": a retry carries on from that branch. To start over,
       the user deletes the branch before retrying.
     - "A retry starts from it in each repository below and carries on, checking it first; delete
       the branch in a repository to have the retry start from scratch there instead.": the ticket's
       project has several repositories. The comment lists one line for each repository that holds
       unfinished work. A retry carries on in each repository listed and starts from scratch in the
       others. To start over in one repository, the user deletes its branch there before retrying;
       the retry then starts from scratch in that repository only.
     - No such paragraph: nothing unfinished was kept, so a retry starts again from an empty
       checkout, so retrying as is will likely time out again. Splitting the ticket (the
       `split-ticket` skill) or raising the agent time limit, as the comment says, is the way on.
3. Offer to add the ready label.

## Pull request open

A ticket with `mergeward:pr-open` has a pull request. Mergeward takes the label off when the pull
request is closed without being merged, but a ticket closed before that may still carry it. Find
the pull request (linked from the ticket or Mergeward's comments). Read its comments (`gh pr view <n> --comments` or `glab mr view <n> --comments`),
its head commit (`gh pr view <n> --json headRefOid` or `glab mr view <n>`), and its checks
(`gh pr checks <n>` or `glab ci status`).

The gate's latest comment is the one whose first line starts with `**Mergeward gate (`, except at
a hand-over (see "Hand-over" below). Its
`mergeward/gate` status on the head commit (`gh api repos/<owner>/<repo>/commits/<sha>/statuses`,
or the commit's checks in GitLab) says the same thing in one line. Its description starts with
the headline, and "Shadow:" in front of it in shadow mode.

1. **Closed without being merged.** Read the pull request's state first (`gh pr view <n> --json
   state` or `glab mr view <n>`). If it is closed and not merged, and it is not part of a change set
   with other pull requests still open (for those, see the next case):
   - Say nothing more happens on its own, and the dashboard shows the ticket under Needs you.
   - Quote Mergeward's comment on the ticket, "The pull request was closed without merging.",
     if there, and say to add the repository's ready label. Say the two ways on: close the ticket if the change is not wanted, or add the ready
     label again to have Mergeward start over. A new run starts from the base branch, not from the closed pull
     request's commits, replaces the old branch and opens a new pull request, so the closed one
     cannot be reopened afterwards.
   - If the pull request was closed because the change was wrong, offer to fix the ticket's
     description first, as in "Needs info", so the next run does not repeat it.
   - Offer the ready label as under "Put the ready label back". Do not offer a `/mergeward`
     comment: Mergeward does not act on one on a closed pull request.
2. **A change set that needs a person.** Look for these comments from Mergeward, on the pull
   request or the ticket, newer than the hand-over:
   - `**Mergeward: landing this change set stopped at …, so it needs a person.**`
   - `**Mergeward: … was closed without being merged, so this change set needs a person.**`
   - the comment saying a member of the set got no pull request
   - `<pull request> was not merged: <base> has moved since its checks ran, and the change set
     could not be brought up to date: …` (quote the reason after it)
   - `**Mergeward did not act on this comment: this change set needs a person.**`

   If the newest of them is one of these, say what landed and what did not, as the comment lists
   them. Say the change set is now the user's to finish: they merge or close its pull requests
   themselves. As for a closed pull request, offer no `/mergeward` comment and do not ask Mergeward
   to try again. Change nothing.

   The exception is the comment saying a pull request "was not merged: its branch conflicts with
   …, and no runner is to resolve it. Nothing of the change set has landed …". If that is the
   newest, the set is open again: go on to the next step and offer `/mergeward` as there.
3. **Hand-over.** If Mergeward's latest comment is the hand-over ("Mergeward tried N times to fix
   this pull request and is handing it to you:", where N can be 1) and no one has commented after it, summarise in a
   few lines what Mergeward tried and why the pull request still cannot merge. Then offer the two
   ways on: push a fix to the branch, or comment `/mergeward <what to change>` on the pull request
   (for a conflict, `/mergeward Resolve conflicts`). A reply must start with `/mergeward`, followed by
   what to change: a comment with `/mergeward` alone, or with it later in the text, is not read. Post a comment only after the user confirms its
   exact text. Otherwise change nothing.

   The hand-over and the gate's verdict are one comment: the hand-over text first, then the gate's
   comment (`**Mergeward gate (`…) below a rule. Read the gate's part there. A conflict, which the
   gate does not judge, gets the hand-over alone.

   When the attempts stopped early, the comment also says `Mergeward stopped there: the agent
   pushed nothing, and the commit and the failure are still the ones it was given, so another
   attempt would be given the same input.` Quote it. Only a new commit on the branch, or a
   `/mergeward` reply that says what to change, gets another try; adding the ready label or
   waiting does not.
4. **Mergeward asked a question on the pull request.** If Mergeward's newest comment on the pull
   request starts `Mergeward needs your input before it changes this pull request:` and no comment
   starting `/mergeward` is newer than it, Mergeward is waiting for a reply, whatever the gate's
   comment says: it still says what it said of the same commit, so do not read it as "left for a
   person", "shadow mode" or "still being worked on". Do not read the gate's comment.
   - Quote Mergeward's questions and ask them as in "Needs info".
   - Say the pull request does not move until someone replies on it with `/mergeward <the reply>`.
     The dashboard shows the ticket as "Needs you" with "Reply on the pull request". Never suggest
     adding the ready label again or editing the ticket: neither answers the question.
   - Say a reply that adds nothing ("Try again") gets the same question back. When Mergeward says it
     cannot reproduce a failing check, the reply names the check and what fails in it. When a
     check fails only once the base branch is merged in, Mergeward merges the base branch itself
     (runner 0.7.4 or newer): the agent is told how far the branch is behind, and the commit it
     pushes starts "Merge main and fix". The reply need not ask for it. Only with an older runner,
     or when the agent still answers that it cannot reproduce the failure, ask Mergeward in the
     reply to merge the base branch first.
   - Offer to draft the reply. Post it (`gh pr comment` or `glab mr note`) only after the user
     confirms its exact text. Otherwise change nothing.
5. **Otherwise, the gate's comment says which of these holds.** Go through them in order. Edit nothing.
   - **Still being worked on.** A job runs, a check is pending, or the gate's comment names a commit
     other than the head (it has not judged the last commit yet). Say Mergeward is still working on
     the pull request, and that nothing is asked of the user until it has a verdict.
   - **Left for a person.** The first line is `**Mergeward gate (enforce mode): needs a human**`, or
     `**Mergeward gate (enforce mode): the change set needs a human**` for pull requests judged
     together. Summarise the steps that did not pass and the lines under "Why it needs a human", if
     there are any. Say nothing more happens until a person reviews and merges the pull request, or
     changes it. Offer to help the user see what to change, but do not ask Mergeward to try again.
   - **Waiting to merge.** The first line ends `eligible, but not merged`, and the last line ends
     with `Not merged: Waiting: …` (it begins with the commit and the rules, as in "Commit `abc1234`, rules `…`."). Quote the wait and until when, as written (for example merge hours,
     a dated freeze, or the daily auto-merge budget). Say the pull request needs nothing from the
     user: Mergeward merges it on its own once the wait ends, if its last commit has not changed.
     The same comment can end `Not merged: ` with no "Waiting:", for one of the other waits below. Match
     them by their words, say what each waits for, and say the user need do nothing: Mergeward goes
     on by itself.
     - `#N is ahead of this pull request in the line to merge into <branch>. This pull request waits its turn: …`: another pull
       request on the branch is ahead in the line (one auto-merge at a time, oldest verdict first); it
       may itself be waiting for a runner or for its checks. This one goes after it.
     - `**Mergeward: this pull request's turn to merge has come, but it is being brought up to date first.**`: the
       branch it merges into has moved since its checks ran, so a runner merges it into the branch and runs the
       verify commands again, and the gate judges the new commit. Said once for each judged commit.
     - `Waiting for the host to merge <branch> into the branch; the gate judges the new commit once its
       checks have run.`: the branch is being brought up to date; the gate judges the new commit
       once its checks have run.
     - On GitLab, the same wait reads `Waiting for a runner to merge <base> into the branch (runner
       0.7.0 or newer); the gate judges the new commit once its checks have run.`, or `<base> has moved
       since the checks of <sha> ran, so Mergeward asked a runner to merge <base> into the branch instead
       of merging it. …`. A runner does the update. When the branch conflicts it says `The branch
       conflicts with <base>. A runner was asked to resolve it.`: Mergeward resolves it, and the user need do nothing.
     - `The branch conflicts with <base>. Resolve the conflict; the gate judges the commit that resolves
       it.`: no runner will resolve it. The author or user merges `<base>` into the branch or resolves
       the conflict and pushes; the gate then judges the new commit. Do not tell them to wait.
     - A comment starting `**Mergeward: this pull request conflicts with `<base>` again.**`: the attempts
       to fix it were used up and Mergeward does not try again. The user merges `<base>` into the branch
       or resolves the conflict, or comments `/mergeward` and what to change to have Mergeward try again.
     - `<base> has moved since its checks ran. It is checked together with #a, #b on the newest commit
       of <base> (#n), …` or `Checked together with #a, #b on the newest commit of <base>, and the
       checks passed. Each merges in its turn, oldest verdict first.`: the pull requests waiting on
       the branch are checked together, as a batch. The pull request also has a comment starting
       `**Mergeward: this pull request is checked together with …`, and a draft pull request titled
       `Mergeward batch: …` exists for the check. No one merges that draft pull request: Mergeward
       closes it. Say the user need leave it alone.
   - **After a wait.** Before you read the gate's last comment as "nothing asked of the user", look
     for a newer comment from Mergeward:
     - `**Mergeward: not merged.**`, or `**Mergeward: the gate said this pull request may auto-merge,
       but it was not merged.**`: the pull request is now the user's to merge or change. Quote the
       reason it gives, and do not say Mergeward will merge it.
     - `**Mergeward: merged as `sha`,** after waiting its turn …`: it merged. Say so.
   - **Shadow mode.** The first line is `**Mergeward gate (shadow mode): would auto-merge**`, or
     `**Mergeward gate (shadow mode): needs a human**` or `… the change set would auto-merge` (or `… the change set needs a human`), and a
     line says "Shadow mode records the decision and merges nothing". Say Mergeward will not merge
     it either way: a person needs to review and merge it. For a `needs a human` verdict,
     summarise the reasons in a few lines, as for "Left for a person".
   - **Merged or on its way, nothing asked of the user.** The first line ends `auto-merged`,
     `auto-merges in its turn` or, for pull requests judged together, `the change set lands in
     order`: Mergeward merges it, or has, by itself. Say the user need do nothing.
   - **Anything else.** Quote the first and last lines of the gate's comment as written, and ask the user
     what they make of it. Do not guess.

## Pull request Mergeward did not open

A person opened this pull request and Mergeward did not: no ticket names it and it gets no
`mergeward:*` labels, so a missing label does not mean it has not been vouched for. It applies when
the pull request carries the `gate` label, or has a gate comment (first line starts
`**Mergeward gate (`) and no `mergeward:*` ticket.

1. Say Mergeward only gates this pull request. It does not write, fix or retry it.
2. Read the gate's comment with the steps under "Pull request open" (the "Otherwise, the gate's
   comment says which of these holds" case): the pull request, its head commit, its checks and the
   gate's latest comment. Say what it says.
3. If the gate's last words are a wait starting `Not gated:`, the gate is not judging it now. Say
   what the author does, by the reason:
   - `Not gated: the repository no longer gates pull requests Mergeward did not open.`: the setting
     on the repository's Settings page is "Leave them alone". The owner changes it to "Gate those with
     the gate label" or "Gate all of them", or the author merges it without the gate.
   - `Not gated: the gate label was removed.`: the author adds the `gate` label again, or the owner
     chooses "Gate all of them".
   - `Not gated: it is a draft. Mark it ready for review to have it judged.`: the author marks it
     ready for review.
   - `Not gated: no one vouches for it. …`: its author is not the owner or an allowed author, and it
     is not assigned to the owner or a member. The owner or a member assigns it to themself.
   - `Not gated: its branch is in a fork.`: the gate only judges branches of the repository, so the
     author pushes the branch to the repository and opens the pull request from there.
   - `Not gated: its branch is one of Mergeward's.`: Mergeward's branches are not gated this way;
     the author uses another branch name.
   Otherwise, say what the author does next: a person's verdict means a person reviews and merges it; a
   conflict or a failed check is fixed by the author pushing to the branch. If the comment says
   `Mergeward does not review a pull request it did not open, and gate.yml requires a model review, so a person merges this one.`,
   say that `review.model_review: required` holds every such pull request, and that the `edit-gate`
   skill can propose `off`.
4. Do not offer a `/mergeward` comment (it only gets the reply that Mergeward only gates this pull
   request), and do not offer the ready label or edit a ticket. Change nothing.

## Answered

Mergeward answered the ticket instead of changing code. The answer is in its comment.

1. Summarise the answer in a few lines and point to the comment.
2. Say that a reply starting `/mergeward` on the ticket follows it up. Offer to draft one. Say what
   limits a reply: Mergeward acts only on a reply from the owner, a member or a trusted author; a
   reply is cut at 4,000 characters; and the agent is given the newest 30 entries of the
   conversation. (A pull request's revision is different: it takes at most 20 new `/mergeward`
   comments at a time, the oldest first, and leaves the rest for the next one.) The owner or a member of the
   owning team can also reply from the ticket's page: under "Mergeward's answer", write the reply and press
   **Send reply**.
3. Post the comment only after the user confirms its exact text. Otherwise change nothing.

## Waiting

Mergeward holds the ticket until another one is done. Either the ticket declares the dependency
(`depends-on:` line or a "blocked by" link), or Mergeward planned the tickets that were ready and
put this one after another: its comment then starts "Mergeward planned this ticket with the other
tickets that were ready" and says "It starts once #n is merged, so it builds on top".

1. Name the ticket Mergeward's comment says it waits for.
2. Say the ticket starts on its own once that one is merged or closed, and that adding the ready label starts it now. If that ticket has failed (`mergeward:failed`), it keeps holding this one until it is retried and merged, or closed. A declared dependency also stops by removing the
   `depends-on` line from the description or the "blocked by" link.
3. Offer to add the ready label. Only after a clear yes, add it (see "Put the ready label back").
   Otherwise change nothing.

## Paused

A job held by a usage limit has not failed. The ticket keeps `mergeward:running` and Mergeward
comments "Mergeward paused this ticket: …". Quote it. When the comment gives a time, it says "Nothing: it starts again by itself." under "What to do next:", and "To start it sooner, retry from the ticket's page" as a line under its dashboard links. The ticket starts again by itself at that time; **Retry now**, the button on the
ticket's page, starts it sooner. When it gives no time, it says "Retry from the ticket's page once the limit has
cleared", and the ticket does not start by itself: the user presses **Retry now** once the limit has cleared. Change nothing: do
not add the ready label or edit the ticket.

## Not started

A ready ticket may not have started, with or without `mergeward:running`. Look for one of these comments
and quote it with its "What to do next", rather than calling the ticket running:

- `**Mergeward cannot start this ticket yet: <cause>.**`: the repository has no working way to run
  jobs. Finish the setup or switch the way, as its links say. The ticket starts by itself once a job can run.
- `**Mergeward has not started this ticket: the plan's repositories are all in use.**`: the plan
  allows no more active repositories. Choose which are active on the Repositories page, or move the account to
  another plan.

Change nothing: do not add the ready label or edit the ticket.

## Put the ready label back

Ask the user to confirm. Only after a clear yes, add the ready label and remove
`mergeward:needs-info` or `mergeward:failed`. If the user says no or does not answer, leave the
labels as they are.

A ready ticket starts only when its author is the owner or an allowed author, or it is assigned to the owner or a member, or the owner or a member presses **Start** beside it on the Tickets page. So assign it when someone else wrote it, or when Mergeward wrote it on GitHub, where it writes as its App. On GitLab and Jira Mergeward writes as the owner of the stored token, a trusted author, so its own tickets need no assignment there. A member's own ticket starts once it is assigned to the owner or a member.
