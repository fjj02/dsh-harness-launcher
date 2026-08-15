/**
 * 侧边栏页面：内嵌 iframe 打开 Harness Web 界面，提供刷新 / 新标签页打开 / 复制启动命令。
 */
import {
  DEFAULT_SERVER_URL,
  START_COMMAND,
  STORAGE_STATUS_KEY,
  STORAGE_URL_KEY,
  type RuntimeMessage,
  type ServerStatus,
} from "./constants";

const frame = document.getElementById("frame") as HTMLIFrameElement;
const barStatus = document.getElementById("barStatus") as HTMLSpanElement;
const offline = document.getElementById("offline") as HTMLDivElement;
const reloadBtn = document.getElementById("reloadBtn") as HTMLButtonElement;
const openTabBtn = document.getElementById("openTabBtn") as HTMLButtonElement;
const copyCmdBtn = document.getElementById("copyCmdBtn") as HTMLButtonElement;

async function getServerUrl(): Promise<string> {
  const stored = await chrome.storage.sync.get(STORAGE_URL_KEY);
  const value = stored[STORAGE_URL_KEY];
  return typeof value === "string" && value.trim() ? value.trim() : DEFAULT_SERVER_URL;
}

/** 在 iframe 中加载目标地址 */
async function loadFrame(): Promise<void> {
  const url = await getServerUrl();
  frame.src = url;
}

/** 根据最近状态显示指示点与离线提示 */
function render(status: ServerStatus | null): void {
  if (status?.alive) {
    barStatus.className = "dot ok";
    barStatus.title = "服务运行中";
    offline.hidden = true;
    frame.hidden = false;
  } else {
    barStatus.className = "dot bad";
    barStatus.title = "服务未运行";
    offline.hidden = false;
    frame.hidden = true;
  }
}

/** 触发一次实时检测并刷新状态显示 */
function checkNow(): void {
  chrome.runtime.sendMessage({ type: "check" } satisfies RuntimeMessage, (resp) => {
    const result = resp as RuntimeMessage | undefined;
    const status = result?.type === "check-result" ? result.status : null;
    render(status);
    if (status?.alive) void loadFrame();
  });
}

// ---- 初始化 ----
(async () => {
  const stored = await chrome.storage.session.get(STORAGE_STATUS_KEY);
  render((stored[STORAGE_STATUS_KEY] as ServerStatus | undefined) ?? null);
  checkNow();
})();

// ---- 事件 ----
reloadBtn.addEventListener("click", () => {
  checkNow();
  void loadFrame();
});

openTabBtn.addEventListener("click", async () => {
  await chrome.tabs.create({ url: await getServerUrl() });
});

copyCmdBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(START_COMMAND);
  copyCmdBtn.textContent = "已复制";
  window.setTimeout(() => {
    copyCmdBtn.textContent = "复制启动命令";
  }, 1500);
});

// 服务地址变化时自动刷新
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes[STORAGE_URL_KEY]) checkNow();
});

// 后台状态更新时同步指示点
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "session" && changes[STORAGE_STATUS_KEY]) {
    render(changes[STORAGE_STATUS_KEY].newValue as ServerStatus | null);
  }
});
