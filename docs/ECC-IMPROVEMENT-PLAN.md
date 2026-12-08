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

## 2. Make them fit this project — done (2026-12-08)

1. **Agents no longer grab unrelated work.** The 14 agents whose descriptions said "MUST BE USED", "use PROACTIVELY"
   or "automatically activated" now say "Use when ...", scoped to this repo (`.rs` files, `web/src`, etc.).
2. **React files match the real stack.** `react-reviewer`, `react-build-resolver`, `/react-review`, `/react-build`,
   `/react-test`, `react-patterns` and `vite-patterns` start with a "This project" note: Vite SPA, no RSC/Next/SSR,
   `/api` + SSE on `/events`, Tailwind 4, no lint or frontend test runner yet.
3. **Checks match CI.** The Rust agents and commands and `verification-loop` start with the exact CI commands.
   Decision on formatting: `cargo fmt --check` fails on the current code and CI doesn't run it, so it is now
   advisory, not a gate. If you want it enforced, run `cargo fmt` once in its own commit and add the check to
   `.github/workflows/ci.yml`, then remove "advisory" from those notes.
4. **Project `CLAUDE.md` added**: layout, the CI checks, which command to use when, and repo rules
   (Windows, `target/test-tmp`, office agents don't load `.claude/`, untrusted input goes through Guard).
5. **Prompt Defense Baseline kept unchanged.** Its "no executable code unless required by the task" line allows
   fixes. If a fixer agent ever refuses to write code because of it, remove that one line from that agent.

Possible follow-ups found while doing this: add a frontend test runner (Vitest) and a lint script to `web/`, so
`/react-test` and `react-reviewer` have something to run.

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
