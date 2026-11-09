// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/index.ts
// @Desc: Hono 轻量服务网关：统一响应 / 鉴权 / CORS / 健康检查 / 优雅停机
// ============================================================

import { randomUUID } from "node:crypto";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { corsOrigins, env } from "./lib/env";
import { ApiError } from "./lib/http-error";
import { pingDatabase, prisma } from "./lib/prisma";
import { closeRedis, pingRedis } from "./lib/redis";
import { ErrorCode, fail, ok } from "./lib/response";
import type { AppBindings } from "./middleware/auth";
import { auditRoutes } from "./routes/audit";
import { authRoutes } from "./routes/auth";
import { nodeRoutes } from "./routes/nodes";

const app = new Hono<AppBindings>();

// ── 请求标识：贯穿日志与错误响应，便于链路排查 ──
app.use("*", async (c, next) => {
  c.set("requestId", c.req.header("x-request-id") ?? randomUUID());
  c.header("x-request-id", c.get("requestId"));
  await next();
});

app.use("*", logger());
app.use(
  "/api/*",
  cors({
    origin: (origin) => (corsOrigins.includes(origin) ? origin : corsOrigins[0]),
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    exposeHeaders: ["X-Request-Id"],
    maxAge: 600,
  }),
);

// ── 健康检查：数据库不可用返回 503；Redis 不可用降级为 degraded ──
app.get("/healthz", async (c) => {
  const [db, redis] = await Promise.all([pingDatabase(), pingRedis()]);
  if (!db) {
    return fail(c, ErrorCode.DEPENDENCY_DOWN, "PostgreSQL 不可用", 503, { database: false, redis });
  }
  return ok(c, {
    status: redis ? "ok" : "degraded",
    database: db,
    redis,
    uptimeSec: Math.round(process.uptime()),
    version: process.env.npm_package_version ?? "3.6.0",
  });
});

app.route("/api/v1/auth", authRoutes);
app.route("/api/v1/nodes", nodeRoutes);
app.route("/api/v1/audit", auditRoutes);

app.notFound((c) => fail(c, ErrorCode.NOT_FOUND, "接口不存在", 404));

app.onError((error, c) => {
  if (error instanceof ApiError) {
    return fail(c, error.code, error.message, error.status, error.details);
  }
  console.error(`[PMO][${c.get("requestId")}]`, error);
  return fail(c, ErrorCode.INTERNAL_ERROR, "服务内部错误", 500);
});

const server = serve({ fetch: app.fetch, port: env.PMO_API_PORT }, (info) => {
  console.log(`[PMO] 言语云枢·智能矩阵 API 已启动 → http://127.0.0.1:${info.port}`);
  console.log(`[PMO] 环境=${env.NODE_ENV} · 允许来源=${corsOrigins.join(", ")}`);
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[PMO] 收到 ${signal}，开始优雅停机`);
  server.close();
  await Promise.allSettled([prisma.$disconnect(), closeRedis()]);
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

export default app;
