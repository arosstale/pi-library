# Cookbook: List

Show the full catalog with install status.

## Steps

1. Read `~/.pi/agent/library.yaml`
2. For each entry across all sections (skills, extensions, prompts):
   a. Check if it exists locally (in `.pi/skills/<name>/` or global equivalent)
   b. Determine status: installed / not installed
3. Display as a table:

```
Type       | Name              | Installed | Source
───────────┼───────────────────┼───────────┼──────────────
skill      | shannon-demon     | ✅ global  | github.com/arosstale/shannon-demon
skill      | github-scout      | ✅ local   | github.com/arosstale/github-scout
extension  | pi-dj             | ❌         | github.com/arosstale/pi-dj
prompt     | quant-research    | ✅ global  | ~/Projects/gh-repo/scout/data/...
```

4. Show summary: X installed, Y available, Z total
