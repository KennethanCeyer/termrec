# Upgrading & Automatic Update Checks (`termrec`)

`termrec` includes a built-in `upgrade` command and a non-intrusive, cached background update check so you can stay on the latest release without re-running curl scripts by hand.

<p align="center">
  <img src="./assets/upgrade-demo.svg" width="820" alt="termrec auto-update notice and upgrade demo" />
</p>

## Quick Commands

```bash
# Check if a newer release is available (no files modified)
termrec upgrade --check

# Preview planned download URL and destination path
termrec upgrade --dry-run

# Upgrade in place (downloads prebuilt archive + verifies SHA256SUMS.txt)
termrec upgrade

# Install or switch to a specific release version
termrec upgrade --version 0.2.0

# Force reinstall or build directly from source via standalone `up v0.5.14` (`up build`)
termrec upgrade --force
termrec upgrade --from-source

# Machine-readable JSON output for scripts
termrec upgrade --check --json
```

## How Automatic Update Checks Work

When you run interactive commands (such as `termrec themes`, `termrec detect`, `termrec inspect`, or `termrec render`), `termrec` reads a tiny local cache file (`~/.config/termrec/update-check.json`, 24-hour TTL):

- **Zero startup delay**: fresh cache hits perform zero network calls; expired caches refresh asynchronously in the background.
- **CLI tag filtering**: release checks filter strictly for `v<major>.<minor>.<patch>` tags so npm player releases (`player-v*`) are never confused with CLI binary releases.
- **Never breaks pipes, recordings, or CI**: update notices are always printed to `stderr` and are automatically skipped during:
  - `termrec record` / `termrec rec` (never pollutes captured terminal recordings)
  - `termrec version`, `termrec help`, `termrec upgrade`, or any `--json` command
  - non-TTY / piped output
  - CI environments (`CI=true`, `GITHUB_ACTIONS=true`)

## Environment Variables

| Variable | Description |
| --- | --- |
| `TERMREC_NO_UPDATE_CHECK=1` | Disable automatic update notifications for `termrec`. |
| `UP_NO_UPDATE_CHECK=1` | Disable automatic update notifications across all UP CLI tools (`termrec`, `upcom`, `upped`). |
| `TERMREC_UPDATE_CHECK_TTL_SECS` | Override cache TTL in seconds (default: `86400` = 24 hours). |
| `TERMREC_INSTALL_DIR` | Override target binary install directory (default: `~/.local/bin`). |
| `TERMREC_VERSION` | Pin a version when running `install.sh` (e.g. `TERMREC_VERSION=0.2.0 sh install.sh`). |

## Installer Script (`install.sh`)

`install.sh` downloads a SHA256-verified prebuilt binary from GitHub Releases first and automatically falls back to building from source (`--from-source`) with standalone `up v0.5.14` (`up build`, pinned in `upkg.toml`) if no prebuilt archive exists for your platform:

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh
# Or build from source explicitly:
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/termrec/main/install.sh | sh -s -- --from-source
```
