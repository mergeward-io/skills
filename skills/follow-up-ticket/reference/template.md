# Follow-up ticket from a review comment

Mergeward's own tests run these shapes through the checks it applies to every ticket.

## A change

Title: a short imperative sentence for the work the comment asks for.

```markdown
Follow-up to #123: what the reviewer pointed out and why it can wait, in one or two sentences.

## Scope

- What is in.
- What is out.
- Comment: https://github.com/owner/repo/pull/123#discussion_r1 (`src/upload.ts`, line 42), by the reviewer.
- The comment's words, quoted without a closing question mark: > What the reviewer wrote
  (a question is put in words instead: The reviewer asks whether this should retry.).

## Acceptance criteria

- [ ] What must be true when this is done.
- [ ] Tests that prove it.

Related: #123
```

On GitLab, write `!123` for the merge request in both lines (`#123` there is an issue).

## Model labels

The ticket gets one `model:` label from those the repository has. Match the repository's recent
tickets first. Otherwise pick by size and risk from the table under "Model labels" in the
`create-ticket` skill's `reference/template.md`; a spike takes the largest model.

## A question for a spike

Use when the comment asks something or needs an investigation before any change. The title starts with `Spike:`.

```markdown
Follow-up to #123: the question the reviewer raised and why it matters.

## Questions

- What should be decided or found out?

Related: #123
```

On GitLab, write `!123` for the merge request in both lines (`#123` there is an issue).
