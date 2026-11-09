---
file: YYC3-PMO-仓库根目录-规范.md
title: YYC³ 仓库根目录规范 — 文件白名单与归档边界
description: 定义仓库根目录允许保留的文件、社区健康文件位置、构建残留处置与归档规则
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [standard, repository, governance, hygiene]
category: policy
language: zh-CN
audience: maintainers,developers
complexity: basic
---

# YYC³ 仓库根目录规范 — 文件白名单与归档边界

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、白名单（允许位于根目录）

| 类别 | 文件 | 说明 |
| ---- | ---- | ---- |
| 说明入口 | `README.md` | 项目门面，含顶图、徽章、架构与部署摘要 |
| 社区健康 | `LICENSE`、`CODE_OF_CONDUCT.md`、`CONTRIBUTING.md`、`SECURITY.md`、`CHANGELOG.md`、`CODEOWNERS` | GitHub 社区健康文件标准位置 |
| 协作约定 | `AGENTS.md` | AI 协作者上下文说明 |
| 构建入口 | `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`tsconfig*.json`、`vite.config.ts`、`vitest.config.ts`、`playwright.config.ts`、`postcss.config.mjs`、`eslint.config.js`、`.prettierrc.js` | 构建与质量工具配置 |
| 容器与部署 | `Dockerfile`、`.dockerignore`、`docker-compose.yml`、`docker-compose.prod.yml`、`nginx.conf`、`lighthouserc.js` | 部署相关 |
| 环境样例 | `.env.example`、`.env.production.example` | 仅样例，真实值不入库 |
| 治理文件 | `.gitignore`、`.editorconfig`、`.gitattributes`（如有） | 仓库基础治理 |

## 二、禁止位于根目录

| 类型 | 处置 |
| ---- | ---- |
| 过程性报告、审计记录、验收报告 | 移入 `docs/` 对应阶段目录或 `docs/17-YYC3-PMO-项目治理-开源运营/` |
| 历史 CI 副本、失效流水线 | 移入 `docs/90-YYC3-PMO-归档-历史遗留/` |
| npm / yarn / bun 锁文件与工具配置 | 移入本地 `archives/<date>/`（已被 `.gitignore` 忽略），仓库只维护 `pnpm-lock.yaml` |
| 构建中间产物（`*.tsbuildinfo`、`dist/`、`dist-electron/`、`coverage/`） | 不提交，纳入 `.gitignore` |
| 系统残留（`.DS_Store`、`Thumbs.db`） | 不提交，纳入 `.gitignore` |

## 三、本次整理结果

| 原位置 | 现位置 | 原因 |
| ------ | ------ | ---- |
| `OPEN_SOURCE_OPTIMIZATION.md` | `docs/17-YYC3-PMO-项目治理-开源运营/YYC3-PMO-开源运营-优化方案.md` | 过程性报告，下沉到治理目录 |
| `VERIFICATION-REPORT.md` | `docs/17-YYC3-PMO-项目治理-开源运营/YYC3-PMO-交付验收-验证报告.md` | 历史基线，保留可追溯性 |
| `workflows/ci.yml` | `docs/90-YYC3-PMO-归档-历史遗留/YYC3-PMO-归档-CI-legacy.yml` | 与 `.github/workflows/ci.yml` 重复 |
| `package-lock.json`、`bunfig.toml` | `archives/2026-11-10/`（本地，不入库） | 违反 pnpm 唯一包管理器约束 |

## 四、新增文件决策树

```text
需要新增文件？
├─ 是 GitHub 社区健康文件？ → 根目录
├─ 是构建 / 部署配置？     → 根目录
├─ 是过程报告 / 验收记录？ → docs/<阶段目录> 或 docs/17
├─ 是失效资产 / 历史副本？ → docs/90 或本地 archives/
└─ 是业务代码或文档？      → 按 src/ 与 docs/ 既有分区落位
```

## 五、校验命令

```bash
# 根目录 Markdown 文件清单（应仅剩白名单）
ls -1 *.md

# 仓库内是否残留非 pnpm 锁文件（应为空）
find . -maxdepth 1 -name "package-lock.json" -o -maxdepth 1 -name "yarn.lock" -o -maxdepth 1 -name "bun.lockb"

# 构建产物是否被误纳入版本控制（应为空）
git ls-files | grep -E "dist/|dist-electron/|coverage/|\.tsbuildinfo$"
```

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 首次建立根目录白名单、禁止项、整理结果与新增文件决策树 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
