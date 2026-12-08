# Plan: getting more out of the ECC agents, commands and skills

What we have now: 24 agents, 16 commands and 31 skills from ECC in `.claude/` (list and changes in
[`.claude/ECC-SOURCE.md`](../.claude/ECC-SOURCE.md)). They help when you work on MyOffice in Claude Code.
This plan is about making them fit better and putting the best parts into the office itself.

Ordered by value for effort.

## 1. Use them day to day (now, no code)

| When you... | Use |
|---|---|
| change Rust code in `src/` | `/rust-review`, then `/rust-test` for new tests; `/rust-build` when `cargo build` / clippy fails |
| change the dashboard in `web/` | `/react-review`, `/react-test`; `/react-build` when `npm run build` / typecheck fails |
| are about to open a PR | `/review-pr` (several reviewers at once), then `/pr` |
| start a bigger feature | `/feature-dev` (explore → design → build → review) |
| pause and come back later | `/save-session`, then `/resume-session` |
| tidy up | `/refactor-clean`, `/update-docs`, `/test-coverage` |

Agents such as `silent-failure-hunter`, `security-reviewer` and `type-design-analyzer` can also be asked for by name.

## 2. Make them fit this project (small, 1–2 hours)

1. **Stop agents from grabbing unrelated work.** Several agent descriptions say "MUST BE USED" or "use PROACTIVELY"
   (code-reviewer, rust-reviewer, react-reviewer, typescript-reviewer, security-reviewer, planner, architect,
   tdd-guide, refactor-cleaner, doc-updater, e2e-runner, performance-optimizer, build-error-resolver,
   react-build-resolver). Soften them to "Use when ..." so Claude only picks them for matching work.
2. **Match the real stack.** The React agents and skills talk about Next.js, server components and RSC. MyOffice is
   a Vite single-page app talking to an axum server over `/api` and SSE. Add a short "This project" section to
   `react-reviewer`, `react-patterns` and `vite-patterns`: no RSC, SSE live updates, Tailwind, `npm run typecheck`.
3. **Match the CI.** CI runs on `windows-latest`: `npm ci && npm run typecheck && npm run build`, then
   `cargo check`, `cargo clippy -- -D warnings`, `cargo test`. Make `/rust-build`, `/rust-review` and
   `verification-loop` use exactly these, so "passes locally" means "passes CI". `cargo fmt --check` is in the
   ECC Rust review but not in CI: either add it to CI or drop it from the review.
4. **Add a project `CLAUDE.md`** (there is none yet) that says which command to use for what (table above),
   where tests live (`target/test-tmp` for scratch files), and that Windows paths and PowerShell matter.
5. **Agent guard rule.** Each agent starts with a "Prompt Defense Baseline". Its "do not output executable code
   ... unless required by the task" line is fine for fixers, because writing code is the task. Keep it, but
   watch for agents refusing to write fixes; if that happens, remove that one line from the fixer agents.

## 3. Put the best checklists into the office pipeline (highest value, a few days)

The office's own agents run with their prompts in `src/prompts.rs`, and they do **not** load `.claude/`
(they run with `--setting-sources=`). So the ECC knowledge only helps the office if we copy the useful parts into
those prompts, for the repositories the office works on.

| Office agent | Take from | What to add |
|---|---|---|
| GUARD | `agent-security-hardening` | the prompt-injection patterns list (hidden text, encoded instructions, fake authority, tool-call bait) |
| REVIEWER, BUILD_REVIEW | `code-reviewer`, `silent-failure-hunter`, `security-reviewer` | severity levels (critical / high / medium), "swallowed errors", "fallbacks that hide failures", injection and secrets checks |
| REVIEWER (per language) | `rust-reviewer`, `typescript-reviewer`, `react-reviewer` | a short language checklist, chosen from the repo's files (Cargo.toml → Rust, package.json → TS/React) |
| REPRO | `tdd-workflow`, `rust-testing`, `react-testing` | how to write one small failing test for each test runner |
| FIXER, FOLLOWUP | `build-error-resolver`, `rust-build-resolver` | "smallest change that makes it build", no unrelated refactors |
| HUNTER | `security-review` (built-in), `silent-failure-hunter` | which bug classes to look for first |
| ASK_INVESTIGATE | `search-first`, `architecture-decision-records` | look for existing code first; give options with trade-offs |

How to do it safely:
1. Keep each addition short (10–20 lines). Long prompts cost tokens on every job and small local models
   follow them worse.
2. Store the language checklists as separate constants in `src/prompts.rs` and add only the one that matches the repo.
3. Before and after each change, run the same few known issues through the pipeline and compare: does REPRO still
   write a failing test, does REVIEWER catch a planted bug? `eval-harness` and `ai-regression-testing` describe how.
   Start with 5 saved issues as a small test set.

## 4. Office features suggested by ECC (later, pick what you want)

- **Token and cost report per job.** `cost-aware-llm-pipeline` and `prompt-caching-strategy`: use the cheap model
  for SCOUT/GUARD/VET (already done), and keep the long, unchanging part of each prompt first so providers can cache it.
- **Issue triage report.** `issue-review` does what SCOUT + VET do, with duplicate search and a suggested reply.
  It could become a "Triage" button that writes a comment draft for you to approve.
- **Commit message check.** `commit-reviewer` can check FIXER's commit messages and PR text before SUBMIT.
- **MCP server.** `mcp-server-patterns` is useful when extending `src/mcp.rs`.
- **Accessibility of the dashboard.** Run `frontend-a11y` / `accessibility` once over `web/` and fix the findings.

## 5. Keep it up to date (small script, once)

1. Add `scripts/sync-ecc.ps1` that clones ECC, diffs the copied files against the commit in
   `.claude/ECC-SOURCE.md`, and lists what changed upstream. It does not overwrite anything by itself;
   you choose what to take, then re-apply the local changes listed in ECC-SOURCE.md.
2. Re-check every few months. Update the commit in ECC-SOURCE.md when you take changes.
3. Remove what you don't use. After a month, delete agents, commands and skills nobody called
   (fewer files means Claude picks the right one more often).

## Things to watch

- Upstream ECC files are third-party content. Read changes before taking them, like any dependency update.
- `skills/` and `commands/` share one slash-command namespace with built-in and plugin skills. Before adding a new
  one, check its name is not already taken (we skipped `plan`, `code-review` and `security-review` for that reason).
