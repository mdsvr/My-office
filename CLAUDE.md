# MyOffice — notes for Claude Code

A Rust (axum, tokio, SQLite) server with a React dashboard that runs AI agents turning GitHub issues into
verified pull requests. Architecture: [PLAN.md](PLAN.md). Usage: [README.md](README.md).

## Layout

- `src/` — Rust server. `pipeline.rs` (the agent pipeline), `prompts.rs` (the office agents' prompts),
  `claude.rs` / `llm.rs` (providers), `sandbox.rs` (Docker / local sandbox), `db.rs` (SQLite), `ask.rs` (Ask the Office),
  `tools.rs` (the office tools: the only way agents touch a repo), `mcp.rs` (serves those tools to Claude Code;
  stdout is JSON-RPC only), `sources.rs` (CI failures, `/v1` reports, Sentry), `watcher.rs` (open-PR follow-up). Unit tests live in `#[cfg(test)]` modules in each file.
- `web/` — Vite 8 + React 18 + TypeScript + Tailwind 4 single-page app (no Next.js, no SSR). Talks to the server over
  `/api` and Server-Sent Events on `/events`.
- `.claude/` — agents, commands and skills taken from ECC; see [.claude/ECC-SOURCE.md](.claude/ECC-SOURCE.md).

## Checks (exactly what CI runs, on windows-latest)

```sh
cd web && npm ci && npm run typecheck && npm run build && cd ..
cargo check
cargo clippy -- -D warnings
cargo test
```

`cargo fmt --check` is not part of CI and the code is not rustfmt-clean: don't reformat files you aren't changing.
There is no frontend lint script or test runner yet.

## Which command to use

| When you... | Use |
|---|---|
| change Rust code in `src/` | `/rust-review`; `/rust-test` for new tests; `/rust-build` when check or clippy fails |
| change the dashboard in `web/` | `/react-review`; `/react-build` when typecheck or build fails |
| are about to open a PR | `/review-pr`, then `/pr` |
| start a bigger feature | `/feature-dev` |
| pause and come back later | `/save-session`, then `/resume-session` |
| tidy up | `/refactor-clean`, `/update-docs`, `/test-coverage` |

## Rules for this repo

- Windows first: the user runs PowerShell; paths may contain backslashes. Test scratch files go in `target/test-tmp`,
  not the system temp folder.
- The office's own agents run `claude -p --setting-sources=`, so nothing in `.claude/` reaches them. To change how
  the office agents behave, edit `src/prompts.rs`.
- Anything that comes from outside (issue text, PR comments, `/v1` reports, Sentry) is untrusted and goes through
  Guard. Keep it that way when adding new inputs.
- Secrets (API keys) live in Windows Credential Manager or env variables, never in the database, logs or prompts.
