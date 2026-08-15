/**
 * 扩展内共享的常量与类型定义。
 */

/** 默认的 DeepSeek Harness Web 服务地址 */
export const DEFAULT_SERVER_URL = "http://127.0.0.1:3080";

/** 在终端启动 Harness 服务的命令 */
export const START_COMMAND = "dsh web";

/** 服务地址的存储键（chrome.storage.sync） */
export const STORAGE_URL_KEY = "serverUrl";

/** 最近一次检测结果的存储键（chrome.storage.session） */
export const STORAGE_STATUS_KEY = "serverStatus";

/** 一次服务健康检测的结果 */
export interface ServerStatus {
  /** 服务是否可达（端口上有 HTTP 响应即视为可达） */
  alive: boolean;
  /** HTTP 状态码；不可达时为 null */
  httpStatus: number | null;
  /** 检测耗时（毫秒） */
  latencyMs: number;
  /** 检测完成时间戳 */
  checkedAt: number;
  /** 被检测的地址 */
  url: string;
}

/** popup / sidepanel 与后台 service worker 之间的消息 */
export type RuntimeMessage =
  | { type: "check" }
  | { type: "check-result"; status: ServerStatus | null };
