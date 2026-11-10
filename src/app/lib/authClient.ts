/**
 * @file: authClient.ts
 * @description: 认证客户端 · 本地 Mock 模式 / 自研 API 模式（PG15 + Redis）
 * @author: YanYuCloudCube Team
 * @version: v1.1.0
 * @created: 2026-02-26
 * @updated: 2026-11-10
 * @status: active
 * @tags: [lib],[auth],[api]
 *
 * @brief: 认证客户端（替代原 Supabase 客户端）
 *
 * @details:
 * - local  ：纯前端 Mock，离线开发默认模式，支持 Ghost Mode
 * - server ：调用自研 Hono API（/api/v1/auth/*），会话令牌由服务端签发
 * - 会话统一存于 localStorage `yyc3_session`，结构为 AppSession
 *
 * @dependencies: 无第三方 SDK
 * @exports: auth, ghostSignIn, isGhostMode, AUTH_MODE
 */

import type { AppSession, AppUser } from "../types";

// ============================================================
// 环境与常量
// ============================================================

const env = import.meta.env;
const SESSION_KEY = "yyc3_session";
const GHOST_KEY = "yyc3_ghost";
const REQUEST_TIMEOUT_MS = 8000;

export type AuthMode = "local" | "server";

/** 鉴权模式：VITE_AUTH_MODE=server 时走自研 API，否则本地 Mock */
export const AUTH_MODE: AuthMode = env.VITE_AUTH_MODE === "server" ? "server" : "local";

/**
 * Ghost Mode 可用性
 * - local（Mock）模式：仅客户端会话，可用；可用 VITE_ENABLE_GHOST_MODE=false 关闭
 * - server 模式：存在真实鉴权边界，一律禁用，避免绕过认证
 */
export const GHOST_AVAILABLE: boolean =
  AUTH_MODE === "local" && env.VITE_ENABLE_GHOST_MODE !== "false";

const API_BASE = (env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export interface AuthError {
  message: string;
}

export interface AuthResult<T> {
  data: T;
  error: AuthError | null;
}

interface ServerLoginPayload {
  token: string;
  expiresAt: string;
  user: AppUser;
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string };
}

// ============================================================
// 本地 Mock 用户
// ============================================================

const MOCK_USERS: Record<string, { password: string; user: AppUser }> = {
  "admin@cloudpivot.local": {
    // Mock 模式的演示口令：允许通过 VITE_MOCK_ADMIN_PASSWORD 覆盖
    password: env.VITE_MOCK_ADMIN_PASSWORD || "admin123",
    user: { id: "usr-001", email: "admin@cloudpivot.local", role: "admin", name: "YYC Admin" },
  },
  "dev@cloudpivot.local": {
    password: env.VITE_MOCK_DEV_PASSWORD || "dev123",
    user: { id: "usr-002", email: "dev@cloudpivot.local", role: "developer", name: "YYC Developer" },
  },
};

/** 幽灵用户 · Ghost Mode — 无需凭证，全权限 */
const GHOST_USER: AppUser = {
  id: "ghost-000",
  email: "ghost@yyc3.local",
  role: "admin",
  name: "Ghost Operator",
};

// ============================================================
// 存储工具
// ============================================================

function readStoredSession(): AppSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }
    const session = JSON.parse(raw) as AppSession;
    if (!session?.token || Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function writeStoredSession(session: AppSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearStoredSession(): void {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(GHOST_KEY);
}

// ============================================================
// 自研 API 请求
// ============================================================

async function request<T>(
  path: string,
  init: RequestInit & { token?: string } = {},
): Promise<AuthResult<T | null>> {
  const { token, headers, ...rest } = init;
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
    const body = (await response.json()) as ApiEnvelope<T>;
    if (!response.ok || !body.success) {
      return { data: null, error: { message: body.error?.message ?? `请求失败（${response.status}）` } };
    }
    return { data: body.data ?? null, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "网络异常";
    return { data: null, error: { message } };
  }
}

// ============================================================
// 认证客户端
// ============================================================

function localSignIn(email: string, password: string): AuthResult<{ user: AppUser; session: AppSession } | null> {
  const entry = MOCK_USERS[email];
  if (!entry || !entry.password || entry.password !== password) {
    return { data: null, error: { message: "邮箱或密码不正确" } };
  }
  const session: AppSession = {
    user: entry.user,
    token: `local_token_${Date.now()}`,
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };
  writeStoredSession(session);
  return { data: { user: entry.user, session }, error: null };
}

async function serverSignIn(
  email: string,
  password: string,
): Promise<AuthResult<{ user: AppUser; session: AppSession } | null>> {
  const { data, error } = await request<ServerLoginPayload>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (error || !data) {
    return { data: null, error: error ?? { message: "登录失败" } };
  }
  const session: AppSession = {
    user: data.user,
    token: data.token,
    expiresAt: new Date(data.expiresAt).getTime(),
  };
  writeStoredSession(session);
  return { data: { user: data.user, session }, error: null };
}

export const auth = {
  /** 邮箱密码登录 */
  signInWithPassword: async ({ email, password }: { email: string; password: string }) =>
    AUTH_MODE === "server" ? serverSignIn(email, password) : localSignIn(email, password),

  /** 获取本地会话（过期自动清理） */
  getSession: async (): Promise<AuthResult<{ session: AppSession | null }>> => ({
    data: { session: readStoredSession() },
    error: null,
  }),

  /** 获取当前用户 */
  getUser: async (): Promise<AuthResult<{ user: AppUser | null }>> => {
    const session = readStoredSession();
    return { data: { user: session?.user ?? null }, error: null };
  },

  /** 登出：server 模式先吊销服务端会话，失败不影响本地清理 */
  signOut: async (): Promise<{ error: AuthError | null }> => {
    const session = readStoredSession();
    if (AUTH_MODE === "server" && session?.token) {
      await request("/api/v1/auth/logout", { method: "POST", token: session.token });
    }
    clearStoredSession();
    return { error: null };
  },

  /** 认证状态订阅（简化实现：挂载时回调一次当前状态） */
  onAuthStateChange: (callback: (event: string, session: AppSession | null) => void) => {
    const session = readStoredSession();
    callback(session ? "SIGNED_IN" : "SIGNED_OUT", session);
    return { data: { subscription: { unsubscribe: () => undefined } } };
  },

  /** 服务端会话校验（用于恢复会话时确认令牌仍有效） */
  verifySession: async (): Promise<boolean> => {
    if (AUTH_MODE !== "server") {
      return true;
    }
    const session = readStoredSession();
    if (!session) {
      return false;
    }
    const { error } = await request("/api/v1/auth/session", { token: session.token });
    if (error) {
      clearStoredSession();
      return false;
    }
    return true;
  },
};

/**
 * 幽灵登录 · Ghost Sign-In
 * 跳过认证流程，直接创建 admin 级本地会话
 * 仅在 local（Mock）鉴权模式可用，server 模式下拒绝，避免绕过真实认证边界
 */
export function ghostSignIn(): AppSession | null {
  if (!GHOST_AVAILABLE) {
    console.error(
      "[Auth] Ghost mode is unavailable: require VITE_AUTH_MODE=local and VITE_ENABLE_GHOST_MODE!=false",
    );
    return null;
  }
  const session: AppSession = {
    user: GHOST_USER,
    token: `ghost_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  };
  writeStoredSession(session);
  localStorage.setItem(GHOST_KEY, "1");
  return session;
}

/** 检查当前是否为幽灵模式 */
export function isGhostMode(): boolean {
  if (!GHOST_AVAILABLE) {
    return false;
  }
  return localStorage.getItem(GHOST_KEY) === "1";
}
