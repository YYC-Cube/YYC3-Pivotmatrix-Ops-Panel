/**
 * @file: i18nEngineBridge.ts
 * @description: Intelli-Matrix 现有 i18n 字典 → @yyc3/i18n-core I18nEngine 桥接层
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-07-24
 * @updated: 2026-07-24
 * @status: active
 * @tags: [i18n],[bridge],[adapter]
 *
 * @details:
 * - 在不破坏 Intelli-Matrix 现有 i18n 字典结构的前提下，将其包装为
 *   @yyc3/i18n-core 的 I18nEngine 实例
 * - 为 @yyc3/ai-assistant 共用包提供统一 i18n 引擎
 * - 支持后续渐进迁移：逐步把 zh-CN/en-US 字典注册到 i18n-core 命名空间
 *
 * @architecture:
 *   Intelli-Matrix zhCN/enUS 字典
 *           ↓ 包装
 *   I18nEngine (来自 @yyc3/i18n-core)
 *           ↓ createI18nCoreAdapter
 *   AIAssistantI18nEngine (共用包接受的接口)
 *           ↓ 注入
 *   <AIAssistant i18nEngine={...} />
 */

import { enUS, zhCN } from "../i18n";

// 使用动态导入避免硬依赖 i18n-core 的运行时（构建期可选）
// 当 Intelli-Matrix 完成 pnpm install 后，下列 import 会成功
type AnyDict = Record<string, unknown>;

/**
 * 将 Intelli-Matrix 现有 i18n 字典扁平化为 i18n-core 兼容的 key 路径
 * 例如：{ common: { loading: "加载中..." } } → { "common.loading": "加载中..." }
 */
function flattenDict(dict: AnyDict, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(dict)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      result[path] = value;
    } else if (value && typeof value === "object") {
      Object.assign(result, flattenDict(value as AnyDict, path));
    }
  }
  return result;
}

// 扁平化 Intelli-Matrix 现有字典
const flatZhCN = flattenDict(zhCN as AnyDict);
const flatEnUS = flattenDict(enUS as AnyDict);

/**
 * 当前活跃 locale — 单例
 * 初始值：尝试从 localStorage 读取，否则使用浏览器语言或默认 zh-CN
 */
let currentLocale: string = (() => {
  if (typeof localStorage !== "undefined") {
    const saved = localStorage.getItem("yyc3_locale");
    if (saved === "zh-CN" || saved === "en-US") { return saved; }
  }
  if (typeof navigator !== "undefined" && navigator.language.startsWith("en")) {
    return "en-US";
  }
  return "zh-CN";
})();

type LocaleListener = (locale: string) => void;
const listeners = new Set<LocaleListener>();

/**
 * Intelli-Matrix 兼容 i18n-core 接口的最小引擎
 *
 * 实现 AIAssistantI18nEngine 契约：
 * - locale: 当前 locale
 * - t(key, vars): 翻译函数（支持 {var} 占位符）
 * - subscribe(listener): 订阅 locale 变更
 */
export const i18nEngineBridge = {
  get locale() {
    return currentLocale;
  },

  t(key: string, vars?: Record<string, string | number>): string {
    const dict = currentLocale === "en-US" ? flatEnUS : flatZhCN;

    // key 映射：ai-assistant 使用 "settings.*" 但 Intelli-Matrix 字典中
    // 存储在 "aiAssistantSettings.*"（避免与现有 settings.* 冲突）
    const mappedKey = key.startsWith("settings.")
      ? `aiAssistantSettings.${key.slice(9)}`
      : key;

    let raw = dict[mappedKey];
    if (raw === undefined) {
      // 找不到时返回 key 本身（让 ai-assistant 内置字典接管）
      return key;
    }
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        raw = raw.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return raw;
  },

  subscribe(listener: LocaleListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  /**
   * 切换 locale（非 I18nEngine 接口，但共用包外部可调用）
   */
  setLocale(locale: string): void {
    if (locale !== currentLocale) {
      currentLocale = locale;
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("yyc3_locale", locale);
      }
      listeners.forEach((l) => l(locale));
    }
  }
};

/**
 * 用于直接注入 @yyc3/ai-assistant 共用包
 * 自动桥接 Intelli-Matrix 现有字典，让 AIAssistant 浮窗自动跟随全局语言切换
 */
export type { LocaleListener };
