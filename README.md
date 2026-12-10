# Mergeward skills

[Agent Skills](https://agentskills.io) for people working on a project
[Mergeward](https://mergeward.io) watches. Each directory under `skills/` is one skill (a
`SKILL.md` with frontmatter, and its reference files), and the repository is also a Claude Code
plugin and plugin marketplace.

- `create-ticket`: draft a ticket Mergeward can run, or an umbrella for a group of tickets.
- `follow-up-ticket`: turn a pull request review comment into a ticket that links it.
- `edit-gate`: write or change `.mergeward/gate.yml`, flagging every change that loosens the gate, and write review rules in `.mergeward/review.md`.
- `manage-project`: create or change a project's `.mergeward/project.yml` in every member
  repository (and the umbrella) at once, one pull request per repository.
- `split-ticket`: split a large ticket into parts that can each ship alone.
- `triage-ticket`: triage a ticket Mergeward sent back, answered or is holding for another ticket, or whose pull request is open, or a pull request Mergeward did not open that it only gates (still being worked on, left for a person, waiting to merge, waiting for the user's reply to a question on it, in shadow mode, paused or not started).

Every skill shows its full draft and writes nothing until you confirm. Ask in your own words
("create tickets for this", "split #120"), or type `/` and choose one.

## Installing

Use one of these per project, not several: each skill would appear twice.

**From Mergeward.** The **Mergeward skills** card on the repository's settings page adds, updates or removes the skills, by a pull request on GitHub or a merge request on GitLab. Or `pnpm mergeward skills --repo owner/name` (the local script, run from a clone of Mergeward). Either writes `.claude/skills/mergeward-<skill>/` (or `.agents/skills`,
`.github/skills`). Mergeward stamps each copy with its version and says when it is outdated or
was edited by hand.

**As a Claude Code plugin.**

```bash
claude plugin marketplace add mergeward-io/skills
claude plugin install mergeward@mergeward
```

Or, for everyone working on a project, in its `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "mergeward": { "source": { "source": "github", "repo": "mergeward-io/skills" } }
  },
  "enabledPlugins": { "mergeward@mergeward": true }
}
```

The skills are then named `/mergeward:create-ticket` and so on.

**With [APM](https://github.com/microsoft/apm).** In the project's `apm.yml`, then `apm install`:

```yaml
name: my-project
version: 1.0.0
targets:
  - claude
dependencies:
  apm:
    - git: https://github.com/mergeward-io/skills.git
      skills: ["*"]
```

`skills: ["*"]` is required: without it APM installs the repository as a Claude plugin under
`.agents/plugins/`. APM writes `.claude/skills/<skill>/`, without the `mergeward-` prefix and
without Mergeward's version stamp, so Mergeward cannot tell an APM install's version.

**By hand.** Copy a skill directory into `.claude/skills/` of your project.

**To try them** from a clone: `claude --plugin-dir .`

## Changing a skill

`npm test` runs the tests of its own checks, then checks the frontmatter of every skill, that the
relative links in each `SKILL.md` point to a file inside the skill and, when they name a `#anchor`, to a
heading of that file, that the skills listed in this README are the folders under `skills/`, and that `package.json`,
`.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` agree. Bump the version in
both `package.json` and `.claude-plugin/plugin.json` in every change to a skill (CI fails a pull
request that does not): Mergeward stamps it into each copy it installs and reports older copies
as outdated.

A push to `main` with a version that is not on npm yet publishes it as
[`@mergeward/skills`](https://www.npmjs.com/package/@mergeward/skills), which Mergeward
depends on.

Mergeward's own tests also check the skills against what it parses (ticket shapes, the gate and
project files), so a change here may need a matching change there.

## Licence

[Apache-2.0](LICENSE): free to use, change and share, in any project. Keep the notice with copies you share.
