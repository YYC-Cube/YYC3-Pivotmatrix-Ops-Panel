// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/routes/auth.ts
// @Desc: 认证路由：登录 / 会话查询 / 登出
// ============================================================

import { Hono } from "hono";
import { z } from "zod";
import { createSessionToken, hashPassword, hashToken, verifyPassword } from "../lib/crypto";
import { env } from "../lib/env";
import { ApiError } from "../lib/http-error";
import { prisma } from "../lib/prisma";
import { CacheKeys, cacheSet, cacheDel, incrementWithTtl } from "../lib/redis";
import { ErrorCode, ok } from "../lib/response";
import type { AppBindings } from "../middleware/auth";
import { requireAuth } from "../middleware/auth";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("邮箱格式不正确"),
  password: z.string().min(8, "密码至少 8 位").max(128, "密码过长"),
});

const LOGIN_WINDOW_SEC = 60;
const LOGIN_MAX_ATTEMPTS = 10;

export const authRoutes = new Hono<AppBindings>();

authRoutes.post("/login", async (c) => {
  const parsed = loginSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    throw ApiError.validation("登录参数校验失败", parsed.error.issues);
  }
  const { email, password } = parsed.data;

  const attempts = await incrementWithTtl(`pmo:ratelimit:login:${email}`, LOGIN_WINDOW_SEC);
  if (attempts !== null && attempts > LOGIN_MAX_ATTEMPTS) {
    throw new ApiError(ErrorCode.RATE_LIMITED, "登录尝试过于频繁，请稍后再试", 429);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordOk = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !passwordOk) {
    await prisma.auditLog.create({
      data: {
        action: "auth.login.failed",
        resource: `user:${email}`,
        ip: c.req.header("x-forwarded-for") ?? null,
        detail: { reason: "invalid_credentials" },
      },
    });
    throw new ApiError(ErrorCode.INVALID_CREDENTIALS, "邮箱或密码不正确", 401);
  }
  if (user.status !== "ACTIVE") {
    throw ApiError.forbidden("账号已被禁用，请联系管理员");
  }

  const token = createSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + env.PMO_SESSION_TTL_SEC * 1000);

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash,
      userAgent: c.req.header("user-agent") ?? null,
      expiresAt,
    },
  });

  const actor = { id: user.id, email: user.email, name: user.name, role: user.role };
  await cacheSet(
    CacheKeys.session(tokenHash),
    { sessionId: session.id, expiresAt: expiresAt.getTime(), actor },
    env.PMO_SESSION_TTL_SEC,
  );
  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "auth.login.success",
      resource: `user:${user.email}`,
      ip: c.req.header("x-forwarded-for") ?? null,
    },
  });

  return ok(c, { token, expiresAt: expiresAt.toISOString(), user: actor });
});

authRoutes.get("/session", requireAuth, async (c) => {
  return ok(c, { user: c.get("actor") });
});

authRoutes.post("/logout", requireAuth, async (c) => {
  const header = c.req.header("authorization") ?? "";
  const token = header.slice("Bearer ".length).trim();
  const tokenHash = hashToken(token);
  const actor = c.get("actor");

  await prisma.session.deleteMany({ where: { tokenHash } });
  await cacheDel(CacheKeys.session(tokenHash));
  await prisma.auditLog.create({
    data: { actorId: actor.id, action: "auth.logout", resource: `user:${actor.email}` },
  });

  return ok(c, { loggedOut: true });
});

/**
 * 管理员创建账号（一次性引导用；生产环境应通过密钥管理系统下发初始口令）
 */
authRoutes.post("/users", requireAuth, async (c) => {
  const actor = c.get("actor");
  if (actor.role !== "ADMIN") {
    throw ApiError.forbidden("仅管理员可创建账号");
  }
  const schema = z.object({
    email: z.string().trim().toLowerCase().email(),
    name: z.string().min(1).max(64),
    password: z.string().min(8).max(128),
    role: z.enum(["ADMIN", "DEVELOPER"]).default("DEVELOPER"),
  });
  const parsed = schema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    throw ApiError.validation("账号参数校验失败", parsed.error.issues);
  }
  const { email, name, password, role } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    throw new ApiError(ErrorCode.CONFLICT, "邮箱已被占用", 409);
  }

  const created = await prisma.user.create({
    data: { email, name, passwordHash: await hashPassword(password), role },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  await prisma.auditLog.create({
    data: { actorId: actor.id, action: "user.create", resource: `user:${email}`, detail: { role } },
  });

  return ok(c, created, 201);
});
