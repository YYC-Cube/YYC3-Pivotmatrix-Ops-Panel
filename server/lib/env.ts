// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/lib/env.ts
// @Desc: 服务端环境变量校验（Zod），禁止硬编码节点地址与凭证
// ============================================================

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

/**
 * 轻量 .env 加载：仅在变量缺失时填充，不覆盖部署环境注入的真实值
 * 依次尝试 .env.local → .env，均不存在时静默跳过
 */
function loadDotEnv(): void {
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) {
      continue;
    }
    for (const line of readFileSync(path, "utf-8").split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }
      const separator = trimmed.indexOf("=");
      if (separator <= 0) {
        continue;
      }
      const key = trimmed.slice(0, separator).trim();
      if (process.env[key] !== undefined) {
        continue;
      }
      const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, "");
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  /** PostgreSQL 15 主实例连接串（备实例由流复制承接，不在应用侧直连） */
  PMO_DB_URL: z
    .string()
    .min(1, "PMO_DB_URL 未配置")
    .startsWith("postgresql://", "PMO_DB_URL 必须为 postgresql:// 连接串"),

  /** Redis 7 连接串：缓存 / 会话 / 队列 */
  PMO_REDIS_URL: z.string().default("redis://127.0.0.1:6379/0"),

  /** 服务端口，默认与前端约定一致 */
  PMO_API_PORT: z.coerce.number().int().positive().default(3113),

  /** 允许跨域来源（逗号分隔），生产环境必须显式配置 */
  PMO_CORS_ORIGIN: z.string().default("http://localhost:3218"),

  /** 会话有效期（秒），默认 8 小时 */
  PMO_SESSION_TTL_SEC: z.coerce.number().int().positive().default(8 * 60 * 60),

  /** 节点列表缓存 TTL（秒），默认 15 秒 */
  PMO_NODES_CACHE_TTL_SEC: z.coerce.number().int().positive().default(15),
});

export type ServerEnv = z.infer<typeof envSchema>;

function loadEnv(): ServerEnv {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`[PMO] 环境变量校验失败 → ${detail}`);
  }
  return parsed.data;
}

export const env = loadEnv();

export const corsOrigins = env.PMO_CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
