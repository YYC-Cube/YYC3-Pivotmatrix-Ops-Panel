---
file: YYC3-PMO-开发者-测试策略.md
title: YYC³ 开发者测试策略 — 言语云枢·智能矩阵
description: Vitest 单元测试与 Playwright 端到端测试的分层、Mock 约定、分片执行与覆盖率棘轮机制
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [testing, vitest, playwright, coverage]
category: guide
language: zh-CN
audience: developers,qa
complexity: intermediate
---

# YYC³ 开发者测试策略 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、测试分层

| 层级 | 工具 | 覆盖目标 | 目录 |
| ---- | ---- | -------- | ---- |
| 单元测试 | Vitest + Testing Library | `lib/`、`hooks/`、`stores/`、核心组件 | `src/app/__tests__/` |
| 集成测试 | Vitest（组件组合） | 页面容器 + 数据流 | `src/app/__tests__/` |
| 端到端 | Playwright | 登录 → 监控 → 巡检 → 告警主链路 | `e2e/` |
| 性能门禁 | Lighthouse CI | 首屏性能、可访问性、最佳实践 | `lighthouserc.js` |

## 二、单元测试约定

```tsx
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

vi.mock("../hooks/useI18n", () => ({
  useI18n: () => ({ t: (k: string) => k, locale: "zh-CN", setLocale: vi.fn() }),
}));

afterEach(() => cleanup());

describe("AlertRulesPanel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("渲染告警规则标题", () => {
    render(<AlertRulesPanel />);
    expect(screen.getByText("alertRules.title")).toBeInTheDocument();
  });
});
```

强制约定：

1. 文件首行声明 `@vitest-environment jsdom`（依赖 DOM 时）。
2. 外部依赖重库（`recharts`、`react-router`）一律 mock。
3. 每个用例结束调用 `cleanup()`，避免 DOM 残留串扰。
4. 断言面向用户可见行为（文本、角色、`data-testid`），不耦合内部实现。
5. 异步断言使用 `findBy*` / `waitFor`，禁止固定 `setTimeout`。

## 三、Mock 策略

| 对象 | 方式 | 说明 |
| ---- | ---- | ---- |
| Recharts | `vi.mock("recharts")` | 仅渲染容器，避免 SVG 布局计算 |
| React Router | mock `useNavigate` / `useLocation` | 隔离路由副作用 |
| WebSocket | 注入模拟数据源 | 对应 `simulated` 连接态 |
| Electron IPC | mock `window.electronAPI` | 浏览器环境无 IPC |
| 时间 | `vi.useFakeTimers()` | 涉及轮询、超时逻辑时必须使用 |

`src/app/__tests__/setup.ts` 已提供 `ResizeObserver`、`IntersectionObserver`、`matchMedia` 等 jsdom 缺失 API 的替身。

## 四、端到端测试

```bash
pnpm test:e2e          # 无头执行
pnpm test:e2e:headed   # 观察执行过程
pnpm test:e2e:ui       # Playwright UI 调试
```

- `playwright.config.ts` 中 `webServer` 自动拉起 `pnpm dev`（端口 3218），无需手工启动。
- 运行环境：Chromium / Firefox / WebKit 三内核，CI 下串行（`workers: 1`）并开启 2 次重试。
- 失败自动留存截图、视频与 trace，产物位于 `test-results/`。
- 单测超时 120s、断言超时 15s：Vite 冷启动需预构建依赖，放宽阈值避免硬门禁抖动。

> **当前 CI 状态**：`e2e/app.spec.ts` 已随路由重构同步（v2.0.0，基于 `data-testid` 定位），CI 中移除 `continue-on-error`，以 Chromium 单内核**硬门禁**运行；报告与失败截图照常归档。Firefox / WebKit 待选择器稳定后再纳入矩阵。

核心链路用例清单：

| 编号 | 链路 | 断言重点 |
| ---- | ---- | -------- |
| E2E-01 | 登录页可用性 | 标题、邮箱/密码输入、提交按钮可见 |
| E2E-02 | 错误凭证 | 提交后出现 `login-error` 提示 |
| E2E-03 | Ghost Mode 登录 | 进入主面板，搜索框与通知徽标可见 |
| E2E-04 | 会话持久化 + 深链 | 刷新/跳转 `#/settings` 后仍保持会话 |
| E2E-05 | 移动端布局 | 390×844 视口下顶栏与抽屉入口可渲染 |

## 五、CI 执行与分片

```bash
pnpm test:ci --shard=1/4 --coverage   # CI 四片并行
```

- 4 个分片并行执行，任一失败即整体失败。
- 覆盖率上传 Codecov，按 shard 打标，便于定位缺口。

## 六、覆盖率棘轮

| 规则 | 说明 |
| ---- | ---- |
| 只升不降 | 合并后覆盖率不得低于合并前基线 |
| 基线维护 | 基线值记录在 CI 配置或 Codecov 配置中，调整需 PR 说明原因 |
| 必测区 | `src/app/lib/`、`src/app/hooks/`、`src/app/stores/` |
| 排除项 | `src/app/components/ui/`（外部设计系统封装） |

## 七、缺陷回归

每修复一个线上缺陷，必须补一条可复现该缺陷的用例，并在用例注释中标注缺陷单号，防止回归。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.1.0 | 2026-11-10 | E2E 转为硬门禁（移除 `continue-on-error`），用例清单对齐 `e2e/app.spec.ts` v2.0.0，补充超时阈值说明 | YYC³ Team |
| v1.0.0 | 2026-11-10 | 首次建立测试策略，覆盖分层、Mock、E2E 主链路、分片与覆盖率棘轮 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
