# Parts of a split ticket

Each part is a change ticket that Mergeward can run alone. Mergeward's own tests run these
shapes through the checks it applies to every ticket and to its dependency lines.

## A part that comes first

Title: a short imperative sentence for this part only.

```markdown
Part of #120: what this part delivers on its own, in one or two sentences.

## Scope

- What is in.
- What is left to the other parts.

## Acceptance criteria

- [ ] An original criterion, copied unchanged.
- [ ] Tests that prove it.

Related: #120
```

## A part that must come after another

```markdown
Part of #120: what this part adds once the first part is merged.

## Scope

- What is in.
- What is left to the other parts.

## Acceptance criteria

- [ ] Another original criterion, copied unchanged.

Related: #120
depends-on: #121
```

## The comment on the original

```markdown
Split into parts, in order:

- #121 First part
- #122 Second part (depends-on #121)

Dropped, with the user's confirmation:

- [ ] A criterion nobody wants any more (reason)
```

Leave out the "Dropped" list when nothing was dropped.

## Model labels

Each part gets one `model:` label from those the repository has. Match the repository's recent
tickets first. Otherwise, from the smallest model to the largest the repository has:

| Work in the part | Pick |
| --- | --- |
| Docs, copy, renames, config, a one-file change with no new logic | The smallest (for example `model:haiku`) |
| A contained feature or fix in one area, with its tests | A middle one (for example `model:sonnet`) |
| Several modules; schema migrations; auth, security, payments, concurrency | A large one (for example `model:opus`) |
| The hardest cross-cutting change | The largest the repository has (for example `model:fable`) |
