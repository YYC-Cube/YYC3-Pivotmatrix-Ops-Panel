---
file: YYC3-PMO-开发者-SSH与CLI运维.md
title: YYC³ 开发者 SSH 与 CLI 运维 — 言语云枢·智能矩阵
description: 节点 SSH 配置规范、统一运维 CLI 命令、部署与健康检查流程
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [ops, ssh, cli, deployment]
category: guide
language: zh-CN
audience: developers,ops
complexity: intermediate
---

# YYC³ 开发者 SSH 与 CLI 运维 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、SSH 配置规范

| 规则 | 说明 |
| ---- | ---- |
| 主机名 | 统一使用 Tailscale MagicDNS 名称（`yyc3-45`），**禁止写入 Tailscale IP** |
| 认证 | 仅公钥认证，私钥不入库，路径由 `PMO_SSH_KEY` 注入 |
| 跳板 | `yyc3-33` 公网入口经 `yyc3-45` 跳转，减少暴露面 |
| 保活 | `ServerAliveInterval 30`，避免长任务中断 |
| 首次连接 | `StrictHostKeyChecking accept-new`，拒绝静默接受未知主机指纹变更 |

落地步骤：

```bash
# 1. 追加模板（模板见 deploy/ssh/config.example）
cat deploy/ssh/config.example >> ~/.ssh/config
chmod 600 ~/.ssh/config

# 2. 生成专用密钥（一次性）
ssh-keygen -t ed25519 -a 100 -C "yyc3-pivotmatrix-ops" -f ~/.ssh/yyc3_pivotmatrix_ed25519

# 3. 分发公钥（经跳板机）
ssh-copy-id -i ~/.ssh/yyc3_pivotmatrix_ed25519.pub yyc3-45

# 4. 验证
ssh yyc3-45 'hostname && uptime'
```

Git 远程同样使用 SSH：`git@github.com:YYC-Cube/YYC3-Pivotmatrix-Ops-Panel.git`。

## 二、统一运维 CLI

入口：`pnpm pmo <command>`（等价 `./scripts/pmo-cli.mjs`），零第三方依赖。

| 命令 | 作用 | 依赖环境变量 |
| ---- | ---- | ------------ |
| `pmo doctor` | 自检 Node / pnpm / git 与关键环境变量 | — |
| `pmo dev` | 启动前端开发服务器（3218） | — |
| `pmo build` | 生产构建 | — |
| `pmo test [args]` | 单测（默认 `--run`） | — |
| `pmo type-check` / `pmo lint` | 类型与规范检查 | — |
| `pmo server` | 启动自研 API（Hono + Prisma + Redis） | `PMO_DB_URL` |
| `pmo db generate` | 生成 Prisma Client | `PMO_DB_URL` |
| `pmo db migrate` | 执行迁移（生产） | `PMO_DB_URL` |
| `pmo db seed` | 同步节点清单与管理员 | `PMO_DB_URL`、`PMO_SEED_ADMIN_*` |
| `pmo db studio` | 打开 Prisma Studio | `PMO_DB_URL` |
| `pmo ssh <node> [-- cmd]` | 连接节点或执行远端命令 | `PMO_DEPLOY_USER` |
| `pmo deploy <node>` | `rsync dist/` 同步并触发远端健康检查 | `PMO_DEPLOY_USER`、`PMO_DEPLOY_PATH` |
| `pmo health [url]` | 健康检查 `/healthz` | — |

可用节点：`yyc3-22`、`yyc3-45`、`yyc3-33`、`yyc3-n1`、`yyc3-n2`、`yyc3-77`、`yyc3-66`。

## 三、典型发布流程

```bash
# 1. 本地门禁
pnpm type-check && pnpm lint && pnpm test:ci && pnpm build

# 2. 同步至网关节点
pnpm pmo deploy yyc3-45

# 3. 公网健康检查
pnpm pmo health

# 4. 异常回滚（重新同步上一版本产物目录）
pnpm pmo ssh yyc3-45 -- "ln -sfn releases/<上一版本> /srv/yyc3-pivotmatrix/current && systemctl reload nginx"
```

## 四、安全约束

1. CLI 只接受节点**名称**，内部通过 SSH 别名解析，杜绝命令行里出现 IP。
2. 所有凭证来自环境变量或密钥管理，仓库内仅保留 `change_me` 占位。
3. 远端执行默认 `BatchMode=yes`，无交互即失败，避免脚本挂起。
4. 部署账号仅授予发布目录写权限，禁止 `sudo` 全域。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 建立 SSH 配置规范与统一运维 CLI，接入 PG15/Redis/Prisma 命令 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
