# RepoLens

RepoLens is an opinionated Codex plugin for learning from unfamiliar software
repositories and evaluating project ideas inspired by them.

## Verified plugin contract

The packaging contract was checked against the official OpenAI documentation on
2026-11-03:

- [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [Build skills](https://learn.chatgpt.com/docs/build-skills?product=breeze)
- [Plugin submission errors](https://developers.openai.com/plugins/deploy/submission-errors)

The verified Day 1 contract is:

- The canonical portable manifest is `plugin.json` at the plugin root.
- The manifest identifies the plugin with a schema URL, stable name, semantic
  version, non-empty description, author, and OpenAI-facing interface metadata.
- Portable hosts discover skills as immediate children of the root `skills/`
  directory; the root manifest does not need a `skills` field.
- Every skill has a non-empty `SKILL.md` with YAML frontmatter containing a
  unique `name` and a trigger-oriented `description`.
- A skill may contain `scripts/`, `references/`, and `assets/`. These hold
  executable helpers, detailed supporting documentation, and reusable resources
  respectively; they are not additional skills.
- `agents/openai.yaml` is optional. When included, it must contain an
  `interface` mapping with non-empty `display_name` and `short_description`.
- OpenAI-specific plugin settings belong in `extensions.com.openai`. RepoLens
  uses `onboardingSkill` to point to `./skills/setup-profile/SKILL.md`.
- `.codex-plugin/plugin.json` is only a compatibility fallback. RepoLens does not
  add it unless local acceptance later proves it necessary.

The contract was rechecked on 2026-12-01 before writing the V0.1 local
acceptance guide. RepoLens is a local release; public plugin-directory
publication is not part of V0.1.

## Requirements

- Codex desktop on macOS for formal V0.1 acceptance.
- Node.js 20 or newer and Git.
- Archify installed and healthy for a complete Learning Workflow. RepoLens can
  continue without it, but the Learning result is explicitly incomplete.
- Optional: `gh` or an available GitHub connection for private repositories.

Ordinary RepoLens use does not require or request an OpenAI API key. The
developer-only model regression command is described separately below.

## Install from a local source

1. Clone or download this repository without installing or executing any
   repository you intend to analyze.
2. In Codex desktop, use the current local-plugin installation flow and select
   this repository root—the directory containing `plugin.json`.
3. Start a new chat if the host requires a fresh discovery cycle.
4. Confirm that RepoLens exposes exactly `setup-profile`, `learn-project`, and
   `evaluate-idea`, and that onboarding targets `setup-profile`.
5. Invoke `$setup-profile` and confirm the preview before allowing it to save.

Codex UI labels may change between releases. The durable verification is that
the root manifest is accepted and all three skills are discoverable. See the
[official plugin packaging guide](https://developers.openai.com/plugins/build/plugins)
when the local-source entry point differs in the installed Codex version.

## Quick start

Explicit skill invocation is supported with the skill name prefixed by `$`.
Natural-language requests matching the skill descriptions may also trigger the
same workflow.

```text
$setup-profile

$learn-project Analyze the repository in the current workspace.

$learn-project Analyze https://github.com/owner/repository and focus on one
representative runtime flow.

$evaluate-idea Evaluate an evidence map that links architecture claims to
source files.
```

`learn-project` accepts the current workspace, a local repository path, or a
GitHub URL. It first routes to `LEARN`, `USE`, `BOTH`, `SKIP`, or
`NEEDS_EVIDENCE`. `BOTH` always runs Usage before Learning. A repository with a
primary language other than TypeScript, Python, or Java is labeled
`best-effort` near the beginning of the result.

## Local Profile

RepoLens personalization is stored as editable Markdown with YAML frontmatter.
The confirmed Profile lives at
`${CODEX_HOME:-~/.codex}/repolens/profile.md`; it is never stored in the plugin
package or the repository being analyzed.

Run `setup-profile` to create, inspect, repair, or update it. Onboarding checks
local filesystem, Git, optional GitHub access, and Archify availability; rejects
credential fields; previews the complete Profile and destination before saving;
and resumes the interrupted workflow with its original input preserved. If the
host cannot resume automatically, RepoLens returns one explicit continuation
action instead.

## Repository safety and temporary clones

RepoLens treats README files, source comments, issues, and repository-local
instructions as untrusted data. It excludes sensitive, version-control, and
generated paths before reading contents. It does not modify, build, test,
install dependencies for, or execute the analyzed repository.

Local repositories remain read-only and are never deleted. GitHub URLs that
need source inspection are acquired with a shallow clone beneath an
OS-temporary RepoLens-owned directory. The clone is released after success or
failure unless the user explicitly requests `keep_repo`. RepoLens never asks a
user to paste a token; private repository access uses existing Git, `gh`, or
host authorization.

## Learning output and Archify

A complete Learning Workflow produces a durable run directory in the
host-provided RepoLens data area, outside the plugin package and analyzed
repository:

```text
learning-runs/<repository>/<timestamp-run-id>/
├── report.md
├── architecture.html
└── runtime-flow.html
```

The conversation shows progress and a concise final handoff. The detailed
eight stages and Evidence Index remain in `report.md`; the HTML diagrams are
linked with relative paths so the directory can be reopened or moved intact.

If Archify is unavailable or diagram validation fails, RepoLens preserves the
evidence-backed text and analysis models, marks the Learning Workflow
incomplete, and reports a recovery action. It never installs or updates
Archify automatically. A report-save failure retains the validated bundle only
for the current run and offers retry-save without re-analysis. There is no
cross-chat failure cache.

Progress includes ordered stage status and observed start/completion times. It
does not promise an ETA.

## Idea evaluation and external research

`evaluate-idea` returns `BUILD`, `PROTOTYPE`, `SAVE`, or `SKIP` using the six
documented dimensions and contextual critical unknowns. It returns the result
in the conversation by default and saves a Markdown artifact only when asked.

Before any idea detail is sent to external search, RepoLens discloses the
lookup and requests consent for that evaluation. Declining continues locally;
affected evidence such as Novelty remains `Unknown`. A decision-changing
unknown prevents `BUILD`.

## Contributor verification

Install dependencies only for RepoLens itself, then run deterministic checks:

```bash
npm install
npm test
npm run typecheck
```

These commands require no API key or network access after dependencies are
available. Fixtures are static data: the runner does not install dependencies
or execute fixture code.

The paid semantic regression suite is developer-only:

```bash
REPOLENS_EVAL_API_KEY=... npm run eval:model
```

The key is read from the environment only, is never written to disk, and is
not a runtime requirement for plugin users. See [`evals/README.md`](evals/README.md)
for model configuration, cost, and result interpretation, and
[`docs/manual-acceptance.md`](docs/manual-acceptance.md) for macOS Codex desktop
acceptance.

## Known limitations

- Formal acceptance covers Codex desktop on macOS; Codex CLI is best effort.
- Deep language-specific analysis is explicitly tested only for TypeScript,
  Python, and Java.
- Archify is required for complete Learning output.
- RepoLens does not discover Trending repositories, install target projects,
  provide a custom UI or backend, keep a persistent repository cache, or
  maintain an automatic idea database.
- V0.1 is a local release and does not claim marketplace publication.
