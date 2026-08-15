# ============================================================
# DeepSeek Harness 一键启动器 (可移植版)
# ------------------------------------------------------------
# 双击本脚本（或桌面快捷方式）后：
#   1) 检测 http://127.0.0.1:3080 服务是否运行
#   2) 未运行 -> 弹出独立 cmd 控制台窗口执行 `dsh web`（关闭该窗口即停止服务）
#   3) 等待服务就绪（最长 90 秒）
#   4) 打开 Edge/Chrome；若浏览器未运行，自动加载"启动器扩展"
#
# 特性：自动检测 dsh 命令、Edge/Chrome 路径；dist 目录位于本脚本旁。
# 兼容 PowerShell 5.1（windows powershell.exe 直接运行）。
# ============================================================
param([switch]$SkipOpen)

$ErrorActionPreference = "Stop"

$serverUrl  = "http://127.0.0.1:3080"
$maxWaitSec = 90
$scriptDir  = Split-Path -Parent $MyInvocation.MyCommand.Path

# ---- 1. 扩展目录（与脚本同目录下的 dist） ----
$distPath = Join-Path $scriptDir "dist"
if (-not (Test-Path (Join-Path $distPath "manifest.json"))) {
    Write-Host "错误：未找到扩展目录：$distPath" -ForegroundColor Red
    Write-Host "请把 dist 文件夹放在本脚本旁边。"
    exit 1
}

# ---- 2. 检测 dsh 命令 ----
function Find-DshCommand {
    $cmd = Get-Command "dsh.cmd" -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $cmd2 = Get-Command "dsh" -ErrorAction SilentlyContinue
    if ($cmd2) { return $cmd2.Source }
    $candidates = @(
        (Join-Path $env:APPDATA "npm\dsh.cmd"),
        (Join-Path $env:ProgramFiles "nodejs\dsh.cmd"),
        "${env:ProgramFiles(x86)}\nodejs\dsh.cmd"
    )
    foreach ($c in $candidates) {
        if (Test-Path $c) { return $c }
    }
    return $null
}
$dshCmd = Find-DshCommand

# ---- 3. 检测浏览器（Edge 优先，其次 Chrome） ----
function Find-Browser {
    $candidates = @(
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
    )
    foreach ($c in $candidates) {
        if (Test-Path $c) { return $c }
    }
    return $null
}
$browser = Find-Browser

function Test-ServerReady {
    try {
        $null = Invoke-WebRequest -Uri $serverUrl -UseBasicParsing -TimeoutSec 2
        return $true
    } catch {
        return $false
    }
}

Write-Host "======================================"
Write-Host "  DeepSeek Harness 一键启动器"
Write-Host "======================================"

# ---- 4. 检测服务 ----
if (Test-ServerReady) {
    Write-Host "[1/3] 服务已在运行: $serverUrl"
} else {
    Write-Host "[1/3] 服务未运行，正在打开控制台窗口启动 dsh web ..."
    if (-not $dshCmd) {
        Write-Host ""
        Write-Host "错误：未找到 dsh 命令。请先安装 DeepSeek Harness：" -ForegroundColor Red
        Write-Host "  npm install -g @deepseek-ai/dsh"
        Write-Host "按回车键退出 ..."
        $null = Read-Host
        exit 1
    }
    # 可见的 cmd 窗口运行 dsh web（用户关闭窗口 = 停止服务）
    Start-Process -FilePath "cmd.exe" `
        -ArgumentList "/k", "`"$dshCmd`" web" `
        -WorkingDirectory (Split-Path -Parent $dshCmd)

    # ---- 5. 等待服务就绪 ----
    Write-Host "[2/3] 等待服务就绪 ..."
    $waited = 0
    while (-not (Test-ServerReady) -and $waited -lt $maxWaitSec) {
        Start-Sleep -Seconds 2
        $waited += 2
        Write-Host "      已等待 ${waited}s ..."
    }
    if (-not (Test-ServerReady)) {
        Write-Host ""
        Write-Host "错误：$maxWaitSec 秒内服务未就绪。" -ForegroundColor Red
        Write-Host "请检查刚才弹出的 cmd 窗口中的日志（端口占用 / 依赖缺失等）。"
        Write-Host "按回车键退出 ..."
        $null = Read-Host
        exit 1
    }
    Write-Host "      服务已就绪!"
}

# ---- 6. 打开浏览器 ----
if ($SkipOpen) {
    Write-Host "[3/3] 已跳过打开浏览器（-SkipOpen）"
    exit 0
}
if (-not $browser) {
    Write-Host "错误：未找到 Edge/Chrome 浏览器。" -ForegroundColor Red
    exit 1
}

$browserName = if ($browser -match "msedge") { "Edge" } else { "Chrome" }
$browserRunning = @(Get-Process -Name "msedge","chrome" -ErrorAction SilentlyContinue).Count -gt 0
if ($browserRunning) {
    Write-Host "[3/3] $browserName 已在运行，打开新窗口: $serverUrl"
    Start-Process -FilePath $browser -ArgumentList "--new-window $serverUrl"
} else {
    Write-Host "[3/3] 启动 $browserName（自动加载启动器扩展）..."
    Start-Process -FilePath $browser -ArgumentList "--load-extension=`"$distPath`" --new-window $serverUrl"
}

Write-Host ""
Write-Host "完成！如果工具栏没有扩展图标："
Write-Host "  1) 点击工具栏右上角拼图图标"
Write-Host "  2) 找到「DeepSeek Harness 启动器」，点击图钉固定到工具栏"
Write-Host "  3) 若拼图菜单里也没有，说明本次会话未加载扩展："
Write-Host "     完全退出浏览器后，再双击本启动器打开即可"
