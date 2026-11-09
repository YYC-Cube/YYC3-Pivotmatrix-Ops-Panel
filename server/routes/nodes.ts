// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/routes/nodes.ts
// @Desc: 节点路由：列表（缓存旁路）/ 详情 / 心跳上报
// ============================================================

import { Hono } from "hono";
import { z } from "zod";
import { env } from "../lib/env";
import { ApiError } from "../lib/http-error";
import { prisma } from "../lib/prisma";
import { CacheKeys, cacheDel, cacheGet, cacheSet } from "../lib/redis";
import { ok } from "../lib/response";
import type { AppBindings } from "../middleware/auth";
import { requireAuth, requireRole } from "../middleware/auth";

export const nodeRoutes = new Hono<AppBindings>();

const listQuery = z.object({
  role: z.enum(["CONTROL", "STORAGE", "INFERENCE", "GATEWAY", "TEST"]).optional(),
  status: z.enum(["ONLINE", "DEGRADED", "OFFLINE", "MAINTENANCE"]).optional(),
});

nodeRoutes.get("/", requireAuth, async (c) => {
  const parsed = listQuery.safeParse({
    role: c.req.query("role") || undefined,
    status: c.req.query("status") || undefined,
  });
  if (!parsed.success) {
    throw ApiError.validation("节点查询参数非法", parsed.error.issues);
  }
  const { role, status } = parsed.data;
  const cacheable = !role && !status;

  if (cacheable) {
    const cached = await cacheGet<unknown[]>(CacheKeys.nodeList());
    if (cached) {
      return ok(c, cached);
    }
  }

  const nodes = await prisma.node.findMany({
    where: { ...(role ? { role } : {}), ...(status ? { status } : {}) },
    orderBy: { code: "asc" },
  });

  if (cacheable) {
    await cacheSet(CacheKeys.nodeList(), nodes, env.PMO_NODES_CACHE_TTL_SEC);
  }
  return ok(c, nodes);
});

nodeRoutes.get("/:code", requireAuth, async (c) => {
  const node = await prisma.node.findUnique({ where: { code: c.req.param("code") } });
  if (!node) {
    throw ApiError.notFound("节点不存在");
  }
  return ok(c, node);
});

const heartbeatSchema = z.object({
  gpuUtil: z.number().min(0).max(100).optional(),
  memUtil: z.number().min(0).max(100).optional(),
  tempCelsius: z.number().min(-20).max(150).optional(),
  status: z.enum(["ONLINE", "DEGRADED", "OFFLINE", "MAINTENANCE"]).optional(),
});

/** 心跳上报：幂等（同一节点重复上报只更新最新值） */
nodeRoutes.post("/:code/heartbeat", requireAuth, requireRole("ADMIN"), async (c) => {
  const parsed = heartbeatSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    throw ApiError.validation("心跳参数校验失败", parsed.error.issues);
  }
  const code = c.req.param("code");

  const exists = await prisma.node.findUnique({ where: { code }, select: { id: true } });
  if (!exists) {
    throw ApiError.notFound("节点未纳管，请先在节点清单中登记");
  }

  const node = await prisma.node.update({
    where: { code },
    data: {
      ...parsed.data,
      lastSeenAt: new Date(),
    },
  });
  await cacheDel(CacheKeys.nodeList());
  return ok(c, node);
});
