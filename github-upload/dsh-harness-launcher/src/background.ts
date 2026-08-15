/**
 * 后台 service worker：定时检测 Harness 服务健康状态，
 * 更新工具栏徽章（运行/停止），并响应 popup / sidepanel 的检测请求。
 */
import {
  DEFAULT_SERVER_URL,
  STORAGE_STATUS_KEY,
  STORAGE_URL_KEY,
  type RuntimeMessage,
  type ServerStatus,
} from "./constants";

/** 徽章轮询周期（分钟）。Chrome alarms 的最小周期为 0.5 分钟。 */
const POLL_PERIOD_MINUTES = 1;

/** 检测超时（毫秒） */
const CHECK_TIMEOUT_MS = 4000;

/** 读取用户配置的服务地址（未配置时用默认值） */
async function getServerUrl(): Promise<string> {
  const stored = await chrome.storage.sync.get(STORAGE_URL_KEY);
  const value = stored[STORAGE_URL_KEY];
  return typeof value === "string" && value.trim() ? value.trim() : DEFAULT_SERVER_URL;
}

/**
 * 检测指定地址上的服务是否可达。
 * 只要端口上有任意 HTTP 响应（即使 401/404），都视为“服务在运行”。
 */
async function checkServer(url: string): Promise<ServerStatus> {
  const startedAt = performance.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    return {
      alive: true,
      httpStatus: res.status,
      latencyMs: Math.round(performance.now() - startedAt),
      checkedAt: Date.now(),
      url,
    };
  } catch {
    return {
      alive: false,
      httpStatus: null,
      latencyMs: Math.round(performance.now() - startedAt),
      checkedAt: Date.now(),
      url,
    };
  }
}

/** 把检测结果写入徽章与 session 存储 */
async function applyStatus(status: ServerStatus): Promise<void> {
  await chrome.action.setBadgeText({ text: status.alive ? "运行" : "停止" });
  await chrome.action.setBadgeBackgroundColor({
    color: status.alive ? "#16a34a" : "#dc2626",
  });
  await chrome.storage.session.set({ [STORAGE_STATUS_KEY]: status });
}

/** 执行一次完整检测并更新 UI 状态 */
async function refresh(): Promise<ServerStatus> {
  const url = await getServerUrl();
  const status = await checkServer(url);
  await applyStatus(status);
  return status;
}

// 安装 / 浏览器启动时：注册轮询并立即检测一次
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("dsh-health", { periodInMinutes: POLL_PERIOD_MINUTES });
  void refresh();
});

chrome.runtime.onStartup.addListener(() => {
  void refresh();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "dsh-health") void refresh();
});

// popup / sidepanel 请求实时检测
chrome.runtime.onMessage.addListener(
  (message: RuntimeMessage, _sender, sendResponse) => {
    if (message?.type === "check") {
      refresh()
        .then((status) => sendResponse({ type: "check-result", status }))
        .catch(() => sendResponse({ type: "check-result", status: null }));
      return true; // 异步响应，保持消息通道开放
    }
    return undefined;
  },
);

// 用户修改服务地址后立即重新检测
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes[STORAGE_URL_KEY]) void refresh();
});
