# Cookbook: Search

Find entries in the catalog by name or description.

## Input

User provides: keyword to search for.

## Steps

1. Read `~/.pi/agent/library.yaml`
2. For each entry across all sections:
   a. Check if name or description contains the keyword (case-insensitive)
3. Display matching results as a table
4. If no matches: "No entries matching '<keyword>'. Use `/library list` to see all entries."
