# Cookbook: Remove

Remove an entry from the catalog and optionally delete local files.

## Input

User provides: name of entry to remove.

## Steps

1. Read catalog, find entry by name
2. Ask user: "Also delete local files? (This will remove the installed skill/extension/prompt)"
3. If confirmed, delete the local directory/file
4. Remove entry from the YAML catalog
5. Write updated YAML
6. If `library_repo_url` is set, commit and push:
   ```bash
   cd ~/.pi/agent/skills/pi-library && git add library.yaml && git commit -m "remove: <name>" && git push
   ```
7. Report what was removed
