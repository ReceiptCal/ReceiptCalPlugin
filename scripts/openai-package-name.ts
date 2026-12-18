/**
 * Set the package name in the ChatGPT plugin ZIP's plugin.json (npm run package:openai).
 *
 * OpenAI matches an uploaded ZIP to an existing app by package name. ReceiptCal's app began as a
 * connector, so its package name is the app id rather than "receiptcal"; every other host keeps
 * "receiptcal". Usage: tsx scripts/openai-package-name.ts <path to the copied plugin.json>
 */
import { readFileSync, writeFileSync } from "node:fs";

export const OPENAI_PACKAGE_NAME = "app-6a986df5a76481919bac158250099b32";

export function withOpenAiName(manifest: Record<string, unknown>): Record<string, unknown> {
  return { ...manifest, name: OPENAI_PACKAGE_NAME };
}

const path = process.argv[2];
if (path) {
  const manifest = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
  writeFileSync(path, `${JSON.stringify(withOpenAiName(manifest), null, 2)}\n`);
}
