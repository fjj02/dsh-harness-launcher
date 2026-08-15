// 构建脚本：直接调用 esbuild 原生二进制打包 popup / sidepanel / background，并拷贝静态资源到 dist/
//
// 说明：不通过 esbuild 的 JS API（它会以管道 stdio 派生子进程，在某些受限环境下被拒），
// 而是直接执行平台二进制，输出写入文件（--outfile），避免任何 stdio 捕获。
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, "dist");
const watch = process.argv.includes("--watch");

/** 定位 esbuild 平台二进制（当前仅支持 Windows x64） */
function findEsbuildBinary() {
  const candidates = [
    path.join(root, "node_modules", "@esbuild", "win32-x64", "esbuild.exe"),
    path.join(root, "node_modules", "esbuild", "bin", "esbuild.exe"),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    throw new Error("未找到 esbuild 二进制，请先执行：npm install --ignore-scripts --cache .npm-cache");
  }
  return found;
}

const esbuild = findEsbuildBinary();

/** 每个入口的打包参数 */
const entries = [
  {
    entry: "src/background.ts",
    outfile: "dist/background.js",
    format: "esm",
  },
  {
    entry: "src/popup.ts",
    outfile: "dist/popup.js",
    format: "iife",
  },
  {
    entry: "src/sidepanel.ts",
    outfile: "dist/sidepanel.js",
    format: "iife",
  },
];

function copyStatic() {
  for (const file of ["src/manifest.json", "src/popup.html", "src/sidepanel.html"]) {
    cpSync(path.join(root, file), path.join(dist, path.basename(file)));
  }
  // 逐文件复制图标（目录级 cpSync 在含非 ASCII 的长路径下可能触发 EIO）
  const iconsDir = path.join(dist, "icons");
  mkdirSync(iconsDir, { recursive: true });
  for (const icon of ["icon16.png", "icon32.png", "icon48.png", "icon128.png"]) {
    cpSync(path.join(root, "src", "icons", icon), path.join(iconsDir, icon));
  }
}

function runEsbuild(entry, watchMode) {
  const args = [
    "--bundle",
    entry.entry,
    `--outfile=${entry.outfile}`,
    `--format=${entry.format}`,
    "--platform=browser",
    "--target=chrome116",
    "--log-level=info",
    ...(watchMode ? ["--watch"] : []),
  ];
  // stdio inherit：不捕获输出，避免受限环境下的 EPERM
  execFileSync(esbuild, args, { stdio: "inherit" });
}

// 清空并重建 dist
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

if (watch) {
  // 监听模式：进程常驻，改动自动重打包（Ctrl+C 停止）
  copyStatic();
  console.log("[build] 监听中，改动自动重新打包 → dist/");
  for (const entry of entries) runEsbuild(entry, true);
} else {
  for (const entry of entries) runEsbuild(entry, false);
  copyStatic();
  console.log("[build] 完成 → dist/（在 chrome://extensions 中“加载已解压的扩展程序”选择此目录）");
}
