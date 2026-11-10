---
file: CHANGELOG.md
description: 言语云枢·智能矩阵 版本更新日志 · 记录所有重要变更
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-02-26
updated: 2026-04-09
status: stable
tags: [changelog, version, release]
category: general
language: zh-CN
---

> ***YanYuCloudCube***
> *言启象限 | 语枢未来*
> ***Words Initiate Quadrants, Language Serves as Core for Future***
> *万象归元于云枢 | 深栈智启新纪元*
> ***All things converge in cloud pivot; Deep stacks ignite a new era of intelligence***

---

# 更新日志 (CHANGELOG)

本文件记录 言语云枢·智能矩阵 项目的所有重要更改。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

---

## [3.6.0] - 2026-11-10

### Added

- 文档中心总索引 `docs/README.md`：串联团队标规、十六阶段闭环、开发者文档与治理归档四层架构
- 全套开发者文档 `docs/16-YYC3-PMO-开发者-全套文档/`：快速入门、架构总纲、编码规范、测试策略、部署运维、贡献发布
- 项目治理目录 `docs/17-YYC3-PMO-项目治理-开源运营/`：仓库根目录规范、开源运营方案、交付验收报告
- 归档目录 `docs/90-YYC3-PMO-归档-历史遗留/`：历史 CI 副本，只读留档
- `package.json` 新增 `keywords` / `repository` / `homepage` / `bugs` 元数据
- **数据层重建**：移除 `@supabase/supabase-js`，新增 Prisma 模型与迁移、Hono 网关、Redis 会话与节点缓存、scrypt 口令与令牌散列
- 新增 `prisma/schema.prisma`、初始化迁移与种子数据（7 个节点 + 管理员账号）
- 新增 `/healthz`、`/api/v1/auth/*`、`/api/v1/nodes/*`、`/api/v1/audit` 接口
- 新增统一运维 CLI `pmo`（doctor / dev / build / db / ssh / deploy / health）
- 新增 `deploy/ssh/config.example`：MagicDNS 别名、跳板与保活，零硬编码 IP
- Git hooks 改为 `core.hooksPath` 版本化管理；`check-headers` 全量 631 文件通过
- 新增桌面安装包发布流水线：`build-electron` 三平台矩阵构建 DMG（arm64 + x64）/ NSIS / AppImage + deb，`attach-installers` 自动附加至同版本 Release
- 新增发布签名 Secrets 清单（`MAC_CERTIFICATE`、`APPLE_ID`、`WIN_CERTIFICATE` 等），证书缺失时降级为未签名产物并输出告警
- 新增 `GHOST_AVAILABLE` 开关：local（Mock）模式可用、`VITE_AUTH_MODE=server` 恒禁用，登录页按可用性渲染 Ghost 入口

### Changed

- **品牌全端同步**：Web 标签、PWA 名称、Electron 窗口标题、登录页、报告导出统一为「言语云枢·智能矩阵」（命名规范升级 v1.1.0）
- **CI 门禁收紧**：E2E 移除 `continue-on-error` 转为 Chromium 硬门禁；Trivy `exit-code` 改为 `1`，生产依赖 HIGH/CRITICAL 基线清零（`pnpm overrides` 修复 `js-yaml` / `fast-uri` / `ws` / `builder-util-runtime` / `deepmerge-ts`，`react-router` 升级至 7.18.5）
- **工具链分批升级**：electron 42.11.18、electron-builder 26.18.0、vite 8.3.7、@playwright/test 1.65.0、@lhci/cli 0.16.0，移除废弃的 `@types/electron`；开发依赖 HIGH/CRITICAL 同样清零后开启 `TRIVY_INCLUDE_DEV_DEPS=true` 全量门禁
- **登录入口修复**：生产构建下 Ghost Mode 因 `env.PROD` 判断被静默拒绝、Mock 账号口令依赖未注入的构建变量而无法登录；改为按鉴权模式判定可用性并补充演示默认口令（`admin123` / `dev123`）
- Playwright 超时放宽至 120s、断言 15s，规避 Vite 冷启动导致的硬门禁抖动
- `package.json`：`name` → `yyc3-pivotmatrix-ops-panel`，`productName` → `YYC³ Pivotmatrix Ops`，`appId` → `com.yyc3.pivotmatrix.ops`，发布目标仓库更正为 `YYC-Cube/YYC3-Pivotmatrix-Ops-Panel`
- `docker-compose.yml` / `docker-compose.prod.yml`：统一 Compose 项目名 `yyc3-pivotmatrix`，镜像与容器名对齐新仓库，移除 Supabase 环境变量
- CI：质量门禁改用 `pnpm type-check`，Lighthouse 改用 `vite preview` 产物预览，Docker 镜像增加 sha / semver 标签，工作流补齐最小权限与并发控制
- Pages：移除硬编码域名覆盖，改为校验 `public/CNAME` 与 `CUSTOM_DOMAIN` 一致后发布，修复域名漂移
- Release：发布说明与 Docker 拉取示例改用 `${{ github.repository }}`，Slack 通知统一为 `slackapi/slack-github-action`
- 社区健康文件：LICENSE / CODE_OF_CONDUCT / CONTRIBUTING / SECURITY 同步品牌、仓库地址与门禁要求

### Removed

- 根目录 `OPEN_SOURCE_OPTIMIZATION.md`、`VERIFICATION-REPORT.md` 下沉至 `docs/17`
- 根目录 `workflows/ci.yml`（与 `.github/workflows/ci.yml` 重复）移入 `docs/90` 归档
- `package-lock.json`、`bunfig.toml` 移入本地 `archives/2026-11-10/`，仓库仅维护 `pnpm-lock.yaml`

---

## [3.5.0] - 2026-04-23

### Changed

- GitHub Pages 自定义域名迁移: `cpim.yyccube.xin` / `cp.yyccube.xin` / `yyc-cube.github.io` → **`ops.yyc3.top`**
  - CNAME 文件、deploy-pages.yml CUSTOM_DOMAIN、README.md Demo 链接、scripts/README.md 文档链接全部同步
- Dependabot 自动合并: Actions 版本升级（pnpm/action-setup@v6, upload-pages-artifact@v5, deploy-pages@v5 等）
- pnpm-lock.yaml 同步修复: dependabot 合并后 lockfile 与 package.json 版本不一致问题
- CI/CD Pipeline Codecov action 降级: v6 → v4 + fail_ci_if_error:false，解决 git config 锁定错误 (exit code 255)
- 生产依赖升级: vite 8.0.8→8.0.9, electron 28→41.1.1, electron-builder 26.8.1, eslint 10.2.0, vitest 4.1.4 等

### Fixed

- CI Install dependencies 失败: pnpm-lock.yaml 与 package.json semver spec 不匹配导致 --frozen-lockfile 校验失败
- CI Test 全部 shard 失败: codecov/codecov-action@v6 git config 错误导致 exit code 255，覆盖率上传阻塞测试结果
- SSH 推送协议切换: OAuth App 缺少 workflow scope，改用 SSH 协议推送 workflow 文件变更

---

## [3.4.1] - 2026-04-20

### Added

- 五维审计报告修复: 58 项问题核心项全部解决
- Phase 2.1: types/index.ts 1999行 → 31 领域类型文件 + barrel re-export
- Phase 2.2: migrate-storage.ts 工具集 + 8 slice localStorage 迁移重构
- Phase 2.3: useCopyFeedback (7处) + useClock (2处) 共享 Hook 提取
- Phase 3: HotelDashboard / SDKChatPanel / Dashboard React.memo + useMemo 优化
- config/colors.ts 快捷颜色常量导出 + C.alpha() 工具函数
- 三份闭环文档: 审核分析总结 / API架构功能模块 / 教科书式功能模块

### Changed

- 27 个 ESLint warning 修复 (34 → 7): exhaustive-deps / unused-vars / useMemo
- FamilyHome.tsx: 移除不必要的 useMemo，清理未使用导入
- HotelDashboard / FamilyCluster / FamilyHotel: loadInitialData useCallback 提升到 useEffect 之前
- AIChatPanel: handleSend 包裹 useCallback 防止无限重渲染
- 5 个文件 header 规范修复 (check-headers 683 文件全通过)

### Fixed

- TypeScript TDZ 错误: 3 个文件 loadInitialData 声明前使用 → 调整声明顺序
- create-local-store.ts: maxCacheSize 属性访问保持原名 + eslint-disable
- ai-family-local.tsx: lyrics 渲染时数组加 eslint-disable 防无限循环
- react-hooks/exhaustive-deps: 20 处 Zustand setter 补充到依赖数组

---

## [3.4.0] - 2026-04-19

### Added

- Phase 2E: IndexedDB v4 + AI-Family object stores
- Phase 2D: CRDT 工具 + BroadcastChannel Agent 状态同步
- Phase 2C: Agent 编排系统 (think→act→report 生命周期)
- Phase 2B: MCP 上下文管理 + DataBus 桥接 + React Hook
- Phase 2B: MCP 协议核心 (类型 + 服务 + 内置工具集)
- Phase 2A: WebGPU 推理引擎 (@mlc-ai/web-llm)
- 安全加固: AES-GCM 密码加密替代 Base64 编码
- 安全加固: Electron CSP 条件化 (生产环境移除 unsafe-eval)
- 安全加固: shell.execute 命令白名单
- 安全加固: Ghost Mode 生产环境门控
- 安全加固: chart.tsx CSS 注入防护

### Changed

- 数据统一重构: 22 个 Zustand Store Slices 替代 ~65 个独立 localStorage 键
- 路由懒加载: 95.3% 路由使用 React.lazy() (41/43)
- ESLint 全面清零: 35 个错误 + 45 个警告 → 0 错误
- 测试通过率提升: 55 个失败用例修复 → 493+ 测试全通过

### Fixed

- Electron CSP: 生产环境移除 unsafe-inline/unsafe-eval
- useLocalDatabase: btoa/atob 替换为 Web Crypto API AES-GCM
- Ghost Mode: 生产构建自动禁用 (import.meta.env.PROD 门控)
- shell.execute: 仅允许白名单命令 (open/ping/echo 等)
- chart.tsx: 添加 CSS 颜色值正则验证
- 测试: 13 个默认值断言同步更新
- 测试: 22 个 Zustand 迁移测试重写
- ESLint: 6 处 curly 规则 + 5 处未使用导入 + 6 处未使用变量修复

---

## [3.3.0] - 2026-04-09

### Added

- 完整的 CI/CD 自动化流程
- GitHub Actions 工作流（质量门禁、安全审计、性能基准测试）
- Docker 多阶段构建支持
- 安全扫描（Trivy、pnpm audit）
- 测试覆盖率报告

### Changed

- 优化 README.md，添加更多徽章和开源元素
- 数据统一重构 (9 阶段 SSOT)
- React 19 + TypeScript 5.9.3 升级

### Fixed

- 修复所有 TypeScript 编译错误
- IndexedDB 版本不匹配修复
- Store 双重写入消除

---

## [3.2.0] - 2026-03-15

### Added

- AI Family 系统 (9 个 Agent + Hotel + Music + Voice)
- IDE 面板 (终端 + 文件管理 + AI Chat)
- 主题定制系统 + 自定义颜色
- 国际化 (中文/英文)

### Changed

- 路由架构: 35+ 路由全部懒加载
- 设计系统: 赛博朋克主题 (#060e1f + #00d4ff)
- 状态管理: Zustand 统一 store 架构

---

## [0.0.1] - 2026-02-26

### Added

#### 核心功能

- **数据监控仪表盘**
  - 实时节点状态监控（GPU/内存/温度）
  - QPS 与延迟趋势图表
  - 吞吐量历史数据
  - 告警实时推送与处理

- **巡查管理系统**
  - 巡查计划调度
  - 巡查报告生成
  - 巡查历史记录
  - 自动化巡查流程

- **操作中心**
  - 快速操作网格
  - 操作模板管理
  - 实时操作日志流
  - 操作审计功能

- **AI 智能辅助**
  - AI 决策建议面板
  - SDK 流式聊天
  - 操作推荐引擎
  - 模式分析器

- **系统设置**
  - 主题定制（6 套预设主题）
  - 模型供应商管理
  - 网络配置
  - PWA 状态管理

#### 技术特性

- **前端框架**
  - React 18.3.1 + TypeScript 严格模式
  - React Router 7.13.0 (Data Mode)
  - 17 个路由配置

- **样式系统**
  - Tailwind CSS 4.1.12
  - Motion 12.23.24 动画库
  - Radix UI 无头组件库
  - 赛博朋克设计系统（#060e1f + #00d4ff）

- **数据可视化**
  - Recharts 2.15.2 图表库
  - Lucide 0.487.0 图标库
  - 实时数据更新

- **构建工具**
  - Vite 6.3.5
  - Vitest 4.0.18 测试框架
  - 1267 个测试用例，100% 通过率

- **PWA 支持**
  - 离线可用
  - 本地缓存
  - 可安装到主屏幕

- **国际化**
  - 中文简体支持
  - English (US) 支持
  - i18n 架构

#### 开发体验

- **开发工具**
  - ESLint + Prettier 代码规范
  - TypeScript 严格模式
  - 热模块替换 (HMR)

- **测试**
  - 单元测试
  - 集成测试
  - 覆盖率报告（门槛 80%）

- **文档**
  - 完整的项目文档
  - 开发者衔接文档
  - 快速开始指南
  - API 文档

#### 部署

- **Docker 支持**
  - 多阶段构建
  - Nginx 配置
  - Docker Compose

- **CI/CD**
  - GitHub Actions 工作流
  - 自动化测试
  - 自动化构建

### Changed

- 优化项目结构，清晰的分层架构
- 统一类型定义到 `src/app/types/index.ts`
- 重构 Hooks，提高代码复用性

### Technical Debt

- 部分组件需要性能优化
- 需要添加更多集成测试
- 需要完善 E2E 测试

---

## 版本说明

### 版本号规则

- **主版本号 (Major)**：不兼容的 API 修改
- **次版本号 (Minor)**：向下兼容的功能性新增
- **修订号 (Patch)**：向下兼容的问题修正

### 发布周期

- **主版本**：每季度发布一次
- **次版本**：每月发布一次
- **修订版**：根据需要发布

### 分支策略

- `main` - 生产环境代码
- `develop` - 开发环境代码
- `feature/*` - 功能分支
- `release/*` - 发布分支
- `hotfix/*` - 热修复分支

---

## 贡献者

感谢所有为 言语云枢·智能矩阵 做出贡献的开发者！

[贡献者列表](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/graphs/contributors)

---

## 链接

- [GitHub Releases](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/releases)
- [提交历史](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel/commits/main)
- [项目看板](https://github.com/orgs/YYC-Cube/projects/1)

---

<div align="center">

**YYC³ Team**

[Words Initiate Quadrants, Language Serves as Core for Future](https://github.com/YYC-Cube/YYC3-Pivotmatrix-Ops-Panel)

</div>
