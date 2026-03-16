# Cookbook: Install

First-time setup of the Pi Library.

## Steps

1. Check if `~/.pi/agent/library.yaml` exists
2. If not, create it:

```yaml
# Pi Library Catalog
# Update library_repo_url to enable sync across devices

library_repo_url: ""

skills: []
extensions: []
prompts: []
```

3. Write to `~/.pi/agent/library.yaml`
4. Report: "Library initialized. Run `/library add` to register your first skill."
