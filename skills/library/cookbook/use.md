# Cookbook: Use

Pull a skill/extension/prompt from its source into the local or global Pi directory.

## Input

User provides: name, and optionally `--global` flag.

## Steps

1. Read `~/.pi/agent/library.yaml`, find entry by name
2. Determine target directory:
   - Skill (local): `.pi/skills/<name>/`
   - Skill (global): `~/.pi/agent/skills/<name>/`
   - Extension (local): `.pi/extensions/<name>.ts`
   - Extension (global): `~/.pi/agent/extensions/<name>.ts`
   - Prompt (local): `.pi/prompt-templates/<name>.md`
   - Prompt (global): `~/.pi/agent/prompt-templates/<name>.md`
3. If entry has `requires`, resolve dependencies first (recursive — run `use` for each dependency)
4. If source is a local path:
   ```bash
   cp -r <source> <target>
   ```
5. If source is a GitHub URL:
   ```bash
   git clone --depth 1 <repo-url> /tmp/pi-library-pull-<name>
   cp -r /tmp/pi-library-pull-<name>/<relevant-path> <target>
   # clean up temp clone
   ```
6. Report what was installed and where
