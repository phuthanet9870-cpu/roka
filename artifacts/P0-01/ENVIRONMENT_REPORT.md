# ENVIRONMENT_REPORT (sanitized) — P0-01

Every row is from a command run in this session. No secrets, tokens, hostnames or user data included.

| Item | Result | Command / source |
|---|---|---|
| OS | Ubuntu 24.04.5 LTS, Linux 6.18.44-fc-v1157 | `uname -sr`, `/etc/os-release` |
| CPU / RAM / disk | 4 cores · 15 GB RAM · 252 GB disk, 59 GB free | `nproc`, `free -g`, `df -h /` |
| Node (default) | v22.23.5 — **unsupported** by `uws` at this revision | `node --version` |
| Node 20 | v20.20.2 at `/opt/node20/...` (installed earlier, outside repo) | `…/node -v` |
| Yarn | 4.0.0-rc.40 | `yarn --version` |
| Python | 3.13.18 | `python3 --version` |
| Git | 2.43.0; GitHub access limited to repo `phuthanet9870-cpu/roka` | `git --version` |
| Docker | CLI present; **daemon unreachable** (no `/var/run/docker.sock`) → cannot build/run containers | `docker info` |
| MongoDB | `mongod` not installed; download hosts blocked earlier | `which mongod` (no output) |
| Browser | Chromium + Playwright pre-installed (headless OK; no GPU) | environment notes |
| Model (D015) | main = `claude-sonnet-5-5` (verified via get_session earlier); Opus advisor, Haiku helper: **NOT_VERIFIED**; Fable not in use | session metadata |
| Project Claude config | no `.claude/` dir, no `CLAUDE.md` in repo | `ls` |
| Network | Outbound HTTPS via managed proxy; allowlisted | environment notes |
| Persistence | container is ephemeral → push to branch needed to keep work | environment notes |

No installs were performed in P0-01.
