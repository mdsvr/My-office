# Where these agents, commands and skills come from

Picked from **ECC** (https://github.com/affaan-m/ECC) to fit this project's stack:
Rust (axum, tokio, SQLite), React + Vite + TypeScript, the `gh` CLI, Docker sandboxes and LLM agents.

- ECC commit: `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` (2026-11-19)
- Copied on: 2026-12-08
- License: MIT, Copyright (c) 2026 Affaan Mustafa. The license lets us copy and change these files as long as
  this notice is kept.

These files only apply to interactive Claude Code sessions opened in this repository. The office's own pipeline
runs `claude -p --setting-sources=` (see `src/claude.rs`), so its agents do not load them.

## What was copied

**Agents (24)** in `.claude/agents/`:
architect, build-error-resolver, code-architect, code-explorer, code-reviewer, code-simplifier, comment-analyzer,
commit-reviewer, doc-updater, docs-lookup, e2e-runner, performance-optimizer, planner, pr-test-analyzer,
react-build-resolver, react-reviewer, refactor-cleaner, rust-build-resolver, rust-reviewer, security-reviewer,
silent-failure-hunter, tdd-guide, type-design-analyzer, typescript-reviewer

**Commands (16)** in `.claude/commands/`:
/build-fix, /checkpoint, /feature-dev, /pr, /react-build, /react-review, /react-test, /refactor-clean,
/resume-session, /review-pr, /rust-build, /rust-review, /rust-test, /save-session, /test-coverage, /update-docs

**Skills (31)** in `.claude/skills/`:
accessibility, agent-security-hardening, agentic-engineering, ai-regression-testing, api-design,
architecture-decision-records, backend-patterns, codebase-onboarding, coding-standards, cost-aware-llm-pipeline,
docker-patterns, e2e-testing, error-handling, eval-harness, frontend-a11y, frontend-patterns, git-workflow,
github-ops, issue-review, mcp-server-patterns, prompt-caching-strategy, react-patterns, react-performance,
react-testing, rust-patterns, rust-testing, search-first, tdd-workflow, typescript-patterns, verification-loop,
vite-patterns

## What was changed from ECC

- `skills/github-ops`: removed `references/ecc-release-checklist.md` and the paragraph pointing to it (ECC's own release process).
- `skills/docker-patterns`: removed the "ECC Plugin Setup Harness" and "Named Session" sections and the `ECC_*` variables.
- `skills/tdd-workflow`: replaced the call to ECC's `scripts/setup-package-manager.js` with plain lockfile detection (and `cargo test` for Rust).
- `skills/agent-security-hardening`: points to the built-in `/security-review` instead of ECC's `security-scan`.
- `agents/doc-updater`: no longer mentions the `/update-codemaps` command (not copied) or ECC's codemap script.
- `agents/e2e-runner`: removed the "Alternative: e2e" section (it installs an unvetted `e2e` npm package). Playwright stays.
- `skills/eval-harness`: removed "Local Framework Utilities" (needs ECC's `scripts/eval-harness.js`).
- `commands/save-session`: filename rules stated inline instead of pointing to ECC's `session-manager.js`.
- `commands/review-pr`: no longer mentions `/orch-review` (not copied).

### Fitted to this project (plan section 2)

- 14 agent descriptions rewritten from "MUST BE USED" / "use PROACTIVELY" to "Use when ..." (architect,
  build-error-resolver, code-reviewer, doc-updater, e2e-runner, performance-optimizer, planner, react-build-resolver,
  react-reviewer, refactor-cleaner, rust-reviewer, security-reviewer, tdd-guide, typescript-reviewer).
- A "This project (MyOffice)" note added right after the frontmatter of the Rust agents/commands, the React
  agents/commands, `react-patterns`, `vite-patterns` and `verification-loop`.
- `cargo fmt --check` removed from the hard gate in rust-reviewer, /rust-review and /rust-build (advisory here).

When syncing from ECC, re-apply these after taking upstream changes.

## Left out on purpose

- `security-scan` (command and skill): needs the `ecc-agentshield` npm package.
- `quality-gate`: needs ECC's hook scripts.
- `plan`, `security-review`, `code-review`: names already used by Claude Code's built-in commands/skills.
- `database-reviewer`: PostgreSQL-specific; this project uses SQLite.
- Language/framework packs for stacks not used here (Go, Python, Java, Kotlin, Swift, C++, Flutter, Django, ...),
  plus ECC's own harness features (hooks, instincts, loops, orchestration workflows).

Some copied files still mention ECC items that are not here (for example `angular-developer`, `nextjs-turbopack`,
`project-flow-ops`, `/plan-prd`). Those are "see also" links only; nothing depends on them.
