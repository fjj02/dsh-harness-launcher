/**
 * 弹出面板（点击工具栏图标）：显示服务状态，提供打开 / 侧边栏 / 刷新 / 复制启动命令等操作。
 */
import {
  DEFAULT_SERVER_URL,
  START_COMMAND,
  STORAGE_STATUS_KEY,
  STORAGE_URL_KEY,
  type RuntimeMessage,
  type ServerStatus,
} from "./constants";

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const statusText = $("statusText");
const detailText = $("detailText");
const urlText = $("urlText");
const offlineBox = $("offlineBox");
const openBtn = $("openBtn");
const sideBtn = $<HTMLButtonElement>("sideBtn");
const refreshBtn = $("refreshBtn");
const copyBtn = $("copyBtn");
const urlInput = $<HTMLInputElement>("urlInput");
const saveBtn = $("saveBtn");
const saveHint = $("saveHint");

async function getServerUrl(): Promise<string> {
  const stored = await chrome.storage.sync.get(STORAGE_URL_KEY);
  const value = stored[STORAGE_URL_KEY];
  return typeof value === "string" && value.trim() ? value.trim() : DEFAULT_SERVER_URL;
}

/** 渲染检测结果 */
function render(status: ServerStatus | null, pending: boolean): void {
  const url = status?.url ?? "";
  if (url) urlText.textContent = url;

  if (pending && !status) {
    statusText.textContent = "检测中…";
    statusText.className = "status pending";
    detailText.textContent = "正在请求服务…";
  } else if (status?.alive) {
    statusText.textContent = "运行中";
    statusText.className = "status ok";
    detailText.textContent = `HTTP ${status.httpStatus} · ${status.latencyMs} ms`;
    offlineBox.hidden = true;
  } else {
    statusText.textContent = "未运行";
    statusText.className = "status bad";
    detailText.textContent = status ? "连接失败" : "—";
    offlineBox.hidden = false;
  }
}

/** 向后台请求一次实时检测并渲染 */
function checkNow(): void {
  render(null, true);
  chrome.runtime.sendMessage({ type: "check" } satisfies RuntimeMessage, (resp) => {
    if (chrome.runtime.lastError) {
      render(null, false);
      return;
    }
    const result = resp as RuntimeMessage | undefined;
    if (result?.type === "check-result") render(result.status, false);
    else render(null, false);
  });
}

// ---- 初始化 ----
(async () => {
  // 不支持侧边栏的浏览器禁用该按钮
  if (!chrome.sidePanel?.open) {
    sideBtn.disabled = true;
    sideBtn.title = "当前浏览器不支持侧边栏（需 Chrome / Edge 114+）";
  }

  // 填充已保存的地址
  urlInput.value = await getServerUrl();

  // 优先展示最近一次检测结果，再立即刷新一次
  const stored = await chrome.storage.session.get(STORAGE_STATUS_KEY);
  const last = stored[STORAGE_STATUS_KEY] as ServerStatus | undefined;
  render(last ?? null, !last);
  checkNow();
})();

// ---- 事件 ----
openBtn.addEventListener("click", async () => {
  const url = await getServerUrl();
  await chrome.tabs.create({ url });
  window.close();
});

sideBtn.addEventListener("click", async () => {
  try {
    const win = await chrome.windows.getCurrent();
    if (win.id === undefined) throw new Error("无法获取当前窗口");
    await chrome.sidePanel.open({ windowId: win.id });
    window.close();
  } catch (err) {
    detailText.textContent = `侧边栏打开失败：${String(err)}`;
  }
});

refreshBtn.addEventListener("click", () => checkNow());

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(START_COMMAND);
  copyBtn.textContent = "已复制";
  window.setTimeout(() => {
    copyBtn.textContent = "复制";
  }, 1500);
});

saveBtn.addEventListener("click", async () => {
  const value = urlInput.value.trim();
  if (!value) {
    saveHint.textContent = "地址不能为空";
    return;
  }
  let normalized: string;
  try {
    normalized = new URL(value).toString().replace(/\/+$/, "");
  } catch {
    saveHint.textContent = "地址格式无效，示例：http://127.0.0.1:3080";
    return;
  }
  await chrome.storage.sync.set({ [STORAGE_URL_KEY]: normalized });
  urlInput.value = normalized;
  saveHint.textContent = "已保存，正在重新检测…";
  checkNow();
  window.setTimeout(() => {
    saveHint.textContent = "";
  }, 2000);
});
