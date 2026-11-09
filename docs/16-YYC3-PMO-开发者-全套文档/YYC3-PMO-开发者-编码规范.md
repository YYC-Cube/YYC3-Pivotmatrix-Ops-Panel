---
file: YYC3-PMO-开发者-编码规范.md
title: YYC³ 开发者编码规范 — 言语云枢·智能矩阵
description: TypeScript 类型约束、命名规则、组件与 Hook 写法、样式与国际化约定、标头标尾要求
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [standard, coding, typescript, convention]
category: policy
language: zh-CN
audience: developers
complexity: intermediate
---

# YYC³ 开发者编码规范 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、TypeScript 约束

| 规则 | 要求 | 反例 |
| ---- | ---- | ---- |
| 严格模式 | 保持 `strict: true`，不得局部关闭 | `// @ts-ignore` 掩盖类型错误 |
| 隐式 any | 零容忍；无法推断时必须显式标注 | `function parse(data) {}` |
| 类型出口 | 公共类型统一放 `src/app/types/index.ts` | 组件内重复定义同名类型 |
| 未使用变量 | 以 `_` 前缀标注 | `const item = ...` 未使用 |
| 类型导入 | 仅类型使用 `import type` | 运行时导入类型导致打包冗余 |
| 断言 | 优先类型守卫与 `satisfies`，慎用 `as` | `data as any` |

## 二、命名规则

| 对象 | 规则 | 示例 |
| ---- | ---- | ---- |
| 组件文件 | PascalCase.tsx | `DataMonitoring.tsx`、`AlertRulesPanel.tsx` |
| Hook 文件 | camelCase.ts，`use` 前缀 | `useWebSocketData.ts` |
| 工具函数 | camelCase.ts | `formatDate.ts` |
| 类型 / 接口 | PascalCase，语义后缀 `Type` / `State` / `Config` / `Record` | `NodeStatusType`、`NetworkConfig` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| 路由路径 | kebab-case | `/connection-monitor` |
| CSS 类名 | Tailwind 工具类，业务语义组合 | `flex items-center gap-2` |
| 测试文件 | 源文件名 + `.test.ts(x)` | `useSettingsStore.test.ts` |
| 文档文件 | `YYC3-` + 中文描述 + `.md` | `YYC3-PMO-开发者-编码规范.md` |

**双命名标准**：前端 UI 层使用 `camelCase`；与 PostgreSQL 列对齐的数据库行使用 `snake_case`，由 `toXxxData()` 转换函数收口，禁止在组件里直接消费数据库字段名。

## 三、组件规范

```tsx
// 1. 导入顺序：React → 类型 → 组件 → Hook → 工具
import { useState } from "react";
import type { NodeData } from "../types";
import { Button } from "./ui/button";
import { useI18n } from "../hooks/useI18n";

interface NodeCardProps {
  node: NodeData;
  onSelect?: (id: string) => void;
}

// 2. 显式 Props 接口 + 默认值写在解构处
export function NodeCard({ node, onSelect }: NodeCardProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);

  // 3. 事件处理以 handle 前缀命名
  const handleToggle = () => setExpanded((prev) => !prev);

  return (
    <button type="button" onClick={handleToggle} aria-expanded={expanded}>
      {t("node.name")}：{node.name}
    </button>
  );
}
```

约束：

1. 组件只接收 Props，不直接读取全局单例；数据经 Hook 注入。
2. 列表渲染必须提供稳定 `key`，禁止使用数组下标。
3. 交互元素使用语义标签（`button` / `a`），并补齐 `aria-*`。
4. 单文件超过 300 行需评估拆分（页面容器 + 展示子组件）。
5. 禁止在组件内硬编码中文文案，统一走 `useI18n()`。

## 四、Hook 规范

| 模式 | 用途 | 示例 |
| ---- | ---- | ---- |
| `useXxxData` | 数据获取与订阅 | `useWebSocketData` |
| `useXxxConfig` | 配置读写 | `useNetworkConfig` |
| `useXxxStore` | Zustand 切片 | `useSettingsStore` |
| `useXxxMode` | 环境 / 设备模式检测 | `useMobileView` |

Hook 返回值统一为对象，便于扩展：`{ data, loading, error, refresh }`。

## 五、样式规范

- 设计 Token 优先：颜色、间距、圆角走 Tailwind 主题变量，禁止散落十六进制色值。
- 主题色：深蓝底 `#060e1f` + 青色主色 `#00d4ff`。
- 禁止内联 `style` 承载可复用样式；仅动态计算值（如进度条宽度）允许内联。
- 响应式采用移动优先，断点由 `useMobileView` 统一暴露。

## 六、国际化

```ts
const { t, locale, setLocale } = useI18n();

t("nav.dataMonitor");                 // 简单词条
t("common.nMinutesAgo", { n: 5 });    // 带变量
```

新增词条必须**同时**写入 `src/app/i18n/zh-CN.ts` 与 `en-US.ts`，缺失词条会回退为 key 字符串，属于缺陷。

## 七、错误处理

- 全局错误分类：`NETWORK` / `PARSE` / `AUTH` / `RUNTIME` / `VALIDATION` / `STORAGE`。
- 异步调用必须 `try/catch` 或链路兜底，禁止静默吞异常（可用 `console.warn` 但需附上下文）。
- 页面级异常由 `ErrorBoundary` 承接；模块级异常由路由包裹的 `ErrorBoundary level="module"` 承接。
- 用户可感知的错误必须给出可操作提示，禁止只显示错误码。

## 八、安全红线

1. 禁止在前端代码中出现任何密钥、令牌、节点 IP 明文。
2. 所有用户输入在进入业务逻辑前经 Zod 校验。
3. `dangerouslySetInnerHTML` 仅允许渲染经过净化的报告内容。
4. 终端与文件操作必须在 Electron IPC 白名单内执行。

## 九、标头标尾

新增文件必须包含团队标准标头：

```ts
// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
```

CI 通过 `pnpm check-headers` 强校验。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 首次建立编码规范，覆盖类型、命名、组件、Hook、样式、i18n、错误处理与安全红线 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
