// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: server/lib/crypto.ts
// @Desc: 口令散列（scrypt）与会话令牌生成 / 指纹
// ============================================================

import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb);

const KEY_LEN = 64;
const SALT_LEN = 16;
const PREFIX = "scrypt";

/** 生成 `scrypt$<salt>$<hash>` 格式的口令散列 */
export async function hashPassword(plain: string): Promise<string> {
  const salt = randomBytes(SALT_LEN).toString("hex");
  const derived = (await scrypt(plain, salt, KEY_LEN)) as Buffer;
  return `${PREFIX}$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  const [prefix, salt, hash] = stored.split("$");
  if (prefix !== PREFIX || !salt || !hash) {
    return false;
  }
  const derived = (await scrypt(plain, salt, KEY_LEN)) as Buffer;
  const expected = Buffer.from(hash, "hex");
  if (expected.length !== derived.length) {
    return false;
  }
  return timingSafeEqual(derived, expected);
}

/** 会话令牌：32 字节随机十六进制，仅返回给客户端一次 */
export function createSessionToken(): string {
  return randomBytes(32).toString("hex");
}

/** 令牌指纹：数据库与 Redis 只存 sha256，避免明文泄露 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
