# What changed: tidy of 2027-01-02

Claude wrote this note when David asked for both repos to be tidied and the versions renumbered from v0.1.0.

## New version numbers

| Old | New | What it is |
|---|---|---|
| v1.1 to v1.7 | v0.1.1 to v0.1.7 | Feature-based routers (hand-made and NVIDIA features) |
| v2.1 (PyPI 2.1.0, mod 2.1.1) | **v0.2.1** | DeBERTa-v3-small encoder, the router toben runs today |
| 2.2.0 (progress bar, merged, not released) | **v0.2.2** | Next release |

Where the new numbers are used:

- `history/v0.1.1/` to `history/v0.2.1/` (the folders were `history/v1.1/` to `history/v2.1/`). Each `VERSION.md` title says its old name. The code inside each folder is unchanged, as it was at the time.
- `history/README.md`, `history/DATA.md`, `README.md` and the site (`site/build.py`, live once merged to `main`).
- Package and mod version: `0.2.2` in `pyproject.toml`, `src/toben/__init__.py` and `mod/.claude-plugin/plugin.json`.
- GitHub tags and releases: **not renamed yet**. Claude's session isn't allowed to create or delete releases. After this branch is merged to `main` (the release notes link to `history/v0.1.x`), David runs `python3 docs/Claude/rename-toben-releases.py --apply` from toben-dev: it makes `v0.1.1` to `v0.2.1` at the same commits, with the same notes and model files, makes v0.2.1 Latest, then deletes the old `v1.1` to `v2.1`. Run it without `--apply` first to see the plan.

Where the old numbers stay:

- **Hugging Face**: the folders and tags in `Davi876598/token-manager-router-model` still say v1.1 to v2.1, and the "On Hugging Face" links in each `VERSION.md` point at them. toben downloads its model by a pinned commit (`weights.py`), not by folder, so nothing breaks.
- **PyPI**: `toben 2.1.0` is v0.2.1 and can't be renamed.

## Before releasing v0.2.2 to PyPI

pip installs the highest version, and 0.2.2 is lower than 2.1.0. After publishing 0.2.2, **yank 2.1.0** on pypi.org (project → Manage → Releases → 2.1.0 → Options → Yank). A yanked release stays downloadable for anyone who pins `toben==2.1.0`, but `pip install toben` will pick 0.2.2. Without the yank, new users keep getting 2.1.0.

The mod's number also went down (2.1.1 → 0.2.2). Check that Claude Code offers the update to people on 2.1.1; if it doesn't, they'll need to reinstall the plugin.

## Other tidying

- `CLAUDE.md` was an exact copy of `AGENTS.md`, titled "# AGENTS.md". It now just imports it (`@AGENTS.md`), so there is one copy.
- `AGENTS.md` gave Windows-only paths (`.venv/Scripts/python.exe`); it now gives Linux paths first, and notes the version scheme and that code flows one way from toben-dev.
- `HANDOFF.md`: the 2.2.0 entry said "merge to main", but that happened on 2026-12-29. It now says what is left: the release and the PyPI yank.
- `publish.yml` skips the history tags (`v0.1.*`, `v0.2.1`, and the old `v1.*`, `v2.1`). Before, it only skipped `v1.*`.
