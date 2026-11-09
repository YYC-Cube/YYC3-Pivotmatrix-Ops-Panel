---
file: YYC3-PMO-开发者-贡献发布.md
title: YYC³ 开发者贡献与发布 — 言语云枢·智能矩阵
description: 分支模型、Conventional Commits 提交规范、PR 检查清单、版本号与发布流程
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [contributing, release, git, workflow]
category: guide
language: zh-CN
audience: developers,maintainers
complexity: basic
---

# YYC³ 开发者贡献与发布 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、分支模型

| 分支 | 用途 | 规则 |
| ---- | ---- | ---- |
| `main` | 稳定发布分支 | 受保护，仅允许 PR 合并 |
| `develop` | 集成分支 | 功能分支合并至此，定期合入 `main` |
| `feature/<name>` | 功能开发 | 从 `develop` 切出，命名 kebab-case |
| `fix/<name>` | 缺陷修复 | 从 `main` 切出，修复后合回 `main` 与 `develop` |
| `chore/<name>` | 构建、依赖、文档 | 同功能分支流程 |

## 二、提交规范（Conventional Commits）

```text
<type>(<scope>): <subject>

<body>

<footer>
```

| type | 含义 |
| ---- | ---- |
| `feat` | 新增功能 |
| `fix` | 缺陷修复 |
| `docs` | 文档变更 |
| `refactor` | 重构（不改变外部行为） |
| `test` | 测试相关 |
| `chore` | 构建、依赖、工具链 |
| `perf` | 性能优化 |
| `ci` | CI 配置变更 |

示例：

```text
feat(alerts): 支持告警规则按节点标签聚合

- 新增标签匹配逻辑
- 规则保存后即时刷新列表

Refs: #128
```

约束：`subject` 不超过 50 字符，使用中文描述业务价值；破坏性变更需在 footer 标注 `BREAKING CHANGE:`。

## 三、PR 检查清单

提交 PR 前逐项确认：

- [ ] `pnpm type-check` 零错误
- [ ] `pnpm lint` 无 error
- [ ] `pnpm check-headers` 通过
- [ ] 新增逻辑具备单测，核心链路补充 E2E
- [ ] 中英文词条同步（`zh-CN.ts` / `en-US.ts`）
- [ ] 无硬编码密钥、IP、令牌
- [ ] 无新增循环依赖
- [ ] 相关文档已更新（`docs/16-YYC3-PMO-开发者-全套文档/`）
- [ ] PR 描述包含「变更动机 / 影响范围 / 验证方式」

PR 标题同样遵循 Conventional Commits。

## 四、版本与发布

版本号遵循 **SemVer**：`MAJOR.MINOR.PATCH`。

| 变更类型 | 版本递增 |
| -------- | -------- |
| 破坏性变更 | MAJOR |
| 向后兼容的新功能 | MINOR |
| 向后兼容的修复 | PATCH |

发布步骤：

```bash
# 1. 更新版本号与变更日志
pnpm version <major|minor|patch> --no-git-tag-version

# 2. 提交变更
git commit -am "chore(release): vX.Y.Z"

# 3. 打标签并推送，触发 Release Automation
git tag vX.Y.Z
git push origin main --follow-tags
```

`release.yml` 将依次执行：标签格式校验 → 测试 → 构建 → 生成发布包（`tar.gz` / `zip`）→ 创建 GitHub Release → 推送 GHCR 镜像。

标签格式要求：`vMAJOR.MINOR.PATCH`，预发布版本可带后缀（如 `v3.6.0-rc.1`）。

## 五、发布产物

| 产物 | 说明 |
| ---- | ---- |
| `release-vX.Y.Z.tar.gz` | 静态站点压缩包 |
| `release-vX.Y.Z.zip` | 静态站点压缩包（Windows 友好） |
| `ghcr.io/<repo>:vX.Y.Z` | 容器镜像（含语义化标签与 `sha-` 标签） |
| `build-info.json` | 版本、提交、构建时间、构建人 |

## 六、回滚与热修

1. 线上问题优先回滚（重新部署上一标签），再定位根因。
2. 热修分支从 `main` 切出，修复合并后立即发 PATCH 版本。
3. 回滚操作与热修记录必须写入 `CHANGELOG.md` 与对应发布说明。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 首次建立贡献与发布规范，覆盖分支模型、提交规范、PR 清单、版本与回滚 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
