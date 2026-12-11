# The gate file

`.mergeward/gate.yml`. Any key not listed here is an error. A field left out takes its
default. Never write a field that is not in this list.

| Field | Values | Default |
| --- | --- | --- |
| `version` | `1` (required) | |
| `mode` | `shadow`, `enforce` | `shadow` |
| `always_human.paths` | list of globs | `[]` |
| `always_human.changes` | `dependency_added`, `env_var_added`, `schema_change` | `[]` |
| `auto_merge.max_lines_changed` | whole number | 200 |
| `auto_merge.max_files_changed` | whole number | 10 |
| `auto_merge.required_checks` | list of check names | `[]`: every check on the commit must pass, and there must be at least one |
| `auto_merge.require_tests_touched` | `true`, `false` | `true` |
| `auto_merge.only_paths` | list of globs, at least one; needs a gate that reads it (see below) | left out: any path |
| `review.model_review` | `required`, `off` | `required` |
| `review.max_risk` | `low`, `medium`, `high` | `low` |
| `review.agent` | `claude`, `copilot` | the runner's default agent |
| `post_merge.health_url` | http(s) URL | none |
| `post_merge.watch_minutes` | whole number, at least 1 | 15 |
| `post_merge.on_failure` | `pause` only; leave it out in new files | `pause` |
| `post_merge.check_from` | `server`, `runner` (a runner of `environment`, for a private health URL) | `server` |
| `post_merge.environment` | name of letters, digits, `.`, `-`, `_` | `default` |
| `budget.max_auto_merges_per_day` | whole number | 10 |

For a pull request Mergeward did not open (gated under the Settings choice "Gate those with the gate label", where a person adds the `gate` label, or "Gate all of them", where no label is needed; "Leave them alone" gates none), `review.model_review: required` holds it for a person, because Mergeward cannot review it; `off` lets the rest of the rules decide.

`.mergeward/**`, `**/.claude/**` and `.mcp.json` always wait for a person, whatever the file says.

`auto_merge.only_paths`, for example `only_paths: ["docs/**", "*.test.ts"]` under `auto_merge`, names the only paths that may merge without a person: every changed
file must match one of its globs, and a renamed file must match at both its old and new path.
Everything else still applies (`always_human`, the limits, the review, the budget). An empty
list is refused. A gate older than this field refuses the whole file, so every pull request
would need a person: write it only when the user asks for it, and tell them it needs a
Mergeward that reads `auto_merge.only_paths`.

## Review rules: `.mergeward/review.md`

An optional file of plain-English rules for the model review. It is not YAML and has no
fields; the table above does not apply to it.

- Read from the pull request's base branch, like `gate.yml` (for the default branch, `origin/<default>`). A change to it always needs a person.
- A rule can only raise the risk or say the change does not match the ticket. Anything that
  would lower the risk, skip the review or approve is ignored, so never write it.
- Over 20,000 characters it is not cut: the review is not run and every pull request needs a person.
- With `review.model_review: off` the file does nothing.
- On the server, a runner older than 0.4.0 reviews without it and its verdict does not count.

```markdown
- Anything that changes how invoices are rounded is high risk.
- A change to the refund flow that has no matching ticket does not match the ticket.
```

## A first file

```yaml
version: 1
mode: shadow
always_human:
  paths:
    - ".github/**"
    - "db/migrations/**"
    - "src/billing/**"
  changes: [schema_change]
auto_merge:
  required_checks: [test]
```

## Enforce, with everything spelled out

```yaml
version: 1
mode: enforce
always_human:
  paths:
    - ".github/**"
    - "terraform/**"
  changes: [dependency_added, env_var_added, schema_change]
auto_merge:
  max_lines_changed: 200
  max_files_changed: 10
  required_checks: [test, lint]
  require_tests_touched: true
review:
  model_review: required
  max_risk: low
post_merge:
  health_url: https://example.com/healthz
  watch_minutes: 15
budget:
  max_auto_merges_per_day: 10
```
