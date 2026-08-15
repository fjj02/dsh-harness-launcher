## 🐋 DSH Launcher v1.0.0

DeepSeek Harness 启动器：浏览器扩展（MV3）+ 桌面一键启动器。

### 功能
- 检测本地 Harness 服务（http://127.0.0.1:3080），工具栏徽章显示 运行/停止
- 一键启动：未运行时自动弹出 cmd 窗口执行 dsh web，等待就绪后打开浏览器
- 新标签页 / 浏览器侧边栏内嵌打开 Harness 界面
- 自定义服务地址；纯本地检测，不上传任何数据
- 桌面安装脚本：一键创建黑鲸图标快捷方式

### 安装
下载 DeepSeek-Harness-启动器-v1.0.0.zip → 解压 → 双击「安装到桌面.cmd」→ 按提示加载扩展（详见包内 安装说明.txt）。

### 环境要求
Windows + Edge/Chrome 114+。自动启动服务需要 Node.js + npm install -g @deepseek-ai/dsh（仅用扩展查看/打开则不需要）。

---

## 🐋 DSH Launcher v1.0.0

Browser extension (Manifest V3) + desktop one-click launcher for DeepSeek Harness.

### Features
- Detect local Harness service (http://127.0.0.1:3080); toolbar badge shows running/stopped
- One-click launch: auto-starts dsh web in a cmd window when down, opens browser when ready
- Open the Harness UI in a new tab or the browser side panel
- Configurable server URL; local-only, no data uploaded
- Desktop install script creates a whale-icon shortcut

### Install
Download DeepSeek-Harness-启动器-v1.0.0.zip -> unzip -> run install-to-desktop script -> load the extension from dist/ (see 安装说明.txt inside).

### Requirements
Windows + Edge/Chrome 114+. Auto-start requires Node.js + npm install -g @deepseek-ai/dsh (not needed for status/open only).