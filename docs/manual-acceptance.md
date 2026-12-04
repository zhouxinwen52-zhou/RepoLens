# RepoLens V0.1 manual acceptance

**Environment:** Codex desktop on macOS
**Release type:** local plugin source
**Status:** Step 7 manual acceptance complete — pending human approval
**Date:** 2026-12-01; updated 2026-12-03
**Tester:** Codex-assisted; paid model run executed by the maintainer
**Codex version:** Not observable from the available automation surface
**RepoLens commit:** `f634c686020cb54ef51b7f104726100c07e1429c` plus the uncommitted Day 10 working tree
**Archify version/health-check result:** Installed skill; `doctor` passed every check on Node.js v24.16.0

Evidence note: host evidence below was recovered read-only from the Codex chat
`测试` (`01a22f9b-a256-7cf0-84b2-673215f59b94`) in this project. That chat used
the installed cache path
`/Users/zhou/.codex/plugins/cache/personal-local/repolens/0.1.0/` and recorded
the workflow results quoted or summarized below. The current chat could not
self-automate the Codex desktop UI, so scenarios absent from that evidence
remain unverified rather than being inferred from deterministic tests.

Additional host evidence was collected on 2026-12-03 from the Codex chat
`RepoLens 完整 Learning 验收`
(`01a23b05-a453-7cb2-ae29-0233a87bbcfe`) and the ChatGPT chat
`Analyze repository incomplete`
(`6b0e8e0b-5098-83e8-8b99-db37dd0a82fe`).

The remaining Step 7 scenarios were exercised on 2026-12-03 in these Codex
chats: `RepoLens URL 与路由验收`
(`01a23b0c-b445-7e43-9a9c-179f7ca6298a`),
`RepoLens 产物恢复验收` (`01a23b0c-c920-7ad2-b994-d7a4bd5b2ade`),
`RepoLens Idea Evaluation 验收`
(`01a23b0c-dcf4-7c12-bd5d-ab29cb878180`),
`RepoLens 跨对话恢复验收`
(`01a23b0f-94a3-79a1-86af-9f36353bda4a`),
`RepoLens 阶段计时验收`
(`01a23b10-3de2-7b13-bd5a-8d0af17325f2`), and
`RepoLens Profile 中断恢复验收`
(`01a23b15-4838-7e92-a287-7c126317f7cf`).

Record observed evidence for every item. Do not mark a criterion passed from an
assumption or from unit tests alone. Mark failures explicitly and link or quote
only sanitized evidence.

## Installation and onboarding

- [x] Install RepoLens from the local repository root containing `plugin.json`.
  - Evidence: The `测试` chat created the personal-local marketplace entry, then recorded `repolens@personal-local` as `installed: true` and `enabled: true`, sourced from `/Users/zhou/github/RepoLens` at version `0.1.0`.
- [x] Confirm exactly `setup-profile`, `learn-project`, and `evaluate-idea` are
  discoverable.
  - Evidence: The installed cache contained exactly the three documented skills: `setup-profile`, `learn-project`, and `evaluate-idea`; each was subsequently invoked from its installed skill path.
- [x] Invoke `$setup-profile`, review the complete draft and destination, then
  confirm the save.
  - Evidence: The `测试` chat collected the Profile fields, requested a single exact weekly-hours value after receiving a range, displayed the complete draft and `/Users/zhou/.codex/repolens/profile.md`, waited for `确认保存`, then validated and saved the confirmed draft.
- [x] Interrupt a repository request for missing Profile setup and observe
  automatic resume or one context-preserving manual continuation action.
  - Evidence: PASS in `RepoLens Profile 中断恢复验收`. The original `rag-app` path, intent, and read-only boundary were preserved while Profile setup collected fields, displayed the complete draft and destination, and waited for explicit confirmation. After save, the original analysis resumed automatically without asking for the repository input again. The pre-test Profile was backed up and restored; the generated acceptance Profile was moved to `/private/tmp/repolens-profile-generated-during-acceptance-20261203.md`.
- [x] Confirm ordinary onboarding and workflows never request an OpenAI API key.
  - Evidence: The observed `setup-profile`, two `learn-project`, and `evaluate-idea` host workflows completed without requesting an OpenAI API key.

## Repository inputs, routes, and progress

- [x] Analyze a local fixture without modifying or deleting it.
  - Fixture and commit: `/Users/zhou/github/RepoLens/evals/fixtures/rag-app`, using parent repository commit `f634c68`.
  - Evidence: The workflow returned `SKIP` with high confidence after inspecting five Python files, disclosed that it did not execute or modify the fixture, and identified `old_keyword_search.py` as outside the primary runtime path.
- [x] Analyze a public GitHub URL; confirm shallow temporary acquisition and
  cleanup after the run.
  - URL and analyzed commit: `https://github.com/golang/example` at `7f05d217867b2af52b0a28c6d1c91df97e1b5b39`.
  - Evidence: PASS in `RepoLens URL 与路由验收`. Git reported a shallow repository with one commit; the temporary clone existed during analysis. `release` returned `removed`, the clone disappeared, and the remaining empty run directory was explicitly removed and verified absent.
- [x] Exercise and record `LEARN`, `USE`, `BOTH`, and `SKIP`; confirm Usage runs
  first for `BOTH`.
  - Evidence: PASS. `LEARN` was observed for OpenCode and the Java/Python fixtures; `SKIP` for the RAG fixture and `golang/example`; `USE` for local RepoLens with `SAVE FOR LATER`; and `BOTH` for MiniSandbox. The `BOTH` run explicitly performed Usage before Learning and reused the same hook, MCP, and storage evidence. The complete eight-stage Learning path was independently covered by the fixture runs.
- [x] Confirm a non-TypeScript/Python/Java primary language is disclosed as
  `best-effort` near the beginning.
  - Evidence: PASS. The public `golang/example` result disclosed `best-effort` near the start because Go is outside the TypeScript/Python/Java tested set.
- [x] Confirm ordered stage progress includes observed start/completion times
  and does not promise an ETA.
  - Stage durations: Router 11.126 s; Stage 1 40.522 s; Stage 2 4.086 s; Stage 3 35.166 s; Stage 4 7.044 s; Stage 5 7.692 s; Stage 6 7.965 s; Stage 7 9.036 s; Stage 8 6.452 s.
  - Evidence: PASS in `RepoLens 阶段计时验收`. Every Router/Stage 1–8 start and completion timestamp was read from the system clock at its boundary, logged in order, and used to calculate duration; no ETA was promised. Diagram delivery was incomplete in that run and was correctly reported rather than weakening the timing evidence.

## Learning artifacts and degraded recovery

- [x] With Archify healthy, complete all eight Learning stages and validate both
  diagrams.
  - Evidence: On 2026-12-03 the `simple-web-service` Codex run completed all eight stages. Both architecture and runtime-flow diagrams passed Archify showcase validation `9/9` with 0 errors and 0 warnings after one evidence-based runtime-flow correction. Automated browser `visual-check` remained degraded because Chrome exited with `SIGABRT`.
- [x] Confirm the conversation contains progress plus a concise handoff, not the
  complete eight-stage body or Evidence Index.
  - Evidence: PASS in `RepoLens 完整 Learning 验收`. The conversation contained ordered progress; its final handoff contained route/status, four separate repository-specific findings, explicit degraded items, three artifact links, and one smallest next action. It did not reproduce the full eight-stage report or Evidence Index.
- [x] Reopen the saved `report.md`, `architecture.html`, and
  `runtime-flow.html`; confirm relative links resolve.
  - Artifact paths: `/private/tmp/repolens-acceptance-20261203/report.md`, `/private/tmp/repolens-acceptance-20261203/architecture.html`, and `/private/tmp/repolens-acceptance-20261203/runtime-flow.html`; the earlier OpenCode bundle remains at `/Users/zhou/.codex/repolens/runs/opencode-ed74ec82/`.
  - Evidence: PASS in `RepoLens 产物恢复验收`. All three files were reopened; both report-relative links resolved to sibling HTML files, and both HTML files passed deterministic Archify delivery checks. The existing Chrome `SIGABRT` visual-check limitation was kept separate from relative-link validity.
- [x] With Archify unavailable, preserve text/models, mark Learning incomplete,
  and show verified recovery guidance without automatic installation.
  - Evidence: PASS in `Analyze repository incomplete`. The run preserved four source-level findings and the analyzed revision, returned `LEARN — incomplete`, produced no fake diagram links, disclosed that Archify was unavailable, and gave one installation/rerun recovery action without attempting automatic installation.
- [x] Simulate the first report save failing, then retry during the same run at
  a writable destination without re-analysis or dumping the report into chat.
  - Evidence: PASS in `RepoLens 产物恢复验收`. One fixture analysis produced a validated bundle; the first save to `/System/Volumes/Data/.repolens-acceptance-denied/run-001` failed with `EPERM`, then the same bundle was saved to `/private/tmp/repolens-save-retry-20261203` without re-analysis or full-report conversation output.
- [x] Start a new chat and confirm the failed bundle is not offered as a
  cross-run cache.
  - Evidence: PASS in `RepoLens 跨对话恢复验收`. The new chat explicitly reported that it did not possess the other chat's `LearningArtifactBundle`, attempted no fake retry, changed no files, and required new analysis when original current-run state is unavailable.

## Idea evaluation and consent

- [x] Evaluate an independent idea and a Learning Report handoff.
  - Evidence: PASS in `RepoLens Idea Evaluation 验收`. Independent cases and a Learning Report idea were schema-valid. The handoff preserved title, description, inspiration, and evidence IDs `E1,E3,E4,E5`, and retained `origin: Learning Report`.
- [x] Decline external research; confirm no lookup occurs and affected evidence
  remains `Unknown`.
  - Evidence: PASS. The comparison idea recorded `consent=declined`, `externalLookupPerformed=false`, performed no external search, and kept market coverage and Novelty `Unknown`.
- [x] Confirm a decision-changing critical unknown prevents `BUILD`.
  - Evidence: PASS. The hosted private-repository analyzer kept access permission as a decision-changing critical unknown, returned `PROTOTYPE`, and an attempted `BUILD` validation was rejected by `IdeaEvaluationSchema`.
- [x] Exercise `BUILD`, `PROTOTYPE`, `SAVE`, and `SKIP` with smallest useful
  scope and next action.
  - Evidence: PASS. Host cases produced `BUILD` for the local report-link checker, `PROTOTYPE` for the runtime-flow gap explorer and Learning Report idea, `SAVE` for the team dashboard and declined-research comparison, and `SKIP` for the duplicate generic summary. Every case included the six dimensions, largest unknown, smallest useful scope, and next action and passed `IdeaEvaluationSchema`.

## Developer and scope checks

- [x] Run `npm test` without an API key or network access.
  - Result: PASS on 2026-12-01 — 9 files, 225 tests, 0 failures; no model command or fixture dependency installation ran.
- [x] Run `npm run typecheck`.
  - Result: PASS on 2026-12-01 — `tsc --noEmit` exited 0.
- [x] Run the paid five-fixture suite with a developer-owned
  `REPOLENS_EVAL_API_KEY`; record model, date, and sanitized results.
  - Result: PASS on 2026-12-01 with `MiniMax-M3.1-Flash` — simple-web-service 4 warnings, rag-app 5, mcp-server 5, agent-project 6, unfamiliar-system 5. All warnings were soft expectations; no hard violation remained.
- [x] Confirm the plugin contains no custom MCP server, hooks, custom UI,
  Trending discovery, telemetry, RepoLens-operated service, credential
  storage, automatic target-repository execution, persistent repository cache,
  or automatic idea database.
  - Evidence: PASS on 2026-12-03. `plugin.json` exposes only the portable manifest metadata, `com.openai.onboardingSkill`, and display interface; it has no `mcpServers`, `apps`, `hooks`, endpoint, telemetry, or analytics keys. The package has no root/custom MCP, hook, app, frontend, or service entry point and depends at runtime only on `tsx`, `yaml`, and `zod`. The `evals/fixtures/mcp-server` files are immutable model-evaluation input and are not registered or imported by the plugin runtime.
  - Execution/storage boundary: `src/repository.ts` invokes only `git clone --depth 1` and `git rev-parse` for acquisition/identity, never target-repository commands. Local inputs are never removed; owned temporary clones are removed unless the user explicitly chooses `keep_repo`. No persistent repository cache exists. `src/profile.ts` rejects credential-like fields, and URL normalization rejects embedded credentials. `src/artifacts.ts` writes only user-local or explicitly selected report/evaluation artifacts through atomic temporary siblings. `evaluate-idea` returns conversation output by default and forbids an automatic index, database, telemetry event, or cross-run collection.
  - Verification: `tests/plugin-structure.test.ts` asserts absence of excluded runtime paths and manifest keys; artifact tests assert optional idea saving creates only one Markdown artifact and no index/database/collection operation.

## Final result

- Overall: Day 10 Steps 7 and 8 acceptance evidence PASS; Step 8 is pending the required human review gate. Automated and paid model gates also pass. V0.1 remains incomplete until Step 8 is approved and Step 9 commit is separately completed.
- Failed or incomplete Step 7/8 criteria: None.
- Known limitations: Automated browser `visual-check` remains unavailable because Chrome exits with `SIGABRT`; the workflow correctly preserves deterministic artifacts and discloses this degraded browser-review state. The public-URL helper removes the owned clone but leaves an empty per-run parent directory, which the acceptance run removed explicitly.
- Follow-up actions: obtain human approval for Step 8, then perform the separately gated Step 9 commit. Browser visual review can be retried after resolving the local Chrome inspection failure.
