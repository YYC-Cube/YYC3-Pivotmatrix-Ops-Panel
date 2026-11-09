---
file: YYC3-PMO-开发者-快速入门.md
title: YYC³ 开发者快速入门 — 言语云枢·智能矩阵
description: 从零搭建本地开发环境、启动 Web 与 Electron 双端、完成首次构建与自检的完整指引
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [guide, onboarding, quickstart, development]
category: guide
language: zh-CN
audience: developers
complexity: basic
---

# YYC³ 开发者快速入门 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、环境准备

| 依赖 | 版本要求 | 校验命令 |
| ---- | -------- | -------- |
| Node.js | 20.x | `node -v` |
| pnpm | 9.x 及以上 | `pnpm -v` |
| Git | 2.40+ | `git --version` |
| （可选）Docker | 24+ | `docker -v` |

> **包管理器铁律**：仓库只维护 `pnpm-lock.yaml`。执行 `npm install` 或 `yarn` 会生成第二份锁文件，CI 将以 `--frozen-lockfile` 失败。

## 二、获取代码

```bash
git clone https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel.git
cd YYC3-Pivotmatrix-Ops-Panel
pnpm install --frozen-lockfile
```

## 三、配置环境变量

```bash
cp .env.example .env.local
```

最小可运行配置：

| 变量 | 是否必填 | 缺省行为 |
| ---- | -------- | -------- |
| `VITE_APP_NAME` | 否 | `言语云枢·智能矩阵` |
| `VITE_API_BASE_URL` | 否 | `http://localhost:3118/api` |
| `VITE_WS_URL` | 否 | 连接失败时进入 `simulated` 模拟模式 |
| `VITE_ENABLE_GHOST_MODE` | 否 | `true`，登录页可一键进入访客模式 |

> 密钥类配置（`PMO_NODE_TOKEN`、数据库口令等）只允许写入本地 `.env.local` 或部署节点环境变量，**不得提交到仓库**。

## 四、启动开发

```bash
# Web 端（http://localhost:3218）
pnpm dev

# Electron 桌面端（自动等待 3218 就绪）
pnpm electron:dev
```

登录页说明：

- **Ghost Mode（访客模式）**：跳过鉴权直接进入面板，仅用于本地联调；生产环境必须关闭 `VITE_ENABLE_GHOST_MODE`。
- **账号登录**：进入 `admin` / `developer` 角色视图，权限差异见《架构总纲》§5。

## 五、首次自检清单

```bash
pnpm type-check      # TypeScript 严格模式零错误
pnpm lint            # ESLint 无 error
pnpm check-headers   # 代码标头合规
pnpm test            # 单元测试全绿
pnpm build           # 生产构建成功，产物位于 dist/
```

五项全部通过，方可提交第一个 PR。

## 六、常见问题

| 现象 | 原因 | 处置 |
| ---- | ---- | ---- |
| 端口 3218 被占用 | 上一次 dev server 未退出 | `lsof -i :3218` 定位后终止进程，或改用 `pnpm dev --port 3219` |
| WebSocket 一直 `reconnecting` | 未启动 ws 服务 | 属预期行为，自动降级为模拟数据，不影响页面开发 |
| 图标 / 静态资源 404 | 资源放在 `public/` 之外 | 静态资源统一放 `public/`，运行时以 `/` 根路径引用 |
| Electron 白屏 | 主进程编译失败 | 先执行 `pnpm exec tsc -p electron/tsconfig.json` 查看错误 |
| 单测报 jsdom 缺 API | 未加载 `src/app/__tests__/setup.ts` | 检查 `vitest.config.ts` 的 `setupFiles` 配置 |

## 七、下一步阅读

1. 《YYC³ 开发者架构总纲》—— 分层边界与模块职责
2. 《YYC³ 开发者编码规范》—— 命名、类型、组件约定
3. 《YYC³ 开发者测试策略》—— 单测与 E2E 写法

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 首次建立开发者快速入门，覆盖环境、启动、自检与常见问题 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
