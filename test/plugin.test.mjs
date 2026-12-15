// The Antigravity manifests: same version as package.json, the server they start exists, and the key is a variable.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const plugin = JSON.parse(read("plugin.json"));
const mcp = JSON.parse(read("mcp_config.json"));
const pkg = JSON.parse(read("package.json"));
const server = mcp.mcpServers.decide;

test("plugin.json version matches package.json, and the name is Antigravity's kebab-case", () => {
  assert.equal(plugin.version, pkg.version);
  assert.match(plugin.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

// The Marketplace needs these, and a logo that exists in the plugin.
test("plugin.json has every field the Marketplace requires", () => {
  for (const f of ["name", "displayName", "description", "version", "logo", "suggestedPrompts", "author"]) {
    assert.ok(plugin[f], `missing ${f}`);
  }
  assert.ok(plugin.suggestedPrompts.length <= 3);
  assert.ok(existsSync(new URL(`../${plugin.logo}`, import.meta.url)));
});

test("the MCP server is server.mjs in the plugin root", () => {
  assert.deepEqual(Object.keys(mcp.mcpServers), ["decide"]);
  assert.equal(server.command, "node");
  assert.deepEqual(server.args, ["${PLUGIN_ROOT}/server.mjs"]);
  assert.ok(existsSync(new URL("../server.mjs", import.meta.url)));
});

// Antigravity expands only ${...}: a bare $DREX_API_KEY reaches the server as those 13 characters.
test("DREX_API_KEY comes from the setup prompt as ${DREX_API_KEY}", () => {
  assert.deepEqual(server.env, { DREX_API_KEY: "${DREX_API_KEY}" });
  const key = server.variables.find((v) => v.name === "DREX_API_KEY");
  assert.ok(key?.title && key.description);
  assert.match(key.link, /^https:\/\/console\.nace\.ai\//);
});
