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
- The comment's words, quoted: > What the reviewer wrote.

## Acceptance criteria

- [ ] What must be true when this is done.
- [ ] Tests that prove it.

Related: #123
```

## Model labels

The ticket gets one `model:` label from those the repository has. Match the repository's recent
tickets first. Otherwise, from the smallest model to the largest the repository has:

| Work | Pick |
| --- | --- |
| Docs, copy, renames, config, a one-file change with no new logic | The smallest (for example `model:haiku`) |
| A contained feature or fix in one area, with its tests | A middle one (for example `model:sonnet`) |
| Several modules; schema migrations; auth, security, payments, concurrency | A large one (for example `model:opus`) |
| A spike, or the hardest cross-cutting change | The largest the repository has (for example `model:fable`) |

## A question for a spike

Use when the comment asks something or needs an investigation before any change. The title starts with `Spike:`.

```markdown
Follow-up to #123: the question the reviewer raised and why it matters.

## Questions

- What should be decided or found out?

Related: #123
```
