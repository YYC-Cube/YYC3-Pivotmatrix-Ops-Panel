// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/middleware/auth.ts
// @Desc: Bearer 会话校验：Redis 优先，回源 PostgreSQL
// ============================================================

import type { MiddlewareHandler } from "hono";
import { ApiError } from "../lib/http-error";
import { hashToken } from "../lib/crypto";
import { prisma } from "../lib/prisma";
import { CacheKeys, cacheGet, cacheDel } from "../lib/redis";

export interface Actor {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "DEVELOPER";
}

interface CachedSession {
  sessionId: string;
  expiresAt: number;
  actor: Actor;
}

export type AppBindings = {
  Variables: {
    requestId: string;
    actor: Actor;
  };
};

function readBearer(header: string | undefined): string {
  if (!header || !header.startsWith("Bearer ")) {
    throw ApiError.unauthorized("缺少 Bearer 令牌");
  }
  const token = header.slice("Bearer ".length).trim();
  if (token.length < 32) {
    throw ApiError.unauthorized("令牌格式非法");
  }
  return token;
}

export const requireAuth: MiddlewareHandler<AppBindings> = async (c, next) => {
  const token = readBearer(c.req.header("authorization"));
  const tokenHash = hashToken(token);

  const cached = await cacheGet<CachedSession>(CacheKeys.session(tokenHash));
  if (cached) {
    if (cached.expiresAt <= Date.now()) {
      await cacheDel(CacheKeys.session(tokenHash));
      throw ApiError.unauthorized("会话已过期");
    }
    c.set("actor", cached.actor);
    await next();
    return;
  }

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session || session.expiresAt.getTime() <= Date.now()) {
    throw ApiError.unauthorized("会话不存在或已过期");
  }
  if (session.user.status !== "ACTIVE") {
    throw ApiError.forbidden("账号已被禁用");
  }

  const actor: Actor = {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
  };
  c.set("actor", actor);
  await next();
};

export function requireRole(role: Actor["role"]): MiddlewareHandler<AppBindings> {
  return async (c, next) => {
    const actor = c.get("actor");
    if (actor.role !== role) {
      throw ApiError.forbidden(`需要 ${role} 角色`);
    }
    await next();
  };
}
