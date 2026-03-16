import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { Type } from "@sinclair/typebox";

/**
 * Pi Library Extension
 * 
 * Provides /library command and library management tool.
 * Works with the library skill (SKILL.md) for full catalog management.
 * The extension handles the quick commands; the skill handles complex workflows.
 */
export default function (pi: ExtensionAPI) {
  const LIBRARY_PATH = "~/.pi/agent/library.yaml";
  const EXPANDED_PATH = LIBRARY_PATH.replace("~", process.env.HOME || process.env.USERPROFILE || "~");

  // === /library command ===
  pi.registerCommand("library", {
    description: "Manage your skill/extension/prompt library. Usage: /library [list|add|use|sync|search|init]",
    handler: async (args, ctx) => {
      const subcommand = (args || "").trim().split(/\s+/)[0] || "list";

      if (subcommand === "init") {
        ctx.ui.notify("Initializing library... The agent will create library.yaml", "info");
        ctx.sendMessage(
          `Initialize my Pi Library. Create the file at ${LIBRARY_PATH} with the empty catalog template. ` +
          `Follow the /skill:library init instructions.`
        );
      } else if (subcommand === "list") {
        ctx.sendMessage(
          `Read my library catalog at ${LIBRARY_PATH} and show me all registered skills, extensions, and prompts ` +
          `in a table format. Check which ones are currently installed locally. Follow /skill:library list instructions.`
        );
      } else if (subcommand === "sync") {
        ctx.sendMessage(
          `Sync all installed items in my library. Read ${LIBRARY_PATH}, find all entries that are installed locally, ` +
          `and re-pull them from their sources. Follow /skill:library sync instructions.`
        );
      } else if (subcommand === "search") {
        const keyword = (args || "").replace("search", "").trim();
        ctx.sendMessage(
          `Search my library catalog at ${LIBRARY_PATH} for entries matching "${keyword}". ` +
          `Follow /skill:library search instructions.`
        );
      } else {
        // Pass full args to the agent for complex commands (add, use, push, remove)
        ctx.sendMessage(
          `Run this library command: /skill:library ${args}. ` +
          `Read the library skill instructions and execute accordingly.`
        );
      }
    },
  });

  // === library_catalog tool — lets the LLM read/write the catalog directly ===
  pi.registerTool({
    name: "library_catalog",
    label: "Library Catalog",
    description:
      "Read or update the Pi Library catalog (library.yaml). " +
      "Use action='read' to get the full catalog. " +
      "Use action='add' with entry data to register a new skill/extension/prompt. " +
      "Use action='remove' with name to unregister an entry.",
    parameters: Type.Object({
      action: Type.Union([
        Type.Literal("read"),
        Type.Literal("add"),
        Type.Literal("remove"),
        Type.Literal("search"),
      ], { description: "Action to perform" }),
      entry: Type.Optional(Type.Object({
        name: Type.String({ description: "Entry name" }),
        type: Type.Optional(Type.Union([
          Type.Literal("skill"),
          Type.Literal("extension"),
          Type.Literal("prompt"),
        ], { description: "Entry type (default: skill)" })),
        description: Type.Optional(Type.String({ description: "What this entry does" })),
        source: Type.Optional(Type.String({ description: "Path or URL to the source" })),
        requires: Type.Optional(Type.Array(Type.String(), { description: "Dependencies" })),
      })),
      keyword: Type.Optional(Type.String({ description: "Search keyword" })),
    }),
    async execute(toolCallId, params, signal, onUpdate, ctx) {
      const fs = await import("fs");
      const path = await import("path");

      const yamlPath = EXPANDED_PATH.replace(/\//g, path.sep);

      if (params.action === "read") {
        try {
          const content = fs.readFileSync(yamlPath, "utf8");
          return {
            content: [{ type: "text", text: content }],
            details: { path: yamlPath },
          };
        } catch {
          return {
            content: [{
              type: "text",
              text: "Library not initialized. Run /library init to create the catalog."
            }],
            details: { exists: false },
          };
        }
      }

      if (params.action === "search") {
        try {
          const content = fs.readFileSync(yamlPath, "utf8");
          const keyword = (params.keyword || "").toLowerCase();
          const lines = content.split("\n");
          const matches: string[] = [];
          let currentEntry = "";

          for (const line of lines) {
            if (line.trim().startsWith("- name:")) {
              if (currentEntry && currentEntry.toLowerCase().includes(keyword)) {
                matches.push(currentEntry.trim());
              }
              currentEntry = line + "\n";
            } else if (currentEntry) {
              currentEntry += line + "\n";
            }
          }
          if (currentEntry && currentEntry.toLowerCase().includes(keyword)) {
            matches.push(currentEntry.trim());
          }

          return {
            content: [{
              type: "text",
              text: matches.length > 0
                ? `Found ${matches.length} matches:\n\n${matches.join("\n\n")}`
                : `No entries matching "${keyword}"`
            }],
            details: { matches: matches.length },
          };
        } catch {
          return {
            content: [{ type: "text", text: "Library not initialized." }],
            details: {},
          };
        }
      }

      if (params.action === "add" && params.entry) {
        const { name, type = "skill", description = "", source = "", requires = [] } = params.entry;

        // Read existing or create new
        let content: string;
        try {
          content = fs.readFileSync(yamlPath, "utf8");
        } catch {
          content = `# Pi Library Catalog\nlibrary_repo_url: ""\n\nskills: []\nextensions: []\nprompts: []\n`;
        }

        // Simple YAML append (the LLM can do proper YAML editing via the skill)
        const section = type === "skill" ? "skills" : type === "extension" ? "extensions" : "prompts";
        const entry = `\n  - name: ${name}\n    description: "${description}"\n    source: ${source}\n    requires: [${requires.join(", ")}]`;

        // Find the section and append
        const sectionRegex = new RegExp(`(${section}:.*?)(\n\\w|$)`, "s");
        if (content.includes(`${section}: []`)) {
          content = content.replace(`${section}: []`, `${section}:${entry}`);
        } else if (content.includes(`${section}:`)) {
          const lines = content.split("\n");
          const idx = lines.findIndex(l => l.startsWith(`${section}:`));
          // Find last entry in this section
          let insertIdx = idx + 1;
          while (insertIdx < lines.length && (lines[insertIdx].startsWith("  ") || lines[insertIdx].trim() === "")) {
            insertIdx++;
          }
          lines.splice(insertIdx, 0, entry);
          content = lines.join("\n");
        }

        // Ensure directory exists
        const dir = path.dirname(yamlPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        fs.writeFileSync(yamlPath, content);

        return {
          content: [{
            type: "text",
            text: `Added ${type} "${name}" to library catalog.\nSource: ${source}\nCatalog: ${yamlPath}`
          }],
          details: { name, type, source },
        };
      }

      if (params.action === "remove" && params.entry?.name) {
        try {
          let content = fs.readFileSync(yamlPath, "utf8");
          // Remove entry block (simple approach)
          const namePattern = new RegExp(
            `\\n  - name: ${params.entry.name}\\n(    .*\\n)*`,
            "g"
          );
          content = content.replace(namePattern, "\n");
          fs.writeFileSync(yamlPath, content);

          return {
            content: [{ type: "text", text: `Removed "${params.entry.name}" from catalog.` }],
            details: {},
          };
        } catch {
          return {
            content: [{ type: "text", text: "Library not found or entry not found." }],
            details: {},
          };
        }
      }

      return {
        content: [{ type: "text", text: "Unknown action. Use: read, add, remove, search" }],
        details: {},
      };
    },
  });

  // Notify on load
  pi.on("session_start", async (_event, ctx) => {
    // Silently check if library exists
    try {
      const fs = await import("fs");
      const path = await import("path");
      const yamlPath = EXPANDED_PATH.replace(/\//g, path.sep);
      if (fs.existsSync(yamlPath)) {
        const content = fs.readFileSync(yamlPath, "utf8");
        const skillCount = (content.match(/- name:/g) || []).length;
        if (skillCount > 0) {
          ctx.ui.notify(`Library: ${skillCount} entries cataloged`, "info");
        }
      }
    } catch { /* silent */ }
  });
}
