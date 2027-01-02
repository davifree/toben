# AGENTS.md

Read `HANDOFF.md` first and keep it updated after each meaningful step.

- Python package: `src/toben/`. Tests: `.venv/bin/python -m pytest -q`. Lint: `.venv/bin/ruff check .`
  (on Windows: `.venv/Scripts/python.exe` and `.venv/Scripts/ruff.exe`).
- Claude Code mod: `mod/` (validate with `claude plugin validate mod`).
- Model weights are never committed: they live on the Hugging Face Hub and in `~/.toben` on the user's computer.
- Code comes from the private lab (toben-dev) and flows one way: fix things there, then copy them here.
- Versions: `v0.<generation>.<step>` (v0.1.x feature routers, v0.2.x encoder routers). Before 2027-01-02
  they were v1.x and v2.x; see `CHANGES.md`. PyPI's `toben 2.1.0` is v0.2.1 and keeps its old number.
- The owner commits; don't commit or push unless asked.
