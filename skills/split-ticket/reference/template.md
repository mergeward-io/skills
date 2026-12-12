# Parts of a split ticket

Each part is a change ticket that Mergeward can run alone. A part may instead be a spike: write it as
`create-ticket`'s spike template (`reference/template.md`, "Spike"), with `Part of #n`, a title that starts with `Spike:`, `## Questions`
and no criteria. Mergeward's own tests run these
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
repos: <path>, <path>
```

The `repos:` line is optional. Copy the original's `repos:` line when it has one, and leave it out when it does not.

## A part that must come after another

```markdown
Part of #120: what this part adds once the first part is merged.

## Scope

- What is in.
- What is left to the other parts.

## Acceptance criteria

- [ ] Another original criterion, copied unchanged.

Related: #120
repos: <path>, <path>
depends-on: #121
```

As above, the `repos:` line is optional: copy the original's `repos:` line when it has one, and leave it out when it does not.

## A spike part

Title: starts with `Spike:`, then what to find out, such as `Spike: which queue fits the upload retries`.
That start is what makes Mergeward read the part as a question, so it asks for no criteria.

```markdown
Part of #120: what this part finds out for the other parts.

## Questions

- First question?
- Second question?

Related: #120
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
tickets first. Otherwise pick by size and risk from the table under "Model labels" in the
`create-ticket` skill's `reference/template.md`.

