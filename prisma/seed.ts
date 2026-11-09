// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: prisma/seed.ts
// @Desc: 种子数据：节点矩阵 + 管理员账号（口令从环境变量注入）
// ============================================================

import { PrismaClient } from "@prisma/client";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb);
const prisma = new PrismaClient();

async function hashPassword(plain: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(plain, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

/** 节点清单与团队硬件矩阵一一对应，禁止写入 Tailscale IP */
const NODES = [
  { code: "yyc3-22", name: "MacBook M4 Max 开发主控", role: "CONTROL" as const },
  { code: "yyc3-45", name: "NAS F4-423 存储与网关", role: "STORAGE" as const },
  { code: "yyc3-n1", name: "DGX Blackwell 推理节点 1", role: "INFERENCE" as const },
  { code: "yyc3-n2", name: "DGX Blackwell 推理节点 2", role: "INFERENCE" as const },
  { code: "yyc3-33", name: "ECS 北京 公网入口", role: "GATEWAY" as const },
  { code: "yyc3-77", name: "iMac M4 兼容性测试", role: "TEST" as const },
  { code: "yyc3-66", name: "Windows 灾备演练", role: "TEST" as const },
];

async function main(): Promise<void> {
  for (const node of NODES) {
    await prisma.node.upsert({
      where: { code: node.code },
      update: { name: node.name, role: node.role },
      create: { ...node, status: "OFFLINE" },
    });
  }
  console.log(`[PMO][seed] 节点清单已同步：${NODES.length} 个`);

  const email = process.env.PMO_SEED_ADMIN_EMAIL;
  const password = process.env.PMO_SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn(
      "[PMO][seed] 未提供 PMO_SEED_ADMIN_EMAIL / PMO_SEED_ADMIN_PASSWORD，跳过管理员创建",
    );
    return;
  }
  if (password.length < 8) {
    throw new Error("[PMO][seed] 管理员初始口令至少 8 位");
  }

  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: {},
    create: {
      email: email.toLowerCase(),
      name: "YYC³ Admin",
      role: "ADMIN",
      passwordHash: await hashPassword(password),
    },
  });
  console.log(`[PMO][seed] 管理员账号就绪：${email}`);
}

main()
  .catch((error) => {
    console.error("[PMO][seed] 失败", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
