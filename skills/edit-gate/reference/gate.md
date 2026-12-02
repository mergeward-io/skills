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
| `auto_merge.required_checks` | list of check names | `[]` |
| `auto_merge.require_tests_touched` | `true`, `false` | `true` |
| `review.model_review` | `required`, `off` | `required` |
| `review.max_risk` | `low`, `medium`, `high` | `low` |
| `review.agent` | `claude`, `copilot` | the runner's default agent |
| `post_merge.health_url` | http(s) URL | none |
| `post_merge.watch_minutes` | whole number, at least 1 | 15 |
| `post_merge.on_failure` | `pause` only; leave it out in new files | `pause` |
| `post_merge.check_from` | `server`, `runner` (a runner of `environment`, for a private health URL) | `server` |
| `post_merge.environment` | name of letters, digits, `.`, `-`, `_` | `default` |
| `budget.max_auto_merges_per_day` | whole number | 10 |

`.mergeward/**` is always protected, whatever the file says.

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
