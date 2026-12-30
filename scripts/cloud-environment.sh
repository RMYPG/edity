#!/usr/bin/env bash
set -euo pipefail

# The setup script of the Claude Code cloud environment for edity,
# edity-server and edity-sandbox: its text is pasted into the environment's
# "Setup script" box, so a change here reaches no session until it is pasted
# again (docs/agents/cloud-sessions.md). It runs as root before Claude Code
# starts, and its files are kept for later sessions.

# Deny what reaches the owner's connectors (mail, calendar, documents), which
# are on by default in a cloud session:
# - mcp__* is every tool of every connector.
# - The four tools with Mcp in their name are Claude Code's own. They read
#   what a connector offers as files or events, and mcp__* leaves them.
# - RemoteTrigger creates scheduled sessions, which get the connectors by
#   default and may use another environment.
# The rules go in the user settings, because a repository's own are not read
# in a session with several repositories.
mkdir -p "$HOME/.claude"
python3 - "$HOME/.claude/settings.json" <<'PY'
import json, os, sys

path = sys.argv[1]
settings = {}
if os.path.exists(path) and os.path.getsize(path):
    with open(path) as file:
        settings = json.load(file)
deny = settings.setdefault("permissions", {}).setdefault("deny", [])
for tool in ("mcp__*", "ListMcpResourcesTool", "ReadMcpResourceTool", "ReadMcpResourceDirTool", "McpEvents", "RemoteTrigger"):
    if tool not in deny:
        deny.append(tool)
with open(path + ".new", "w") as file:
    json.dump(settings, file, indent=2)
os.replace(path + ".new", path)
PY

# Claude Code reads this file when a session starts, before any repository's
# instructions: a session on several repositories starts in the folder above
# them, where none of theirs is read yet, and a session without edity has no
# copy of the rules at all.
cat >"$HOME/.claude/CLAUDE.md" <<'MD'
This is a Claude Code cloud session of the Edity environment. Before anything else, read `docs/agents/cloud-sessions.md` in this session's clone of `RMYPG/edity`, and follow it. If the session has no clone of `RMYPG/edity`, do nothing else: tell the owner that every session of this environment attaches it.
MD

# mise, which installs every tool of the three repositories. It comes from
# npm's registry, which the environment's package managers setting allows,
# with the checksum the registry published for it. Keep the version on the one
# that wrote the repositories' mise.lock files.
mise_version=2026.10.24
mise_sha512=MgchXKACmALlYm/Sxr3aX2eVdutKs7tFzAvdgJDZGVswnHtA7uKvJFx5kdYd2R7BctQFbfeVLBUDbs6EwR4C8Q==
temporary="$(mktemp -d)"
trap 'rm -rf "$temporary"' EXIT
curl -fsSL --retry 3 -o "$temporary/mise.tgz" \
  "https://registry.npmjs.org/@jdxcode/mise-linux-x64/-/mise-linux-x64-$mise_version.tgz"
actual="$(openssl dgst -sha512 -binary "$temporary/mise.tgz" | base64 -w0)"
if [[ $actual != "$mise_sha512" ]]; then
  echo "Checksum mismatch for mise $mise_version" >&2
  exit 1
fi
tar -xzf "$temporary/mise.tgz" -C "$temporary" package/bin/mise
install -m 0755 "$temporary/package/bin/mise" /usr/local/bin/mise

# A session reaches GitHub's API only for the repositories attached to it, so
# mise cannot look a release up there. Each repository's mise.lock holds every
# tool's address and checksum, and the session installs from it alone
# (docs/agents/cloud-sessions.md). These settings keep mise from asking
# anywhere else by itself: without the last two, a `mise run` or `mise exec`
# would install a missing tool the unlocked way. They go in a file because a
# session's commands do not share exported variables.
mkdir -p "$HOME/.config/mise"
cat >"$HOME/.config/mise/config.toml" <<'TOML'
[settings]
use_versions_host = false
exec_auto_install = false
task.run_auto_install = false
TOML
