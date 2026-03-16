# Cookbook: Add

Register a new skill, extension, or prompt in the catalog.

## Input

User provides: name, type (skill/extension/prompt), and source (local path or GitHub URL).

## Steps

1. Read `~/.pi/agent/library.yaml` using `read` tool
2. Pull latest: `bash: git -C ~/.pi/agent/skills/pi-library pull 2>/dev/null`
3. Parse the YAML content
4. Check if entry with same name already exists — if so, update source
5. Add new entry under the correct section (skills/extensions/prompts):
   ```yaml
   - name: <name>
     description: "<description>"
     source: <source path or URL>
     requires: []
   ```
6. Write updated YAML back using `write` tool
7. If `library_repo_url` is set, commit and push:
   ```bash
   cd ~/.pi/agent/skills/pi-library && git add library.yaml && git commit -m "add: <name>" && git push
   ```
8. Report what was added
