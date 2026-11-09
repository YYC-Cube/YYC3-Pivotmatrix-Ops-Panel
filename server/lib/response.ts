// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/lib/response.ts
// @Desc: 统一响应结构与错误码定义
// ============================================================

import type { Context } from "hono";

/** 业务错误码：前端按码分支处理，禁止依赖文案 */
export const ErrorCode = {
  VALIDATION_FAILED: "PMO-400-001",
  UNAUTHORIZED: "PMO-401-001",
  INVALID_CREDENTIALS: "PMO-401-002",
  FORBIDDEN: "PMO-403-001",
  NOT_FOUND: "PMO-404-001",
  CONFLICT: "PMO-409-001",
  RATE_LIMITED: "PMO-429-001",
  DEPENDENCY_DOWN: "PMO-503-001",
  INTERNAL_ERROR: "PMO-500-001",
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ApiSuccess<T> {
  success: true;
  data: T;
  requestId: string;
  timestamp: string;
}

export interface ApiFailure {
  success: false;
  error: {
    code: ErrorCodeValue;
    message: string;
    details?: unknown;
  };
  requestId: string;
  timestamp: string;
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  items: T[];
  meta: PageMeta;
}

function requestIdOf(c: Context): string {
  return (c.get("requestId" as never) as string | undefined) ?? "unknown";
}

export function ok<T>(c: Context, data: T, status = 200): Response {
  const body: ApiSuccess<T> = {
    success: true,
    data,
    requestId: requestIdOf(c),
    timestamp: new Date().toISOString(),
  };
  return c.json(body, status as never);
}

export function fail(
  c: Context,
  code: ErrorCodeValue,
  message: string,
  status = 400,
  details?: unknown,
): Response {
  const body: ApiFailure = {
    success: false,
    error: { code, message, ...(details === undefined ? {} : { details }) },
    requestId: requestIdOf(c),
    timestamp: new Date().toISOString(),
  };
  return c.json(body, status as never);
}

export function paginate<T>(items: T[], page: number, pageSize: number, total: number): Paged<T> {
  return {
    items,
    meta: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}
