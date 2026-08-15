# ============================================================
# 安装到桌面：为「DeepSeek Harness 启动器」创建桌面快捷方式
# ------------------------------------------------------------
# 双击「安装到桌面.cmd」后：
#   1) 在桌面创建「DeepSeek Harness 启动器」快捷方式（黑鲸图标）
#   2) 打印扩展安装指引
# 兼容 PowerShell 5.1（windows powershell.exe 直接运行）
# ============================================================

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$cmdPath  = Join-Path $scriptDir "DeepSeek Harness 启动器.cmd"
$icoPath  = Join-Path $scriptDir "branding\harness-whale.ico"

Write-Host "======================================"
Write-Host "  DeepSeek Harness 启动器 - 桌面安装"
Write-Host "======================================"

# ---- 1. 校验文件 ----
if (-not (Test-Path $cmdPath)) {
    Write-Host "错误：找不到 $cmdPath" -ForegroundColor Red
    Write-Host "请把本脚本放在发布包根目录（与「DeepSeek Harness 启动器.cmd」同级）。"
    $null = Read-Host "按回车键退出..."
    exit 1
}
if (-not (Test-Path $icoPath)) {
    Write-Host "警告：找不到黑鲸图标 $icoPath，将使用默认图标。"
}

# ---- 2. 创建桌面快捷方式 ----
$desktop = [Environment]::GetFolderPath('Desktop')
$lnkPath = Join-Path $desktop "DeepSeek Harness 启动器.lnk"

$ws = New-Object -ComObject WScript.Shell
$lnk = $ws.CreateShortcut($lnkPath)
$lnk.TargetPath = $cmdPath
if (Test-Path $icoPath) { $lnk.IconLocation = "$icoPath,0" }
$lnk.WorkingDirectory = $scriptDir
$lnk.Description = "一键启动 DeepSeek Harness 服务并打开浏览器"
$lnk.Save()

Write-Host ""
Write-Host "[完成] 桌面快捷方式已创建："
Write-Host "  $lnkPath"
Write-Host "  图标：$(if (Test-Path $icoPath) { '黑鲸' } else { '默认' })"

# ---- 3. 扩展安装指引 ----
Write-Host ""
Write-Host "下一步：安装浏览器扩展（一次性）"
Write-Host "  1. 打开 Edge，地址栏输入 edge://extensions"
Write-Host "     （Chrome 浏览器用 chrome://extensions）"
Write-Host "  2. 打开右上角『开发者模式』"
Write-Host "  3. 点击『加载已解压的扩展程序』"
Write-Host "  4. 选择本文件夹中的 dist 目录"
Write-Host "  5. 点浏览器右上角拼图图标，把『DeepSeek Harness 启动器』固定到工具栏"
Write-Host ""
Write-Host "之后双击桌面图标即可一键启动！"
$null = Read-Host "按回车键关闭此窗口..."
