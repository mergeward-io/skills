# The project file

`.mergeward/project.yml`, read from each repository's default branch. Any key not listed here
is an error, and the repository is then in no project until it is fixed. Never write a field
that is not in this list.

| Field | Values | Default |
| --- | --- | --- |
| `version` | `1` (required) | |
| `project` | the project's name: up to 64 lowercase letters, digits, `-` and `_`, starting with a letter or digit (required) | |
| `path` | where the repository sits in the workspace, relative to its root: `web`, `apps/web`, or `.` for the root (required) | |
| `lands_after` | list of members, as `owner/name`, whose pull requests merge before this one's | `[]` |
| `verify` | a command run from `path` after every run that changes something, and again on the set's heads before it merges; posts `mergeward/verify` on every pull request of the set | none |
| `members` | on an umbrella repository, the members it expects, as `owner/name` | `[]` |

`.mergeward/**` is always protected, so a change to this file always needs a person.

## Rules

Mergeward does not use a project while any of these is broken:

- Each file is valid on its own: only the fields listed above, `version: 1`, and a valid `project` name.
- A repository is a member only if its own file says `project: <name>`. Listing it in another
  repository's `lands_after` or `members` does not make it one.
- Each member is a repository added to Mergeward in the same account, or in one that shares its
  owner. One Mergeward cannot reach, or one removed from it, stops the project being used.
- `path` is relative: not absolute, no `..`, no `~`, `/` between directories, and no two members
  have the same `path`.
- `lands_after` names only members, and does not go round in a cycle.
- An umbrella's `members` names only members.
- No repository is listed twice in one `lands_after` or `members`.

## Examples

Each block is one repository's file; the first line names the repository.

### Two repositories, no umbrella

"api and web, web lands after api, e2e from web".

```yaml
# acme/api
version: 1
project: shop
path: api
```

```yaml
# acme/web
version: 1
project: shop
path: web
lands_after: [acme/api]
verify: pnpm e2e
```

### Two repositories with an umbrella

```yaml
# acme/shop
version: 1
project: shop
path: .
members: [acme/api, acme/web]
```

```yaml
# acme/api
version: 1
project: shop
path: api
```

```yaml
# acme/web
version: 1
project: shop
path: web
lands_after: [acme/api]
verify: pnpm e2e
```

### Three repositories, no umbrella

The shared types land first, then the API, then the web app.

```yaml
# acme/types
version: 1
project: shop
path: packages/types
```

```yaml
# acme/api
version: 1
project: shop
path: apps/api
lands_after: [acme/types]
verify: pnpm test
```

```yaml
# acme/web
version: 1
project: shop
path: apps/web
lands_after: [acme/types, acme/api]
verify: pnpm e2e
```

### Three repositories with an umbrella

```yaml
# acme/shop
version: 1
project: shop
path: .
members: [acme/types, acme/api, acme/web]
verify: pnpm e2e
```

```yaml
# acme/types
version: 1
project: shop
path: packages/types
```

```yaml
# acme/api
version: 1
project: shop
path: apps/api
lands_after: [acme/types]
```

```yaml
# acme/web
version: 1
project: shop
path: apps/web
lands_after: [acme/api]
```
