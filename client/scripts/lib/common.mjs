/**
 * Shared helpers for the client build scripts.
 */

import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

/** The client/ folder. */
export const root = path.resolve(import.meta.dirname, "..", "..");

/**
 * Reads client.properties (key=value lines, # or ! comments).
 * Values may reference earlier keys with ${key}, e.g. output=isleio-${version}.
 */
export function readProperties() {
  const props = {};
  for (const raw of readFileSync(path.join(root, "client.properties"), "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith("!")) continue;
    const i = line.indexOf("=");
    if (i <= 0) continue;
    const key = line.slice(0, i).trim();
    props[key] = line.slice(i + 1).trim().replace(/\$\{(\w+)\}/g, (_, name) => {
      if (!(name in props)) fail(`client.properties: '${key}' references undefined key '${name}'`);
      return props[name];
    });
  }
  return props;
}

/** Returns a required property, or exits with an error if it is missing. */
export function requireProperty(props, key) {
  if (!props[key]) fail(`client.properties has no '${key}' entry`);
  return props[key];
}

/**
 * Creates and returns a new folder at parent/name. If that folder already exists,
 * tries "name (1)", "name (2)", ... until a free name is found.
 */
export function createUniqueDir(parent, name) {
  let dir = path.join(parent, name);
  for (let n = 1; existsSync(dir); n++) dir = path.join(parent, `${name} (${n})`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

/**
 * Returns a free file path parent/name+extension (creating parent if needed). If that
 * file already exists, tries "name (1)extension", "name (2)extension", ...
 */
export function uniqueFilePath(parent, name, extension = "") {
  mkdirSync(parent, { recursive: true });
  let file = path.join(parent, name + extension);
  for (let n = 1; existsSync(file); n++) file = path.join(parent, `${name} (${n})${extension}`);
  return file;
}

/** Type-checks the project with tsc (esbuild strips types without checking them). */
export function typeCheck() {
  run(process.execPath, [path.join(root, "node_modules", "typescript", "bin", "tsc"), "-p", root]);
}

/** Runs a command, exiting the build if it fails. */
export function run(command, args) {
  const { status, error } = spawnSync(command, args, { stdio: "inherit", cwd: root });
  if (error) fail(`${command}: ${error.message}`);
  if (status !== 0) process.exit(status ?? 1);
}

export function fail(message) {
  console.error(message);
  process.exit(1);
}
