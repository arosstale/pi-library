---
name: library
description: "Manage and distribute skills, agents, and prompts across repos, devices, and teams. A meta-skill that catalogs references to your agentics and pulls them on demand. Private-first, no marketplace needed."
---

# The Library — Pi Edition

A meta-skill for private-first distribution of agentics (skills, agents, and prompts) across your Pi agents, devices, and teams.

Inspired by [disler/the-library](https://github.com/disler/the-library). Adapted for Pi's skill/extension architecture.

## Variables

- **LIBRARY_YAML**: `~/.pi/agent/library.yaml`
- **LIBRARY_REPO_URL**: `<user's forked repo url>`
- **PI_SKILLS_DIR**: `~/.pi/agent/skills`
- **PI_EXTENSIONS_DIR**: `~/.pi/agent/extensions`

## When To Use

- User says "library", "catalog", "distribute skill", "install skill from", "sync skills", "list skills", "push skill"
- User wants to reuse a skill from another project or device
- User wants to share private skills with a team
- User wants a single catalog of all their agentics

## Commands

### `/skill:library list`
Show the full catalog with install status.

**Steps:**
1. Read `LIBRARY_YAML` using the `read` tool
2. For each entry, check if it exists in the target directory
3. Display a table: name, type (skill/extension/prompt), source, installed (yes/no)

### `/skill:library add <name> <type> from <source>`
Register a new entry in the catalog.

**Examples:**
```
/skill:library add shannon-demon skill from ~/Projects/gh-repo/shannon-demon/
/skill:library add github-scout skill from ~/Projects/gh-repo/scout/
/skill:library add odu-engine skill from https://github.com/arosstale/shannon-demon/blob/main/odu_engine.py
/skill:library add deploy extension from ~/Projects/infra/extensions/deploy.ts
```

**Steps:**
1. Read current `LIBRARY_YAML`
2. Parse the YAML content
3. Add new entry under the correct type (skills/extensions/prompts)
4. Write updated YAML back
5. If LIBRARY_REPO_URL is set, commit and push: `git -C <library-dir> add . && git -C <library-dir> commit -m "add: <name>" && git -C <library-dir> push`

### `/skill:library use <name>`
Pull a skill/extension/prompt from its source into the local Pi directory.

**Steps:**
1. Read `LIBRARY_YAML`, find entry by name
2. Determine target dir based on type:
   - skill → `.pi/skills/<name>/` (project) or `~/.pi/agent/skills/<name>/` (global with `--global`)
   - extension → `.pi/extensions/<name>.ts` or `~/.pi/agent/extensions/<name>.ts`
   - prompt → `.pi/prompt-templates/<name>.md`
3. If source is a local path:
   - Copy the directory/file: `cp -r <source> <target>`
4. If source is a GitHub URL:
   - Clone the repo to a temp dir: `git clone --depth 1 <repo-url> /tmp/pi-library-<name>`
   - Copy the relevant path from the clone to target
   - Clean up temp dir
5. If entry has `requires`, resolve dependencies first (recursive)
6. Report what was installed

### `/skill:library use <name> --global`
Same as `use` but installs to `~/.pi/agent/skills/` (available in all sessions).

### `/skill:library push <name>`
Push local changes back to the source repo.

**Steps:**
1. Find entry in catalog
2. If source is a local path, no-op (already there)
3. If source is a GitHub URL:
   - Diff local vs source
   - Copy local changes to the cloned source repo
   - Commit and push: `git add . && git commit -m "update: <name>" && git push`

### `/skill:library remove <name>`
Remove from catalog and optionally delete local copy.

**Steps:**
1. Read catalog, find entry
2. Ask user: "Also delete local files?" (confirm)
3. Remove entry from YAML
4. If confirmed, delete the local skill/extension directory
5. Write updated YAML, commit and push if repo configured

### `/skill:library sync`
Re-pull all installed items from their sources.

**Steps:**
1. Read catalog
2. For each entry that is currently installed locally:
   - Re-run the `use` flow to get latest version
3. Report what was updated

### `/skill:library search <keyword>`
Find entries by name or description.

**Steps:**
1. Read catalog
2. Filter entries where name or description contains keyword (case-insensitive)
3. Display matching results

### `/skill:library init`
First-time setup.

**Steps:**
1. Check if `LIBRARY_YAML` exists
2. If not, create it with empty structure:
```yaml
# Pi Library — Skill/Extension/Prompt Catalog
# Edit LIBRARY_REPO_URL to enable sync across devices

library_repo_url: ""

skills: []
extensions: []
prompts: []
```
3. Write to `~/.pi/agent/library.yaml`
4. Report: "Library initialized. Run `/skill:library add` to register your first skill."

## Catalog Format (library.yaml)

```yaml
library_repo_url: "https://github.com/arosstale/pi-library.git"

skills:
  - name: shannon-demon
    description: "Autonomous rebalancing agent with Odu + evolution"
    source: ~/Projects/gh-repo/shannon-demon/
    requires: []

  - name: github-scout
    description: "15-domain repo scanner with auto-fork and competitor tracking"
    source: ~/Projects/gh-repo/scout/
    requires: []

  - name: odu-engine
    description: "256-state Ifa binary pattern recognition for market regimes"
    source: ~/Projects/gh-repo/shannon-demon/odu_engine.py
    requires: []

extensions:
  - name: pi-dj
    description: "Full AI music suite — Lyria, Suno, SoundCloud, cliamp"
    source: https://github.com/arosstale/pi-dj

prompts:
  - name: quant-research
    description: "Shannon's Demon + agentic quant research methodology"
    source: ~/Projects/gh-repo/scout/data/agentic-quant-masterplan.md
```

## Source Formats

| Format | Example |
|--------|---------|
| Local path | `~/Projects/gh-repo/shannon-demon/` |
| Local file | `~/Projects/gh-repo/scout/scout.mjs` |
| GitHub URL | `https://github.com/org/repo/blob/main/skills/my-skill/SKILL.md` |
| GitHub raw | `https://raw.githubusercontent.com/org/repo/main/skills/my-skill/SKILL.md` |
| npm package | `pi-dj` (installed via npm) |

## Design Principles

- **Private-first**: Your skills are your competitive edge. No public marketplace required.
- **Reference-based**: Catalog stores pointers, not copies. Skills live in source repos.
- **Pure agent**: No scripts, no build tools. This SKILL.md teaches the agent everything.
- **Pi-native**: Targets Pi's `~/.pi/agent/skills/` and `~/.pi/agent/extensions/` directories.
- **Cross-harness**: Can also distribute to `.claude/skills/`, `.agents/skills/`, or any custom path.
- **Dependency resolution**: `requires` field enables recursive skill dependency pulling.
