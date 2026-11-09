#!/usr/bin/env node
// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @File: scripts/pmo-cli.mjs
// @Desc: 言语云枢·智能矩阵统一运维 CLI（无第三方依赖）
// ============================================================

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const NODES = ["yyc3-22", "yyc3-45", "yyc3-33", "yyc3-n1", "yyc3-n2", "yyc3-77", "yyc3-66"];
const DEFAULT_HEALTH_URL = "https://ops.yyc3.top/healthz";

function readVersion() {
  try {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf-8"));
    return pkg.version ?? "unknown";
  } catch {
    return "unknown";
  }
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.error) {
    console.error(`[pmo] 无法执行 ${command}：${result.error.message}`);
    process.exit(1);
  }
  process.exitCode = result.status ?? 1;
  return result.status ?? 1;
}

function requireEnv(keys) {
  const missing = keys.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[pmo] 缺少环境变量：${missing.join(", ")}`);
    console.error("[pmo] 请在 .env.local 或部署节点环境中注入，禁止硬编码。");
    process.exit(1);
  }
}

function assertNode(node) {
  if (!NODES.includes(node)) {
    console.error(`[pmo] 未知节点：${node}`);
    console.error(`[pmo] 可用节点：${NODES.join(", ")}`);
    process.exit(1);
  }
}

function sshTarget(node) {
  const user = process.env.PMO_DEPLOY_USER;
  if (!user) {
    console.error("[pmo] 缺少 PMO_DEPLOY_USER（部署账号），请在环境中注入。");
    process.exit(1);
  }
  return `${user}@${node}`;
}

function sshArgs(node) {
  const args = ["-o", "BatchMode=yes", "-o", "ConnectTimeout=10"];
  if (process.env.PMO_SSH_KEY) {
    args.push("-i", process.env.PMO_SSH_KEY);
  }
  args.push(sshTarget(node));
  return args;
}

const help = `
言语云枢·智能矩阵（YYC³ PivotMatrix Ops）运维 CLI v${readVersion()}

用法：
  pmo <command> [options]

命令：
  doctor                     环境自检（Node / pnpm / git / 环境变量 / 端口）
  dev                        启动前端开发服务器（3218）
  build                      生产构建
  test [args...]             运行单元测试
  lint                        ESLint 检查
  type-check                  TypeScript 严格模式检查
  db <generate|migrate|seed|studio>
                             数据库工具（Prisma + PostgreSQL 15）
  server                     启动自研 API 服务（Hono）
  ssh <node> [-- cmd...]     连接部署节点（节点名走 Tailscale MagicDNS）
  deploy <node>              RSYNC 同步 dist/ 至目标节点
  health [url]               健康检查 /healthz
  version                    显示版本
  help                       显示帮助

环境变量：
  PMO_DEPLOY_USER            部署账号（必填，用于 ssh/rsync）
  PMO_DEPLOY_PATH            目标节点发布目录（deploy 必填）
  PMO_SSH_KEY                SSH 私钥路径（可选）
  PMO_HEALTH_URL             健康检查地址（默认 ${DEFAULT_HEALTH_URL}）
`;

const [command, ...rest] = process.argv.slice(2);

switch (command) {
  case "doctor": {
    const checks = [
      ["node", ["-v"]],
      ["pnpm", ["-v"]],
      ["git", ["--version"]],
    ];
    for (const [bin, args] of checks) {
      const result = spawnSync(bin, args, { encoding: "utf-8" });
      console.log(
        result.status === 0
          ? `✅ ${bin}: ${result.stdout.trim()}`
          : `❌ ${bin}: 未安装或不可用`,
      );
    }
    const envKeys = ["PMO_DB_URL", "PMO_REDIS_URL", "PMO_DEPLOY_USER", "PMO_DEPLOY_PATH"];
    for (const key of envKeys) {
      console.log(process.env[key] ? `✅ ${key} 已配置` : `⚠️  ${key} 未配置`);
    }
    break;
  }

  case "dev":
    run("pnpm", ["dev"]);
    break;

  case "build":
    run("pnpm", ["build"]);
    break;

  case "test":
    run("pnpm", ["exec", "vitest", "--run", ...rest]);
    break;

  case "lint":
    run("pnpm", ["lint"]);
    break;

  case "type-check":
    run("pnpm", ["type-check"]);
    break;

  case "server":
    run("pnpm", ["server:start"]);
    break;

  case "db": {
    const action = rest[0];
    const map = {
      generate: ["prisma", "generate"],
      migrate: ["prisma", "migrate", "deploy"],
      "migrate:dev": ["prisma", "migrate", "dev"],
      seed: ["exec", "tsx", "prisma/seed.ts"],
      studio: ["prisma", "studio"],
    };
    const args = map[action];
    if (!args) {
      console.error("[pmo] 用法：pmo db <generate|migrate|migrate:dev|seed|studio>");
      process.exit(1);
    }
    run("pnpm", args);
    break;
  }

  case "ssh": {
    const [node, ...passthrough] = rest;
    assertNode(node);
    const separator = passthrough.indexOf("--");
    const remoteCommand = separator >= 0 ? passthrough.slice(separator + 1) : [];
    const status = run("ssh", [...sshArgs(node), ...remoteCommand]);
    process.exitCode = status;
    break;
  }

  case "deploy": {
    const node = rest[0];
    assertNode(node);
    requireEnv(["PMO_DEPLOY_USER", "PMO_DEPLOY_PATH"]);
    const target = `${sshTarget(node)}:${process.env.PMO_DEPLOY_PATH}/`;
    console.log(`[pmo] 同步 dist/ → ${target}`);
    const status = run("rsync", [
      "-az",
      "--delete",
      "--checksum",
      "-e",
      `ssh -o BatchMode=yes${process.env.PMO_SSH_KEY ? ` -i ${process.env.PMO_SSH_KEY}` : ""}`,
      "dist/",
      target,
    ]);
    if (status === 0) {
      console.log(`[pmo] 同步完成，执行远端健康检查`);
      run("ssh", [...sshArgs(node), `curl -fsS http://127.0.0.1:8080/healthz || exit 1`]);
    }
    break;
  }

  case "health": {
    const url = rest[0] ?? process.env.PMO_HEALTH_URL ?? DEFAULT_HEALTH_URL;
    run("curl", ["-fsS", "--max-time", "10", url]);
    console.log("");
    break;
  }

  case "version":
    console.log(`言语云枢·智能矩阵 CLI v${readVersion()}`);
    break;

  case "help":
  case undefined:
    console.log(help);
    break;

  default:
    console.error(`[pmo] 未知命令：${command}`);
    console.log(help);
    process.exit(1);
}
