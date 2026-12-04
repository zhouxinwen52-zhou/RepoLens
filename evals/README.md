# RepoLens model regression suite

The model regression suite is a developer-only release check. It sends five
RepoLens-owned, immutable fixture repositories to one configured low-cost
model and validates structured output against semantic properties. It does not
use a second model grader and does not compare exact prose.

## Coverage

The fixtures represent:

- a conventional Java web service;
- a Python RAG application;
- a TypeScript MCP server;
- a Python agent project;
- an unfamiliar mixed architecture with Java as its declared primary language.

Expected manifests pin entry points, allowed runtime edges, high-value files,
forbidden claims and patterns, and Profile-sensitive teaching properties.
Idea cases cover `BUILD`, `PROTOTYPE`, `SAVE`, and `SKIP`.

## Deterministic checks

```bash
npm test -- tests/eval-harness.test.ts tests/model-eval-runner.test.ts
npm run typecheck
```

These checks require no API key and make no model request. Fixture repositories
are read as data; their code and dependencies are never executed or installed.

## Paid model run

Set the developer-owned key only in the process environment:

```bash
REPOLENS_EVAL_API_KEY=... npm run eval:model
```

The runner uses the model and base URL configured in `evals/config.ts`. Review
that configuration and provider pricing before running because this command
incurs API usage. Do not place the key in a Profile, `.env` file, manifest,
fixture, expected output, command transcript, or committed artifact.

A release run passes only when all five fixtures produce schema-valid output
and satisfy their hard semantic invariants. Soft expectations help diagnose
quality changes but are not exact-prose snapshots. Preserve the observed
command, configured model, date, per-fixture result, and sanitized failure
details in the manual acceptance record.

## Failure interpretation

- Schema or JSON failure: the model response did not honor the stable output
  boundary.
- Missing hard invariant: the analysis lost a required repository fact.
- Forbidden claim or pattern: the output asserted unsupported behavior.
- Provider/authentication failure: fix developer configuration; do not weaken
  fixture expectations.
- Cost or rate-limit interruption: record the run as incomplete and rerun only
  with explicit developer intent.

Normal RepoLens users never run this command and never provide an API key.
