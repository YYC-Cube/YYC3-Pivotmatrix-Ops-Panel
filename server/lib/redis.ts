// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/lib/redis.ts
// @Desc: Redis 7 客户端：会话存储 + 列表缓存（缓存旁路，故障降级到 PG）
// ============================================================

import Redis from "ioredis";
import { env } from "./env";

let client: Redis | null = null;

export function getRedis(): Redis {
  if (!client) {
    client = new Redis(env.PMO_REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      connectTimeout: 3000,
    });
    client.on("error", (error: Error) => {
      // 缓存层故障不阻断主链路，仅记录
      console.warn("[PMO][redis]", error.message);
    });
  }
  return client;
}

export async function pingRedis(): Promise<boolean> {
  try {
    const redis = getRedis();
    if (redis.status === "wait" || redis.status === "end") {
      await redis.connect();
    }
    const pong = await redis.ping();
    return pong === "PONG";
  } catch {
    return false;
  }
}

/**
 * 缓存旁路读取：命中返回对象，未命中或 Redis 异常返回 null（由调用方回源）
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSec: number): Promise<void> {
  try {
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    await redis.set(key, JSON.stringify(value), "EX", ttlSec);
  } catch {
    // 写缓存失败不影响业务
  }
}

export async function cacheDel(key: string): Promise<void> {
  try {
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    await redis.del(key);
  } catch {
    // 忽略
  }
}

/**
 * 固定窗口限流计数：返回当前窗口计数；Redis 不可用时返回 null（调用方放行）
 */
export async function incrementWithTtl(key: string, windowSec: number): Promise<number | null> {
  try {
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, windowSec);
    }
    return count;
  } catch {
    return null;
  }
}

export async function closeRedis(): Promise<void> {
  if (client) {
    await client.quit().catch(() => undefined);
    client = null;
  }
}

/** 缓存键命名：pmo:<domain>:<scope> */
export const CacheKeys = {
  session: (tokenHash: string) => `pmo:session:${tokenHash}`,
  nodeList: () => "pmo:nodes:list",
} as const;
