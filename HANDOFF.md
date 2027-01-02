**Status: toben v0.2.1 released (PyPI 2.1.0); v0.2.2 not released** (updated 2027-01-02)

Versions were renumbered on 2027-01-02 (v1.x → v0.1.x, v2.x → v0.2.x): see `CHANGES.md`.

## Goal
toben: a Claude Code card that routes each prompt to the cheapest model that can do it, with a
local router. Published on PyPI, Hugging Face and GitHub, with the full history of the router
(v0.1.1 to v0.2.1) in `history/`.

## Done
- `src/toben/`: router (`router.py`, `model.py`), model download pinned to one Hugging Face
  commit with SHA-256 checks (`weights.py`), tier config (`config.py`, `~/.toben/toben.toml`),
  stdio server for the card (`serve.py`), CLI `toben route | download | where | serve-stdio`.
  `tier_lr.json` (the ordinal LR's 14 numbers) ships in the package.
- `mod/`: the card (`hooks/register.tsx`): **Route** (routes the draft, pins the model for the
  next prompt), **Auto** (routes every prompt on send), **Details** (tier chances + 11 scores in
  an aligned grid). `turn.step` sets the model on each main-loop request of the turn.
- `history/`: v0.1.1 to v0.2.1 snapshots from the capstone repo, a `VERSION.md` each, the road
  (`history/README.md`), `DATA.md`, `data/labels.jsonl` (2,456 non-private rows), `docs/`.
- Releases: git tags + GitHub releases still named v1.1 to v2.1 (v2.1 = Latest). To rename them to
  v0.1.1 to v0.2.1, David runs toben-dev's `docs/Claude/rename-toben-releases.py --apply` after
  merging the renumbering to `main`; Hugging Face `Davi876598/token-manager-router-model` has folders and tags
  for every version under the OLD names (v1.1 to v2.1); PyPI `toben` 2.1.0 (= v0.2.1) via trusted publishing (`.github/workflows/publish.yml`, environment `pypi`).
- `site/`: toben.dev, a static site (Vercel project `toben`, root `site/`). `python site/build.py`
  writes `site/public/` (gitignored; Vercel runs the build). Look from the claude.ai design
  artifact "Token Manager waitlist page" (Site B); copy follows the README, not the design's
  pre-launch waitlist text (no waitlist, login or Codex/OpenCode: none of those exist).
- Tests: 18 pytest (slow ones compare with the MVP), 5 mod tests, ruff clean, CI green.

## In progress
- v0.2.2 (was 2.2.0), merged to `main` 2026-12-29, not released yet: a progress bar on the card while the router starts (first Route or
  Auto). `serve-stdio` status lines carry an optional `progress` (0 to 1): real bytes for the
  download, rough shares per step for the load. With an older toben package (2.1.0) the card shows a bar
  without a percentage, plus seconds. `import toben` no longer imports torch, so progress starts
  at once. Also fixed: after a first Route that took over 8 s, the card stayed on "routing…"
  and ignored Route; it now says "router ready, press Route".
  To ship: the GitHub release `v0.2.2`. **PyPI problem:** 0.2.2 sorts below the existing 2.1.0, so
  `pip install toben` keeps giving 2.1.0 until David yanks 2.1.0 on pypi.org (see `CHANGES.md`).
  The new v0.2.2 encoder from toben-dev (small or large, David's call) could ship in the same release.
- toben.dev is live; `site/` was merged into `main` (PR #2), and Vercel builds
  production from `main`, so site edits go live on push.

## Decisions / gotchas
- Release: bump version in `pyproject.toml`, `src/toben/__init__.py`,
  `mod/.claude-plugin/plugin.json`, then `gh release create v0.X.Y`. `v0.1.*` and `v0.2.1` (and the old
  names `v1.*`, `v2.1`) are history and never publish; the tag must equal the package version.
- New model: push it to Hugging Face, then update `REVISION` and `SHA256` in `weights.py`, and
  copy the new `tier_lr.json` (from `training/export_weights.py`) into `src/toben/`.
- The desktop app's model picker can't be extended; the card is the interface there.
- Fixed 2026-12-17: the card was missing in a new session until the first message, because
  `$.session.model()` can fail before the first turn and that skipped the whole `AbovePrompt`
  hook. `isTobenModel` now treats a failure as "not toben"; a mod test covers it. The mod alone
  went to 2.1.1 (`mod/.claude-plugin/plugin.json`) so installs are offered the fix; the Python
  package stayed 2.1.0. (Old numbers: the mod is now 0.2.2. Check that Claude Code still offers
  the update to people on 2.1.1, since the number went down.)
- Mod validator rule: `$` may only be passed to top-level functions in `register.tsx`.
- Install torch from the CPU index when developing on a machine without CUDA.
- Never publish the capstone repo's private data: `data/raw/` (David's real messages),
  `share/`, the third-party PDFs.

## Open questions
- None.
