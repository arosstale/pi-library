# Cookbook: Sync

Re-pull all installed items from their sources to get the latest versions.

## Steps

1. Read `~/.pi/agent/library.yaml`
2. Pull catalog repo first: `git -C ~/.pi/agent/skills/pi-library pull`
3. For each entry that is currently installed locally:
   a. Re-run the `use` workflow (see cookbook/use.md)
   b. Track what changed (new files, updated files)
4. Report summary:
   ```
   Synced 12 items:
     ✅ shannon-demon (updated)
     ✅ github-scout (updated)
     ⏭ pi-dj (unchanged)
     ❌ odu-engine (failed: network error)
   ```
