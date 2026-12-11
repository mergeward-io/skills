---
name: manage-project
description: Create or change a Mergeward project, a group of repositories worked on together, by writing `.mergeward/project.yml` in every member repository (and the umbrella, if any) so they all agree. Opens one pull request in each repository whose file changes. Use when setting up a project, adding or removing a member, or changing a member's path, landing order or verify command.
---

# Set up or change a project across its repositories

Turn what the user describes ("api and web, web lands after api, e2e from web") into
`.mergeward/project.yml` in each repository of the project. A project's settings are spread over
several repositories, and each repository says on its own that it is a member, so a hand edit in
one easily leaves the others disagreeing. This skill changes all of them at once. Nothing is
written until the user has seen the full new file for every repository and confirmed. The
fields, rules and examples are in [the reference](reference/project.md); write only those
fields, since Mergeward rejects any other key.

## 1. Check the tools and every repository

Ask for the repositories if the user has not named them all, as `owner/name` (a GitLab project
may be `group/subgroup/name`), and for the project name when it is new. Pick the CLI from the
host the repositories are on (or the `origin` remote): `gh` for GitHub, `glab` for GitLab.

- Run `gh auth status` or `glab auth status`. If the CLI is not installed or not logged in, stop
  and say so plainly (for example "`gh` is not installed" or "`gh` is not logged in: run
  `gh auth login`"). Do not try another way to reach the host.
- For each repository, check that you can write to it:
  `gh repo view <owner/name> --json viewerPermission -q .viewerPermission` must be `ADMIN`,
  `MAINTAIN` or `WRITE`; with GitLab, `glab api projects/<url-encoded path>` must show
  `permissions.project_access.access_level` or `permissions.group_access.access_level` of at
  least 30 (Developer). If a repository does not exist or you cannot write to it, stop and name
  it ("cannot write to acme/web"). Do not propose a change to the other repositories without it.

## 2. Read the current files from each default branch

For each repository the user names, and the umbrella if there is one, find the default branch
(`gh repo view <owner/name> --json defaultBranchRef -q .defaultBranchRef.name`, or
`glab repo view <path>`) and read the file from it:

- GitHub: `gh api "repos/<owner>/<name>/contents/.mergeward/project.yml?ref=<default>" -H "Accept: application/vnd.github.raw"`
- GitLab: `glab api "projects/<url-encoded path>/repository/files/.mergeward%2Fproject.yml/raw?ref=<default>"`

A 404 means the repository has no file yet. Never read it from a local working copy: a local edit
or another branch is not what Mergeward reads. If a repository's `members` or `lands_after` names
a repository the user did not mention, read that one too and tell the user, since it is part of
the same project. Each member must be a repository added to Mergeward in the same account, or in one
that shares its owner: a repository Mergeward cannot reach, or one removed from it, stops the project
being used. Start from what is there, and keep every field and comment the user did not ask
to change.

## 3. Apply the change to the whole project

Work out the new file for every repository, not only the one the user talked about:

- **Create a project**: one file per member with `version: 1`, the `project` name and a `path`;
  `lands_after` and `verify` only where the user asked. If a repository already names another
  project, say so and ask before moving it.
- **Add a member**: a new file in that repository naming the project, with a `path` no other
  member uses. Add it to the umbrella's `members`, if there is an umbrella.
- **Remove a member**: delete `.mergeward/project.yml` in that repository (only its own file can
  take it out of the project), remove it from every other member's `lands_after`, and remove it
  from the umbrella's `members`.
- **Change a member's `path`, `lands_after` or `verify`**: edit that member's file. A
  `lands_after` entry is another member that lands first ("web lands after api" goes in web's
  file as `lands_after: [acme/api]`). `verify` is a command run from that member's `path`.
- **Add an umbrella repository**: a file in it naming the project, with its own `path` (usually
  `.`, the workspace root) and `members` listing every other member. An umbrella repository is not
  the same as an issue labelled `umbrella`: that label makes Mergeward treat the issue as a group of
  tickets, while this repository only holds the project's file.
- **Drop the umbrella**: delete its `.mergeward/project.yml`, and remove it from any member's
  `lands_after`. The members keep their own files; a project needs no umbrella.

## 4. Check the whole project against the rules

Before showing anything, check the full set of new files together against the rules in
[the reference](reference/project.md#rules):

- every file is valid on its own: only known fields, `version: 1`, a valid project name;
- every listed member's file names the project itself (`project: <name>`);
- every `path` is relative (not absolute, no `..`, no `~`, `/` between directories) and no
  two members have the same `path`;
- `lands_after` names only members and has no cycle (a member that lands after another that,
  directly or through others, lands after it);
- the umbrella's `members` names only members;
- each repository is added to Mergeward in the same account (or one that shares its owner);
- no repository is listed twice in one `lands_after` or `members`.

If the change the user asked for breaks a rule, refuse to propose it: say which rule and which
repositories, and suggest a fix (another `path`, dropping one `lands_after` entry). Do not show
a result that breaks the rules.

## 5. Confirm

Show, before writing anything: the **full new file for each repository** under its
`owner/name` (or "file deleted"), which repositories are unchanged, the landing order, and a
plain-language summary of what changes. Do not write anything until the user confirms. Apply
their edits, check again (step 4) and show it again.

## 6. Write one branch and one pull request per changed repository

For each repository whose file changes, and only those:

- Clone it (`gh repo clone <owner/name>` or `glab repo clone <path>`) into a temporary
  directory, and create a branch from the default branch, for example
  `mergeward/project-<project>`. Never commit or push to the default branch.
- Write or delete `.mergeward/project.yml`, commit, push the branch, and open a pull request:
  `gh pr create --repo <owner/name> --title "<title>" --body-file <file>` or
  `glab mr create --repo <path> --title "<title>" --description "$(cat <file>)"`.

Once they are all open, edit each description so that it links every other one
(`gh pr edit <number> --repo <owner/name> --body-file <file>` or
`glab mr update <number> --repo <path> --description "$(cat <file>)"`). Each description has the
summary, the links, and this sentence: "The project only takes effect once every one of these
pull requests is merged." Until all are merged, Mergeward may report a problem or run a ticket in fewer repositories.

Tell the user that each of these pull requests always needs a person to merge it, because
`.mergeward/**` is protected and Mergeward never merges it on its own. Do not add a `ready`
label, or any label, anywhere. Report every URL. Tell the user that a ticket can name the members it needs with a `repos: <path>, <path>` line of its own, instead of running across the whole project, which needs the project to have no problems.
