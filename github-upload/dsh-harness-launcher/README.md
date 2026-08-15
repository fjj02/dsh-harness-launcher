# DeepSeek Harness 启动器 🐋

> **DSH Launcher** — Browser extension (Manifest V3) + desktop one-click launcher for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). Detects the local Harness service (`http://127.0.0.1:3080`), auto-starts `dsh web` in a cmd window when it's down, and opens the Web UI with the extension loaded.

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Platform: Windows](https://img.shields.io/badge/platform-Windows-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-orange)

一个 Chrome / Edge（Manifest V3）浏览器扩展 + 桌面启动器：**检测本地 DeepSeek Harness 服务是否运行**，**未运行时自动在 cmd 窗口启动**，并**一键打开其 Web 界面**（新标签页或浏览器侧边栏内嵌）。

- 服务地址默认 `http://127.0.0.1:3080`，可在弹出面板中修改并持久保存
- 工具栏图标徽章实时显示状态：🟢 运行 / 🔴 停止
- 未运行时给出启动命令（`dsh web`）并可一键复制
- 纯本地检测，**不上传任何数据**

## 从 GitHub 获取（用户安装）

**方式一：下载发布包**（推荐，免构建）
1. 打开本仓库的 [Releases](../../releases) 页面
2. 下载最新 `DeepSeek-Harness-启动器-vX.X.X.zip`
3. 解压 → 双击「**安装到桌面.cmd**」→ 桌面出现黑鲸图标
4. 浏览器打开 `edge://extensions` → 开发者模式 →「加载已解压的扩展程序」→ 选 `dist` 目录
5. 双击桌面黑鲸图标即用（详见包内 `安装说明.txt`）

**方式二：克隆源码自行构建**

```bash
git clone https://github.com/fjj02/dsh-harness-launcher.git
cd dsh-harness-launcher
npm install --cache .npm-cache
npm run build        # 产物在 dist/
```

## 桌面一键启动（推荐日常使用）

桌面上的「**DeepSeek Harness 启动器**」快捷方式，双击后自动完成：

1. 检测 `http://127.0.0.1:3080` 服务是否运行
2. **未运行** → 自动弹出 cmd 控制台窗口执行 `dsh web`（关闭该窗口即停止服务）
3. 等待服务就绪（最长 90 秒）
4. 打开 Edge；若 Edge 未运行，自动加载启动器扩展

> 快捷方式指向项目内的 `DeepSeek Harness 启动器.cmd`（调用 `start-harness.ps1`）。
> 若 Edge 已在运行，则只打开新窗口；扩展需已在本次会话加载（见下）。

## 功能一览

| 功能 | 说明 |
| --- | --- |
| 服务状态检测 | 后台每分钟自动检测一次；打开弹出面板/侧边栏时立即检测 |
| 工具栏徽章 | 图标上显示「运行」/「停止」并着色 |
| 新标签页打开 | 点击「打开界面」在新标签页打开 Harness |
| 侧边栏内嵌 | 浏览器侧边栏内 iframe 直接嵌入 Harness 页面（Chrome/Edge 114+） |
| 启动命令提示 | 服务未运行时显示 `dsh web`，一键复制 |
| 自定义地址 | 弹出面板 → 设置，可修改服务地址 |

## 构建

```bash
npm install --cache .npm-cache   # 安装依赖（缓存重定向到项目内，避免权限问题）
npm run build                    # 产物输出到 dist/
npm run typecheck                # TypeScript 类型检查
npm run watch                    # 开发模式：改动自动重新打包
```

## 安装到浏览器

1. 打开 Chrome（或 Edge），地址栏访问 `chrome://extensions`（Edge 为 `edge://extensions`）
2. 打开右上角「**开发者模式**」
3. 点击「**加载已解压的扩展程序**」
4. 选择本项目的 `dist` 目录
5. 工具栏出现 🅓 图标即安装成功；可点击图钉固定到工具栏

> 卸载/更新：重新加载扩展即可应用新构建。

## 分发给其他人

发布包位于 `release/DeepSeek-Harness-启动器-v1.0.0.zip`（约 28 KB），内含：
`dist/`（扩展本体）、`start-harness.ps1` + `DeepSeek Harness 启动器.cmd`（可移植一键启动器）、
`branding/harness-whale.ico`（黑鲸图标）、`安装说明.txt`（图文步骤）。

对方拿到后的安装流程（详见包内说明）：
1. 解压 → 打开 `edge://extensions`（Chrome 用 `chrome://extensions`）
2. 开启「开发者模式」→「加载已解压的扩展程序」→ 选择 `dist` 目录
3. 工具栏拼图菜单里固定「DeepSeek Harness 启动器」

> 进阶：可在 `edge://extensions` 点「打包扩展程序」生成 `.crx` 分发给团队，
> 对方拖入扩展页即可安装（仍需开发者模式），或通过企业策略 `ExtensionInstallForcelist` 强制安装。
> 注意扩展无自动更新机制，改版后需重新分发。

## 使用说明

- **打开界面**：新标签页打开 Harness Web 界面
- **侧边栏**：在浏览器侧边栏内嵌打开（需 Chrome/Edge 114+；不支持时按钮自动禁用）
- **刷新**：立即重新检测服务状态
- **设置**：修改服务地址后保存，扩展会重新检测并更新徽章

## 已知限制

- 浏览器扩展**无法启动进程**。服务未运行时，扩展会检测并提示启动命令（`dsh web`），由你在终端执行——这是浏览器扩展的能力边界。若需要"双击即启动服务"，可另行搭配一个桌面快捷方式/脚本。
- 检测方式：请求目标地址，端口上存在任意 HTTP 响应即视为"服务在运行"（即使返回 401/404）。

## 目录结构

```
dsh-harness-launcher/
├── build.mjs                 # esbuild 构建脚本（打包 + 拷贝静态资源到 dist/）
├── package.json / tsconfig.json
├── src/                      # TypeScript 源码
│   ├── manifest.json         # MV3 清单
│   ├── constants.ts          # 共享常量与类型
│   ├── background.ts         # service worker：状态检测、徽章、轮询
│   ├── popup.html/ts         # 工具栏弹出面板
│   ├── sidepanel.html/ts     # 侧边栏内嵌页面
│   └── icons/                # 扩展图标
├── start-harness.ps1         # 可移植一键启动器（自动检测 dsh/浏览器路径）
├── DeepSeek Harness 启动器.cmd
├── install-desktop.ps1       # 桌面快捷方式安装脚本
├── 安装到桌面.cmd
├── branding/                 # 黑鲸图标（favicon.svg 渲染的 ICO/PNG）
├── release/                  # 发布包（gitignore，走 GitHub Releases）
├── LICENSE                   # MIT
└── dist/                     # 构建产物（gitignore，浏览器加载此目录）
```
