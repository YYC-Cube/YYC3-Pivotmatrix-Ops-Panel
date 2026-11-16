<img src="./public/yyc3-matrix.png" alt="言语云枢·智能矩阵 · YYC³ PivotMatrix Ops" />

> ***YYC³***（YanYuCloudCube™ · 注册商标）
> *言启象限 | 语枢未来*
> ***Words Initiate Quadrants, Language Serves as Core for Future***
> *万象归元于云枢 | 深栈智启新纪元*
> ***All things converge in cloud pivot; Deep stacks ignite a new era of intelligence***

# 言语云枢·智能矩阵

### YYC³ PivotMatrix Ops — 异构算力矩阵运维面板

**万源汇枢，阵驭算力** · *Converge at Pivot, Govern the Matrix*

[![CI](https://img.shields.io/github/actions/workflow/status/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/ci.yml?branch=main&style=flat-square&logo=github&label=CI)](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/actions/workflows/ci.yml)
[![Deploy Pages](https://img.shields.io/github/actions/workflow/status/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/deploy-pages.yml?branch=main&style=flat-square&logo=githubpages&label=Pages)](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/actions/workflows/deploy-pages.yml)
[![Version](https://img.shields.io/github/package-json/v/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel?style=flat-square&logo=github&label=Version&color=orange)](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/releases)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)
[![Stars](https://img.shields.io/github/stars/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel?style=flat-square&logo=github)](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/stargazers)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![pnpm](https://img.shields.io/badge/pnpm-workspace-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)

[![Electron](https://img.shields.io/badge/Electron-42-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![PWA](https://img.shields.io/badge/PWA-offline--first-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![K3s](https://img.shields.io/badge/K3s-optional-FFC61C?style=flat-square&logo=k3s&logoColor=black)](https://k3s.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![Vitest](https://img.shields.io/badge/Vitest-4-FECD3E?style=flat-square&logo=vitest&logoColor=black)](https://vitest.dev/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev/)

**[在线演示](https://ops.yyc3.top/)** · **[文档中心](./docs/)** · **[更新日志](./CHANGELOG.md)** · **[贡献指南](./CONTRIBUTING.md)** · **[安全政策](./SECURITY.md)** · **[行为准则](./CODE_OF_CONDUCT.md)**

---

## 目录

- [项目定位](#项目定位)
- [节点部署拓扑](#节点部署拓扑)
- [可视化架构](#可视化架构)
- [技术栈](#技术栈)
- [功能矩阵](#功能矩阵)
- [快速开始](#快速开始)
- [目录结构](#目录结构)
- [质量门禁](#质量门禁)
- [部署与回滚](#部署与回滚)
- [文档体系](#文档体系)
- [仓库标签与关键词](#仓库标签与关键词)
- [路线图](#路线图)
- [贡献与许可](#贡献与许可)

---

## 项目定位

**言语云枢·智能矩阵**是 YYC³ 面向异构算力集群的自研运维面板，统一纳管 Apple Silicon 开发节点、DGX Blackwell 推理节点、NAS 存储网关与 ECS 公网入口，提供实时监控、自动巡检、告警聚合、操作审计与工单闭环。

一句话技术摘要：**React 19 + TypeScript 严格模式的前端基座，Electron / PWA 双形态交付，Docker 多阶段构建落地到 Tailscale 内网节点矩阵。**

核心设计思路：

| 设计原则 | 落地方式 |
| -------- | -------- |
| 五高架构 | 高可用（主备 + 健康检查）· 高性能（路由懒加载 + 分包）· 高安全（CSP + 最小权限）· 高扩展（模块化路由）· 高智能（AI 诊断） |
| 五标体系 | 统一标头标尾 · 统一命名 · CI 自动化 · 可视化大屏 · AI 可读文档 |
| 五化转型 | 流程化（三道门禁）· 数字化（哈希路由 + 版本化文档）· 生态化（多模型适配）· 工具化（CLI / IDE 面板）· 服务化（运维闭环） |
| 单向依赖 | `types → lib → hooks → components → routes`，禁止反向引用与循环依赖 |

---

## 节点部署拓扑

全部节点通过 **Tailscale** 组建内网，公网仅暴露 `yyc3-33`。仓库内**不写入任何节点 IP**，一律通过环境变量注入。

```mermaid
flowchart TB
    U["用户 / 值班工程师"] -->|HTTPS| ECS["yyc3-33 · ECS 北京<br/>反向代理 · 安全防护"]
    ECS -->|内网| NAS["yyc3-45 · NAS F4-423<br/>Nginx + 应用容器 + 静态资源"]
    NAS --> PG[("PostgreSQL 15<br/>主实例")]
    NAS --> PGR[("PostgreSQL 15<br/>备实例")]
    NAS --> RD[("Redis 7<br/>缓存 / 会话 / 队列")]
    NAS --> GB["GitBucket<br/>代码托管"]
    NAS -->|推理请求| N1["yyc3-n1 · DGX Blackwell"]
    NAS -->|推理请求| N2["yyc3-n2 · DGX Blackwell"]
    DEV["yyc3-22 · MacBook M4 Max<br/>开发主控 · 构建验证"] -->|CI 触发 / RSYNC| NAS
    T1["yyc3-77 · iMac M4<br/>兼容性测试"] -.->|验证| NAS
    T2["yyc3-66 · Windows<br/>灾备演练"] -.->|验证| NAS
```

| 节点 | 角色 | 承载服务 | 部署约束 |
| ---- | ---- | -------- | -------- |
| `yyc3-22` | 开发主控 | 全量代码库、本地构建、Electron 打包 | 不对外提供服务 |
| `yyc3-45` | 存储与网关 | PG15 主备、Redis 7、GitBucket、Docker 应用层、Nginx、静态资源 | 单点风险由主备切换 + 备份策略覆盖 |
| `yyc3-n1/n2` | 推理计算 | 大模型推理、Agent 编排、算力密集任务 | 任务调度优先 n1，故障转移至 n2 |
| `yyc3-33` | 公网入口 | 反向代理、TLS 终止、WAF、限流 | 仅放通 443，禁止直连内网服务 |
| `yyc3-77/66` | 测试与冷备 | 兼容性验证、灾备演练 | 不进入生产流量 |

---

## 可视化架构

```mermaid
flowchart LR
    subgraph P["表现层"]
        A1["Web · 响应式"]
        A2["PWA · 离线优先"]
        A3["Electron · 桌面端"]
    end
    subgraph V["视图层"]
        B1["React 19 + Router 7<br/>Hash Router"]
        B2["Tailwind 4 + Radix UI<br/>设计 Token"]
    end
    subgraph S["状态层"]
        C1["React Context"]
        C2["Zustand 切片"]
        C3["IndexedDB 离线缓存"]
    end
    subgraph D["数据接入层"]
        D1["WebSocket 实时通道"]
        D2["REST / IPC 桥接"]
    end
    subgraph I["智能层"]
        E1["AI 诊断 · 决策建议"]
        E2["多模型适配<br/>Ollama / DeepSeek / Qwen / Kimi / 智谱"]
    end
    P --> V --> S --> D --> I
```

<details>
<summary><b>分层文字版（便于快速检索）</b></summary>

```text
┌──────────────────────────── 表现层 ────────────────────────────┐
│  Web（响应式）      PWA（离线优先）      Electron（桌面端）      │
└───────────────────────────────┬───────────────────────────────┘
┌──────────────────────────── 视图层 ────────────────────────────┐
│  React 19 · Router 7（Hash） · Tailwind 4 · Radix UI · Lucide  │
└───────────────────────────────┬───────────────────────────────┘
┌──────────────────────────── 状态层 ────────────────────────────┐
│  Context（Auth / I18n / WebSocket） · Zustand 切片 · IndexedDB  │
└───────────────────────────────┬───────────────────────────────┘
┌────────────────────────── 数据接入层 ──────────────────────────┐
│  WebSocket 实时通道（含模拟兜底） · REST · Electron IPC 桥接    │
└───────────────────────────────┬───────────────────────────────┘
┌──────────────────────────── 智能层 ────────────────────────────┐
│  AI 诊断 · 模式识别 · 多模型适配（Ollama / DeepSeek / Qwen…）   │
└───────────────────────────────────────────────────────────────┘

单向依赖：types → lib → hooks → components → routes（禁止反向引用）
```

</details>

---

## 技术栈

| 层次 | 技术选型 | 版本 | 说明 |
| ---- | -------- | ---- | ---- |
| 语言 | TypeScript | 5.9 | 严格模式，零隐式 `any` |
| 框架 | React | 19 | 函数组件 + Hooks |
| 路由 | React Router | 7 | `createHashRouter`，支持 Electron `file://` |
| 构建 | Vite | 8 | 代码分割、路由懒加载、产物压缩 |
| 样式 | Tailwind CSS | 4 | 设计 Token，禁止硬编码内联样式 |
| 无障碍原语 | Radix UI | 1.x | 无样式、可组合、可访问 |
| 图表 | Recharts | 3 | 监控大屏与趋势图 |
| 全局状态 | Zustand | 5 | 切片式管理 |
| 校验 | Zod | 4 | 表单 / 接口 / 配置全链路校验 |
| 单元测试 | Vitest + Testing Library | 4 / 16 | jsdom 环境，分片并行 |
| E2E | Playwright | 1.5x | Chromium / Firefox / WebKit |
| 桌面端 | Electron | 41 | IPC、托盘、自动更新、原生通知 |
| 离线 | Service Worker + IndexedDB | — | PWA 离线优先 |
| 包管理 | pnpm | 9+ | workspace monorepo，唯一包管理器 |
| 服务网关 | Hono + @hono/node-server | 4.x | 轻量 REST，统一响应与错误码 |
| 数据层 | PostgreSQL 15 主备 / Redis 7 / Prisma | 6.x | 流复制主备 + 会话缓存 + 类型安全 ORM |
| 鉴权 | 自研 scrypt + 令牌散列 | — | 不依赖任何 BaaS，会话落 PG + Redis |

### 数据层与 API 契约（v3.6 起）

```mermaid
flowchart LR
    F["前端 / Electron"] -->|Bearer Token| A["Hono API<br/>/api/v1/*"]
    A -->|Prisma| P[("PostgreSQL 15<br/>主实例")]
    P -.流复制.-> S[("PostgreSQL 15<br/>备实例")]
    A -->|会话 / 缓存| R[("Redis 7")]
```

| 接口 | 方法 | 说明 | 鉴权 |
| ---- | ---- | ---- | ---- |
| `/healthz` | GET | 数据库与缓存探活 | 公开 |
| `/api/v1/auth/login` | POST | 邮箱 + 口令登录，签发会话令牌 | 公开（限流 10 次/分） |
| `/api/v1/auth/session` | GET | 校验当前会话 | Bearer |
| `/api/v1/auth/logout` | POST | 吊销会话 | Bearer |
| `/api/v1/auth/users` | POST | 创建账号 | Bearer + ADMIN |
| `/api/v1/nodes` | GET | 节点列表（缓存 15s） | Bearer |
| `/api/v1/nodes/:code` | GET | 节点详情 | Bearer |
| `/api/v1/nodes/:code/heartbeat` | POST | 心跳上报（幂等） | Bearer + ADMIN |
| `/api/v1/audit` | GET | 审计日志分页查询 | Bearer + ADMIN |

统一响应：成功 `{ success, data, requestId, timestamp }`，失败 `{ success, error: { code, message }, requestId, timestamp }`，错误码形如 `PMO-401-002`。

---

## 功能矩阵

| 模块 | 能力 | Web | Desktop | PWA |
| ---- | ---- | :-: | :-----: | :-: |
| 数据监控 | 节点状态、GPU / 内存 / 温度、QPS 与延迟 | ✅ | ✅ | ✅ |
| 巡检管理 | 巡检计划、执行记录、报告导出 | ✅ | ✅ | ✅ |
| 操作中心 | 快捷操作、模板、日志流 | ✅ | ✅ | ✅ |
| 告警规则 | 阈值配置、聚合降噪、通知渠道 | ✅ | ✅ | ✅ |
| 安全审计 | 操作留痕、权限矩阵、敏感操作复核 | ✅ | ✅ | ⚠️ |
| AI 诊断 | 根因分析、处置建议、模型切换 | ✅ | ✅ | ⚠️ |
| 数据库管理 | 连接管理、查询优化、备份与恢复 | ✅ | ✅ | ❌ |
| 文件与终端 | 本地/宿主文件管理、CLI 终端 | ✅ | ✅ | ❌ |
| 系统桥接 | Electron IPC、系统通知、自动更新 | ❌ | ✅ | ❌ |

> ✅ 完整支持 · ⚠️ 能力受限 · ❌ 不支持

---

## 快速开始

### 环境要求

- Node.js **20.x**（与 CI 一致）
- pnpm **9.x**（禁止使用 npm / yarn，仓库仅维护 `pnpm-lock.yaml`）

### 本地开发

```bash
# 1. 安装依赖
pnpm install --frozen-lockfile

# 2. 启动 Web 开发服务器（http://localhost:3218）
pnpm dev

# 3. 启动 Electron 桌面端
pnpm electron:dev
```

### 常用命令

| 命令 | 用途 |
| ---- | ---- |
| `pnpm dev` | Web 开发服务器（端口 3218） |
| `pnpm build` | 生产构建（先编译 Electron 主进程，再 Vite 构建） |
| `pnpm electron:dev` | Electron 开发模式 |
| `pnpm build:mac` / `build:win` / `build:linux` | 平台安装包 |
| `pnpm server:dev` | 启动自研 API（Hono + Prisma + Redis） |
| `pnpm db:migrate` / `db:seed` | PG15 迁移 / 节点与账号种子数据 |
| `pnpm pmo doctor` | 运维 CLI 环境自检 |
| `pnpm pmo deploy yyc3-45` | RSYNC 发布至网关节点并做健康检查 |
| `pnpm type-check` | TypeScript 严格模式类型检查 |
| `pnpm lint` / `lint:fix` | ESLint 检查 / 自动修复 |
| `pnpm test` / `test:ci` | Vitest 单测 / CI 模式 |
| `pnpm test:e2e` | Playwright 端到端测试 |
| `pnpm test:lighthouse` | Lighthouse 性能门禁 |
| `pnpm check-headers` | 代码标头合规检查 |

### 环境变量

所有配置通过环境变量注入，**禁止硬编码节点地址、密钥与凭证**。

```bash
cp .env.example .env.local
# 按需填写，敏感值仅存在于本地或部署节点，不进入版本库
```

| 变量 | 说明 | 示例 |
| ---- | ---- | ---- |
| `VITE_APP_NAME` | 应用显示名 | `言语云枢·智能矩阵` |
| `VITE_API_BASE_URL` | 接口基地址 | `https://ops.yyc3.top/api` |
| `VITE_WS_URL` | WebSocket 地址 | `wss://ops.yyc3.top/ws` |
| `PMO_API_BASE` | 服务端调用前缀（`PMO_` 为团队环境变量前缀） | 由部署环境注入 |
| `PMO_NODE_TOKEN` | 节点纳管令牌 | 由密钥管理系统注入 |

> 端口约定：开发服务器 **3218**，生产容器 **8080**，宿主机映射 **3118**。

---

## 目录结构

```text
YYC3-Pivotmatrix-Ops-Panel/
├── src/
│   ├── main.tsx                  # 应用入口
│   ├── app/
│   │   ├── App.tsx               # 根组件（Auth + Router）
│   │   ├── routes.tsx            # 哈希路由表（懒加载）
│   │   ├── components/           # 业务组件 + ui/ 设计系统
│   │   ├── hooks/                # 自定义 Hooks
│   │   ├── lib/                  # 工具库（错误处理、桥接、加密）
│   │   ├── stores/               # Zustand 切片
│   │   ├── types/                # 集中类型定义
│   │   ├── i18n/                 # 中英词条
│   │   └── docs/                 # 应用内文档数据源
│   ├── config/                   # 运行时配置
│   ├── database/                 # 数据访问层
│   ├── shared/                   # 跨模块共享
│   └── styles/                   # 全局样式与主题
├── electron/                     # 主进程 / preload / 自动更新
├── server/                       # 自研 API：Hono 路由 / 鉴权 / 统一响应
├── prisma/                       # PG15 数据模型、迁移与种子数据
├── public/                       # 静态资源（CNAME、manifest、icons）
├── deploy/                       # Nginx / SSH 模板 / 启动脚本
├── e2e/                          # Playwright 用例
├── docs/                         # 16 阶段文档闭环 + 团队标规体系
├── scripts/                      # 标头校验、部署、诊断脚本
├── .github/workflows/            # CI / Pages / Release
├── docker-compose.yml            # 本地编排
├── docker-compose.prod.yml       # 生产编排（PG15 + Redis）
├── Dockerfile                    # 多阶段构建
└── vite.config.ts                # 构建与分包配置
```

---

## 质量门禁

三道门禁串行执行，任一失败即阻断合并：

| 门禁 | 检查项 | 命令 | 失败策略 |
| ---- | ------ | ---- | -------- |
| 质量门禁 | 代码标头、类型、Lint | `pnpm check-headers` / `pnpm type-check` / `pnpm lint` | 硬失败 |
| 测试门禁 | Vitest 单测（4 分片）+ Playwright E2E | `pnpm test:ci` / `pnpm test:e2e` | 硬失败 |
| 构建门禁 | Vite 构建、Electron 三平台校验、Lighthouse | `pnpm build` / `pnpm build:{mac,win,linux}` / `pnpm test:lighthouse` | 硬失败 |

覆盖率策略：**棘轮机制**——覆盖率只允许上升，不允许下降；核心模块（`lib/`、`hooks/`、`stores/`）为必测区。

---

## 部署与回滚

### 发布流水线

```mermaid
flowchart LR
    A["Git 标签 / 合并 main"] --> B["CI 三道门禁"]
    B --> C["构建产物 + SHA256 校验"]
    C --> D["RSYNC 同步 yyc3-45"]
    D --> E["健康检查 /healthz"]
    E -->|通过| F["滚动切换流量"]
    E -->|失败| G["自动回滚上一版本"]
```

### 回滚策略

1. **镜像回滚**：保留最近 3 个镜像标签（`latest` / `sha-xxxx` / `vX.Y.Z`），回滚即重新拉起上一标签。
2. **静态资源回滚**：`dist` 目录按版本归档，Nginx `root` 指向上一个符号链接。
3. **数据库回滚**：迁移脚本必须提供 `down` 分支；PG15 备实例保留 WAL 归档，支持按时间点恢复（PITR）。
4. **演练节奏**：每季度在 `yyc3-66` 冷备节点执行一次完整回滚演练并留档。

### 监控

| 指标 | 采集 | 告警阈值 |
| ---- | ---- | -------- |
| 服务可用性 | Prometheus `pivotmatrix_ops` Job | 连续 3 次探测失败 |
| 接口延迟 P95 | Nginx / 应用埋点 | > 800ms 持续 5 分钟 |
| GPU 利用率 | DGX 节点 exporter | > 95% 持续 15 分钟 |
| 磁盘水位 | NAS exporter | > 85% |
| 备份成功率 | 备份任务日志 | 任一失败立即告警 |

---

## 文档体系

全生命周期 16 阶段文档闭环，入口见 [docs/](./docs/)：

| 目录 | 内容 |
| ---- | ---- |
| `docs/00` ~ `docs/15` | 项目总览、规划、设计、开发、测试、部署、运营、合规、整合、资产、模版、演进、用户指南、存储架构、项目截图 |
| `docs/16-YYC3-PMO-开发者-全套文档` | 快速入门、架构总纲、编码规范、测试策略、部署运维、贡献发布 |
| `docs/17-YYC3-PMO-项目治理-开源运营` | 根目录规范、开源运营方案、交付验收报告、生产落地推进计划 |
| `docs/90-YYC3-PMO-归档-历史遗留` | 历史 CI 与构建残留归档（只读，不再维护） |
| `docs/YYC3-团队通用-标规体系` | 团队标头标尾、命名规范、开发标准、文档闭环、五维驱动、验收系统 |

---

## 仓库标签与关键词

GitHub 仓库 About 已启用以下 **Topics**（上限 20，全部小写连字符）：

```text
yyc3  pivotmatrix  operations-panel  heterogeneous-cluster  gpu-monitoring
dgx  apple-silicon  nas  tailscale  postgresql  redis  prisma  electron  pwa
react19  typescript  vite  vitest  playwright  docker
```

标签按四维归口，新增标签须同时满足「可检索性」与「真实能力」，不得堆砌：

| 维度 | 标签 | 说明 |
| ---- | ---- | ---- |
| 品牌与产品 | `yyc3` `pivotmatrix` `operations-panel` | 品牌归属与产品锚点，固定不变 |
| 场景与算力 | `heterogeneous-cluster` `gpu-monitoring` `dgx` `apple-silicon` `nas` `tailscale` | 异构节点纳管能力 |
| 技术栈 | `react19` `typescript` `vite` `postgresql` `redis` `prisma` `electron` `pwa` | 可直接对应的运行时依赖 |
| 工程与交付 | `vitest` `playwright` `docker` | 测试与交付形态 |

`package.json` 的 `keywords` 在上述基础上扩展 `hono` `offline-first` `k3s` `observability` `monitoring` `alerting` `audit` `i18n`，供 npm 与搜索引擎索引；两处清单以本节为唯一事实来源。

---

## 路线图

| 阶段 | 目标 | 状态 |
| ---- | ---- | ---- |
| M1 | 前端基座与运维面板核心模块 | ✅ 已完成 |
| M2 | Electron 桌面端与 PWA 离线能力 | ✅ 已完成 |
| M3 | PG15 主备 + Redis 数据层接入（Prisma 迁移） | 🚧 进行中 |
| M4 | 多模型推理调度接入 DGX n1/n2 | 🚧 进行中 |
| M5 | K3s 集群化部署与灰度发布 | 📋 规划中 |
| M6 | 全链路可观测（Metrics / Tracing / Logs） | 📋 规划中 |

---

## 贡献与许可

- 提交规范：**Conventional Commits**（`feat` / `fix` / `docs` / `refactor` / `test` / `chore`）
- 分支策略：功能分支 → PR → 三门禁通过 → 合并 `main`
- 贡献流程详见 [CONTRIBUTING.md](./CONTRIBUTING.md)
- 安全问题请按 [SECURITY.md](./SECURITY.md) 私下报告，勿公开提交 Issue
- 社区协作遵循 [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)

本项目采用 [MIT License](./LICENSE) 授权。

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
