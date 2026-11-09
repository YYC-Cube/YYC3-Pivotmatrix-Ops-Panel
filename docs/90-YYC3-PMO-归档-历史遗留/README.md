---
file: README.md
title: YYC³ 归档目录 — 历史遗留物
description: 存放已失效的流水线副本、弃用工具配置与历史构建残留，只读不维护
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: archived
tags: [archive, legacy, ci]
category: general
language: zh-CN
audience: maintainers
complexity: basic
---

# YYC³ 归档目录 — 历史遗留物

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、目录定位

本目录**只读**，用于保留历史资产以支撑追溯，不参与构建、不被 CI 引用。新增内容需在本文登记后方可移入。

## 二、清单

| 文件 | 原位置 | 归档原因 | 替代物 |
| ---- | ------ | -------- | ------ |
| `YYC3-PMO-归档-CI-legacy.yml` | `workflows/ci.yml` | 与 `.github/workflows/ci.yml` 功能重复，且覆盖率门槛与当前门禁不一致 | `.github/workflows/ci.yml` |

> npm 锁文件 `package-lock.json` 与 `bunfig.toml` 未纳入本目录，已移至本地 `archives/2026-11-10/`（被 `.gitignore` 忽略），避免污染版本库。

## 三、使用约束

1. 归档文件禁止被任何工作流、脚本或文档引用为「当前方案」。
2. 如需复活某项历史配置，必须先在 `docs/17-YYC3-PMO-项目治理-开源运营/` 立项说明，再迁移出本目录。
3. 每半年复核一次归档清单，确认仍具追溯价值。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 新建归档目录，移入历史 CI 副本 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
