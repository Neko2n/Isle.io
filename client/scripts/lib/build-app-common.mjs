/**
 * Shared app build: bundles src/app/<platform>/main.ts and turns it into a
 * standalone executable using Node's Single Executable Applications feature
 * (https://nodejs.org/api/single-executable-applications.html):
 *   windows: build/app/windows/<output>.exe
 *   linux:   build/app/linux/<output>
 *   macos:   build/app/macos/<output>.app (an app bundle; see createMacAppBundle)
 *
 * Any platform can be built from any OS: the target platform's Node binary
 * (the same version as the Node running this script) is downloaded from
 * nodejs.org, checksum-verified, and cached in node_modules/.cache/.
 */

import { copyFileSync, writeFileSync, rmSync, mkdtempSync, mkdirSync, existsSync, chmodSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { build } from "esbuild";
import { root, readProperties, requireProperty, uniqueFilePath, typeCheck, run, fail } from "./common.mjs";

/** The platforms that can be built, by the name of their src/app/ and build/app/ folders. */
const TARGETS = {
  windows: { dist: "win-x64", extension: ".exe" },
  macos: { dist: "darwin-arm64", extension: "" }, // Apple Silicon
  linux: { dist: "linux-x64", extension: "" },
};

/** Builds the app executable for one platform: "windows", "macos" or "linux". */
export async function buildApp(platform) {
  const target = TARGETS[platform] ?? fail(`Unknown app platform '${platform}'`);
  const props = readProperties();
  const output = requireProperty(props, "output");

  typeCheck();

  const nodeBinary = await getNodeBinary(target.dist);

  // Intermediate files (bundle, SEA config, blob) go in a temp folder, not the output folder.
  const tmp = mkdtempSync(path.join(os.tmpdir(), `isleio-${platform}-`));
  try {
    // 1. Bundle the platform's entry point into one CommonJS file, which is what a Node SEA runs.
    const bundle = path.join(tmp, "app.cjs");
    await build({
      entryPoints: [path.join(root, "src", "app", platform, "main.ts")],
      outfile: bundle,
      bundle: true,
      format: "cjs",
      platform: "node",
      target: "node24",
    });

    // 2. Turn the bundle into a SEA blob. Code cache and snapshot stay off,
    //    which is what makes the blob usable on a different platform.
    const blob = path.join(tmp, "app.blob");
    const seaConfig = path.join(tmp, "sea-config.json");
    writeFileSync(seaConfig, JSON.stringify({
      main: bundle,
      output: blob,
      disableExperimentalSEAWarning: true,
      useCodeCache: false,
      useSnapshot: false,
    }));
    run(process.execPath, ["--experimental-sea-config", seaConfig]);

    // 3. Copy the target's Node binary and inject the blob into it.
    //    On macOS the executable lives inside an .app bundle.
    const outDir = path.join(root, "build", "app", platform);
    let exe, product;
    if (platform === "macos") {
      product = uniqueFilePath(outDir, output, ".app");
      exe = createMacAppBundle(product, output, props);
    } else {
      product = exe = uniqueFilePath(outDir, output, target.extension);
    }
    copyFileSync(nodeBinary, exe);

    const signOnThisMac = platform === "macos" && process.platform === "darwin";
    if (signOnThisMac) run("codesign", ["--remove-signature", exe]);

    run(process.execPath, [
      path.join(root, "node_modules", "postject", "dist", "cli.js"),
      exe,
      "NODE_SEA_BLOB",
      blob,
      "--sentinel-fuse", "NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2",
      ...(platform === "macos" ? ["--macho-segment-name", "NODE_SEA"] : []),
    ]);

    if (platform !== "windows") chmodSync(exe, 0o755);
    if (signOnThisMac) run("codesign", ["--force", "--sign", "-", product]); // ad-hoc signs the whole bundle

    console.log(`Built ${platform} app client -> ${path.relative(root, product)}`);
    if (platform === "macos" && !signOnThisMac) {
      const app = path.basename(product);
      console.warn(
        "Note: macOS will not run this app until it is signed. Copy it to a Mac, then run:\n" +
        `  chmod +x "${app}/Contents/MacOS/${output}"\n` +
        `  codesign --force --sign - "${app}"`,
      );
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/**
 * Creates the folder structure and metadata of a macOS app bundle, and returns
 * the path where its executable should be written:
 *
 *   <output>.app/Contents/
 *     Info.plist           app name, version, bundle ID, icon (from client.properties)
 *     PkgInfo
 *     MacOS/<output>       the executable (returned path)
 *     Resources/AppIcon.icns   copied from src/app/macos/AppIcon.icns, if that file exists
 *
 * Optional client.properties keys: macosBundleId (default io.isle.<name>).
 */
function createMacAppBundle(appDir, output, props) {
  const contents = path.join(appDir, "Contents");
  mkdirSync(path.join(contents, "MacOS"), { recursive: true });
  mkdirSync(path.join(contents, "Resources"), { recursive: true });

  const name = props.name || output;
  const version = props.version || "0.0.0";
  const icon = path.join(root, "src", "app", "macos", "AppIcon.icns");
  const hasIcon = existsSync(icon);
  if (hasIcon) copyFileSync(icon, path.join(contents, "Resources", "AppIcon.icns"));

  const info = {
    CFBundleDevelopmentRegion: "en",
    CFBundleDisplayName: name,
    CFBundleExecutable: output,
    CFBundleIdentifier: props.macosBundleId || `io.isle.${name.toLowerCase().replace(/[^a-z0-9.-]/g, "-")}`,
    CFBundleInfoDictionaryVersion: "6.0",
    CFBundleName: name,
    CFBundlePackageType: "APPL",
    CFBundleShortVersionString: version,
    CFBundleVersion: version,
    ...(hasIcon ? { CFBundleIconFile: "AppIcon" } : {}),
    LSMinimumSystemVersion: "13.5", // the oldest macOS that Node 24 supports
    NSHighResolutionCapable: true,
  };
  writeFileSync(path.join(contents, "Info.plist"), toPlist(info));
  writeFileSync(path.join(contents, "PkgInfo"), "APPL????");

  return path.join(contents, "MacOS", output);
}

/** Serializes a flat object of strings and booleans as an XML property list. */
function toPlist(dict) {
  const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const entries = Object.entries(dict).map(([key, value]) =>
    `\t<key>${escape(key)}</key>\n\t${typeof value === "boolean" ? `<${value}/>` : `<string>${escape(String(value))}</string>`}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
${entries.join("\n")}
</dict>
</plist>
`;
}

/**
 * Returns the path to a Node binary for the given nodejs.org dist name (e.g. "linux-x64"),
 * matching this Node's version. Uses this Node itself when the target is the current OS.
 */
async function getNodeBinary(dist) {
  const version = process.version; // e.g. v24.12.0
  const hostDist = `${{ win32: "win", darwin: "darwin", linux: "linux" }[process.platform]}-${process.arch}`;
  if (dist === hostDist) return process.execPath;

  const isWindows = dist.startsWith("win-");
  const cacheDir = path.join(root, "node_modules", ".cache", "isleio-node", version, dist);
  const binary = path.join(cacheDir, isWindows ? "node.exe" : "node");
  if (existsSync(binary)) return binary;

  mkdirSync(cacheDir, { recursive: true });
  const base = `https://nodejs.org/dist/${version}`;
  // Windows ships node.exe on its own; other platforms only as archives.
  const file = isWindows ? `${dist}/node.exe` : `node-${version}-${dist}.tar.gz`;

  console.log(`Downloading Node ${version} for ${dist}...`);
  const sums = await download(`${base}/SHASUMS256.txt`);
  const expected = sums.toString("utf8").split("\n")
    .map((line) => line.trim().split(/\s+/))
    .find(([, name]) => name === file)?.[0];
  if (!expected) fail(`No checksum for ${file} in ${base}/SHASUMS256.txt`);

  const data = await download(`${base}/${file}`);
  const actual = createHash("sha256").update(data).digest("hex");
  if (actual !== expected) fail(`Checksum mismatch for ${file}: expected ${expected}, got ${actual}`);

  if (isWindows) {
    writeFileSync(binary, data);
  } else {
    // Extract just bin/node. Relative paths and cwd keep tar from misreading "C:" as a host.
    const archive = path.basename(file);
    writeFileSync(path.join(cacheDir, archive), data);
    const member = `node-${version}-${dist}/bin/node`;
    const { status } = spawnSync("tar", ["-xzf", archive, "--strip-components=2", member], { cwd: cacheDir, stdio: "inherit" });
    rmSync(path.join(cacheDir, archive), { force: true });
    if (status !== 0 || !existsSync(binary)) fail(`Could not extract ${member} from ${archive}`);
  }
  return binary;
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) fail(`Download failed (${response.status}): ${url}`);
  return Buffer.from(await response.arrayBuffer());
}
