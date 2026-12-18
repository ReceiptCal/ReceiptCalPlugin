/**
 * Adapt the ChatGPT plugin ZIP's copies of plugin.json and mcp.json (npm run package:openai).
 *
 * ReceiptCal's OpenAI app began as a connector, so OpenAI checks every new draft against it:
 * - the package name must be the app id, not "receiptcal";
 * - the app already has its OAuth connection configured, so the ZIP must not override it: the
 *   `extensions.com.openai.auth` block is left out and the existing connection is reused.
 * Every other host keeps the repository's files unchanged.
 * Usage: tsx scripts/openai-package.ts <folder holding the copied plugin.json and mcp.json>
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const OPENAI_PACKAGE_NAME = "app-6a986df5a76481919bac158250099b32";

type Json = Record<string, unknown>;

export function withOpenAiName(manifest: Json): Json {
  return { ...manifest, name: OPENAI_PACKAGE_NAME };
}

/** mcp.json without the OpenAI auth override (and without `extensions` once it is empty). */
export function withoutAuthOverride(config: { mcpServers: Record<string, Json> }): { mcpServers: Record<string, Json> } {
  const mcpServers = Object.fromEntries(
    Object.entries(config.mcpServers).map(([name, server]) => {
      const { extensions, ...rest } = server as Json & { extensions?: Record<string, Json> };
      const openai = { ...(extensions?.["com.openai"] ?? {}) };
      delete openai.auth;
      const others = Object.fromEntries(Object.entries(extensions ?? {}).filter(([key]) => key !== "com.openai"));
      const kept = Object.keys(openai).length ? { ...others, "com.openai": openai } : others;
      return [name, Object.keys(kept).length ? { ...rest, extensions: kept } : rest];
    }),
  );
  return { ...config, mcpServers };
}

const folder = process.argv[2];
if (folder) {
  const rewrite = (file: string, change: (value: never) => unknown) => {
    const path = join(folder, file);
    writeFileSync(path, `${JSON.stringify(change(JSON.parse(readFileSync(path, "utf8")) as never), null, 2)}\n`);
  };
  rewrite("plugin.json", withOpenAiName);
  rewrite("mcp.json", withoutAuthOverride);
}
