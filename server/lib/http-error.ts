// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/lib/http-error.ts
// @Desc: 业务异常，携带统一错误码与 HTTP 状态
// ============================================================

import type { ErrorCodeValue } from "./response";
import { ErrorCode } from "./response";

export class ApiError extends Error {
  readonly code: ErrorCodeValue;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCodeValue, message: string, status = 400, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }

  static unauthorized(message = "未登录或会话已失效"): ApiError {
    return new ApiError(ErrorCode.UNAUTHORIZED, message, 401);
  }

  static forbidden(message = "角色权限不足"): ApiError {
    return new ApiError(ErrorCode.FORBIDDEN, message, 403);
  }

  static notFound(message = "资源不存在"): ApiError {
    return new ApiError(ErrorCode.NOT_FOUND, message, 404);
  }

  static validation(message = "参数校验失败", details?: unknown): ApiError {
    return new ApiError(ErrorCode.VALIDATION_FAILED, message, 400, details);
  }

  static dependencyDown(message = "依赖服务不可用"): ApiError {
    return new ApiError(ErrorCode.DEPENDENCY_DOWN, message, 503);
  }
}
