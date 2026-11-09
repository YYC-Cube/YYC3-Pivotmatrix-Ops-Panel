// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/routes/audit.ts
// @Desc: 审计日志查询（分页）
// ============================================================

import { Hono } from "hono";
import { z } from "zod";
import { ApiError } from "../lib/http-error";
import { prisma } from "../lib/prisma";
import { ok, paginate } from "../lib/response";
import type { AppBindings } from "../middleware/auth";
import { requireAuth, requireRole } from "../middleware/auth";

export const auditRoutes = new Hono<AppBindings>();

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  action: z.string().trim().min(1).max(64).optional(),
});

auditRoutes.get("/", requireAuth, requireRole("ADMIN"), async (c) => {
  const parsed = querySchema.safeParse({
    page: c.req.query("page") ?? 1,
    pageSize: c.req.query("pageSize") ?? 20,
    action: c.req.query("action") || undefined,
  });
  if (!parsed.success) {
    throw ApiError.validation("审计查询参数非法", parsed.error.issues);
  }
  const { page, pageSize, action } = parsed.data;

  const where = action ? { action } : {};
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return ok(c, paginate(items, page, pageSize, total));
});
