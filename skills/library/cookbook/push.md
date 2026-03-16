# Cookbook: Push

Push local changes to a skill/extension/prompt back to its source repository.

## Input

User provides: name of the entry to push.

## Steps

1. Read catalog, find entry by name
2. Find where it's currently installed (local or global)
3. If source is a local file path — changes are already there. Report "already at source."
4. If source is a GitHub URL:
   ```bash
   git clone --depth 1 <repo-url> /tmp/pi-library-push-<name>
   cp -r <installed-path>/* /tmp/pi-library-push-<name>/<relevant-path>/
   cd /tmp/pi-library-push-<name>
   git add .
   git commit -m "update: <name> from <device>"
   git push
   ```
5. Clean up temp directory
6. Report what was pushed
