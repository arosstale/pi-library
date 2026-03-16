# pi-library

The Library for Pi — private-first distribution of skills, agents, and prompts across your devices and teams.

Inspired by [disler/the-library](https://github.com/disler/the-library). Built natively for [Pi](https://github.com/badlogic/pi-mono).

## The Problem

You build skills, extensions, and prompts across dozens of repos. They're scattered, duplicated, out of sync. You need one catalog that points to all of them and pulls on demand.

## The Solution

A single YAML catalog (`library.yaml`) that stores **references** to where your agentics live. Nothing is copied until you ask. The agent IS the runtime.

```
/library list              # see everything you've built
/library add shannon skill from ~/Projects/shannon-demon/
/library use shannon       # pull it into current project
/library sync              # update all installed items
```

## What You Get

- **Extension** (`extension.ts`) — `/library` command + `library_catalog` tool for the LLM
- **Skill** (`SKILL.md`) — full instructions the agent follows for complex operations
- **Catalog** (`library.yaml`) — your private registry of skills, extensions, and prompts

## Install

```bash
# Clone into your Pi skills directory
git clone https://github.com/arosstale/pi-library.git
ln -sf $(pwd)/pi-library/skills/library ~/.pi/agent/skills/pi-library
ln -sf $(pwd)/pi-library/extension.ts ~/.pi/agent/extensions/pi-library.ts

# Initialize catalog
# In any Pi session:
/library init
```

## Catalog Format

```yaml
library_repo_url: "https://github.com/you/pi-library.git"

skills:
  - name: shannon-demon
    description: "Autonomous rebalancing agent"
    source: ~/Projects/shannon-demon/
    requires: [skill:odu-engine]

extensions:
  - name: pi-dj
    description: "AI music suite"
    source: https://github.com/you/pi-dj

prompts:
  - name: quant-research
    description: "Shannon's Demon methodology"
    source: ~/Projects/scout/data/masterplan.md
```

## Source Formats

| Format | Example |
|--------|---------|
| Local path | `~/Projects/shannon-demon/` |
| GitHub URL | `https://github.com/org/repo/blob/main/skills/my-skill/SKILL.md` |
| npm package | `pi-dj` |

## Design Principles

- **Private-first** — your skills are your edge
- **Reference-based** — catalog stores pointers, not copies
- **Pure agent** — SKILL.md teaches the agent, no build tools
- **Pi-native** — targets `~/.pi/agent/skills/` and `~/.pi/agent/extensions/`
- **Cross-harness** — can distribute to `.claude/skills/` or `.agents/skills/` too

## License

MIT
