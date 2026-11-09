---
file: YYC3-PMO-开发者-架构总纲.md
title: YYC³ 开发者架构总纲 — 言语云枢·智能矩阵
description: 分层架构、单向依赖边界、路由与状态模型、数据流与扩展点说明
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [architecture, design, layering, modules]
category: design
language: zh-CN
audience: developers,architects
complexity: advanced
---

# YYC³ 开发者架构总纲 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、分层模型

```text
┌──────────────────────────────────────────────────────┐
│  routes.tsx        路由编排（懒加载 + 错误边界）      │
├──────────────────────────────────────────────────────┤
│  components/       业务组件 + ui/ 设计系统            │
├──────────────────────────────────────────────────────┤
│  hooks/            可复用逻辑（数据、配置、模式）      │
├──────────────────────────────────────────────────────┤
│  lib/ + stores/    工具库、桥接、状态切片              │
├──────────────────────────────────────────────────────┤
│  types/            全局类型（唯一类型出口）            │
└──────────────────────────────────────────────────────┘
```

**单向依赖规则**：上层可依赖下层，下层严禁反向引用上层。`types/` 为叶子层，不依赖任何业务模块。

| 层 | 允许依赖 | 禁止依赖 |
| -- | -------- | -------- |
| `types/` | 仅标准库与其他类型 | 任何 `components` / `hooks` / `lib` |
| `lib/` | `types` | `components` / `hooks` |
| `hooks/` | `types` / `lib` / `stores` | `components` |
| `components/` | 全部下层 | 上层 `routes` |
| `routes.tsx` | 全部 | — |

> 校验方式：新增模块时人工核对 import 方向；PR 评审必须显式确认「无循环依赖」。

## 二、路由架构

- 采用 `createHashRouter`，兼容 Electron `file://` 协议与 GitHub Pages 静态托管。
- 首屏组件静态导入（`Layout`、`NotFound`），其余页面 `React.lazy` 按需加载。
- 每个懒加载路由包裹 `ErrorBoundary` + `Suspense`，单模块故障不扩散至全站。

主要路由分组：

| 分组 | 路径 | 说明 |
| ---- | ---- | ---- |
| 监控 | `/`、`/performance`、`/connection-monitor` | 节点与链路监控 |
| 运维 | `/patrol`、`/operations`、`/follow-up` | 巡检、操作、跟进 |
| 安全 | `/security`、`/audit`、`/users`、`/alerts` | 安全监控、审计、权限、告警 |
| 数据 | `/database`、`/db-connections`、`/storage`、`/data-editor` | 连接、存储、数据编辑 |
| 智能 | `/ai`、`/ai-diagnosis`、`/models` | AI 建议、诊断、模型管理 |
| 工具 | `/terminal`、`/ide`、`/files`、`/host-files` | 终端、IDE、文件管理 |
| 配置 | `/settings`、`/unified-settings`、`/env-config`、`/variables`、`/config-center` | 系统与配置中心 |

## 三、状态模型

| 机制 | 适用场景 | 约束 |
| ---- | -------- | ---- |
| React Context | 鉴权、国际化、WebSocket 连接态 | 只放低频变更的全局态 |
| Zustand 切片 | 设置项、主题、可持久化偏好 | 每个切片独立文件，禁止跨切片直接读写 |
| IndexedDB | 离线缓存、后台同步队列 | 读取失败必须降级到内存态 |
| 组件本地 state | 表单、弹层开关 | 不上浮为全局态 |

数据流方向：

```text
WebSocket / REST / IPC
        ↓
   hooks（校验 + 归一化）
        ↓
   stores / Context（可订阅状态）
        ↓
   components（只读渲染 + 事件上抛）
```

## 四、数据接入

| 通道 | 入口 | 降级策略 |
| ---- | ---- | -------- |
| WebSocket | `useWebSocketData` | 连接失败 → `simulated` 模拟模式，界面显式标注「模拟数据」 |
| REST | `lib/bridge-client` | 超时重试后返回结构化错误，由 `error-handler` 分类 |
| Electron IPC | `electron/preload.ts` 暴露白名单通道 | 浏览器环境自动降级为 Web 实现 |

**服务端目标架构**：PostgreSQL 15 主备（`yyc3-45` 双实例）+ Redis 7（缓存 / 会话 / 队列）+ Prisma（迁移与类型生成）。前端接入层需保持与 ORM 无关，仅依赖 REST 契约。

## 五、权限模型

| 角色 | 能力边界 |
| ---- | -------- |
| `admin` | 全部模块，含用户管理、系统设置、数据删除 |
| `developer` | 监控、巡检、AI、文件与终端；不含用户管理与系统级配置 |
| 访客（Ghost Mode） | 只读视图，仅限本地开发环境 |

权限判定统一收敛到鉴权上下文，组件内不得散落角色字符串判断。

## 六、扩展点

新增一个业务模块的最小改动集：

1. `src/app/types/index.ts` 增加类型定义；
2. `src/app/components/<Module>.tsx` 实现页面组件；
3. `src/app/hooks/use<Module>.ts`（如需数据逻辑）；
4. `src/app/routes.tsx` 注册懒加载路由；
5. `src/app/i18n/zh-CN.ts` 与 `en-US.ts` 同步词条；
6. `src/app/__tests__/` 补充单测；
7. `docs/16-YYC3-PMO-开发者-全套文档/` 补充使用说明。

> 模块必须支持**独立禁用**：移除路由与导航入口后，其余模块可正常构建运行。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 首次建立架构总纲，明确分层边界、路由分组、状态模型、数据接入与扩展点 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
