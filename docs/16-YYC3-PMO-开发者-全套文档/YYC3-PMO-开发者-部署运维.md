---
file: YYC3-PMO-开发者-部署运维.md
title: YYC³ 开发者部署运维 — 言语云枢·智能矩阵
description: 节点分配、Docker 多阶段构建、Pages 发布、RSYNC 同步、健康检查、回滚与监控方案
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-10
updated: 2026-11-10
status: stable
tags: [deployment, ops, docker, rollback, monitoring]
category: guide
language: zh-CN
audience: developers,ops
complexity: advanced
---

# YYC³ 开发者部署运维 — 言语云枢·智能矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、节点分配

| 节点 | 部署内容 | 资源配额建议 | 健康检查 |
| ---- | -------- | ------------ | -------- |
| `yyc3-45` | Nginx、应用容器、静态资源、PG15 主备、Redis 7 | 应用 2C4G，PG 4C8G，Redis 1C1G | `/healthz`、`pg_isready`、`redis-cli ping` |
| `yyc3-33` | 反向代理、TLS 终止、限流 | 2C2G | 上游探活（`/healthz`） |
| `yyc3-n1/n2` | 推理服务（Ollama 等） | 按 GPU 显存规划 | `:11434/api/tags` 探活 |
| `yyc3-22` | 构建与打包，不承载线上流量 | — | — |
| `yyc3-77/66` | 兼容性测试、灾备演练 | — | — |

**域名真源**：`public/CNAME` = `ops.yyc3.top`。GitHub Pages 工作流会校验该文件与部署域名一致，不一致直接失败。

## 二、容器化构建

```bash
# 本地构建
docker build -t yyc3-pivotmatrix-ops-panel:local .

# 本地编排（应用 + Nginx + Prometheus + Grafana）
docker compose -f docker-compose.yml up -d

# 生产编排（应用 + PG15 + Redis + Nginx + 监控）
docker compose -f docker-compose.prod.yml up -d
```

Dockerfile 采用多阶段构建：`node:20` 构建 → `nginx:alpine` 运行，运行期不保留 Node 与源码。

| 端口 | 用途 |
| ---- | ---- |
| 3218 | 本地开发服务器 |
| 8080 | 容器内 Nginx |
| 3118 | 宿主机映射端口 |
| 443 | 公网入口（`yyc3-33`） |

## 三、发布流程

```text
Git 标签 / 合并 main
   → CI 三道门禁（质量 / 测试 / 构建）
   → 产物打包 + SHA256 清单
   → RSYNC 同步至 yyc3-45
   → 健康检查 /healthz
   → 通过：切换流量；失败：自动回滚
```

关键约束：

1. **禁止硬编码节点 IP**：目标主机、端口、凭证全部来自环境变量或 CI Secrets。
2. 产物必须附带 SHA256 校验清单，同步后逐项比对。
3. 发布窗口内保留上一版本镜像与静态产物，供分钟级回滚。

## 四、GitHub Pages 发布

`deploy-pages.yml` 的构建阶段包含三项硬校验：

1. `public/CNAME` 存在；
2. `public/CNAME` 与 `vars.CUSTOM_DOMAIN`（缺省 `ops.yyc3.top`）一致；
3. 产物包含 `dist/index.html` 与 `dist/CNAME`。

配置仓库变量：

| 变量 | 用途 | 缺省 |
| ---- | ---- | ---- |
| `CUSTOM_DOMAIN`（Actions Variable） | 自定义域名 | `ops.yyc3.top` |
| `SLACK_WEBHOOK_URL`（Secret，可选） | 部署通知 | 未配置则不发送 |

## 五、回滚

| 场景 | 动作 | 目标耗时 |
| ---- | ---- | -------- |
| 应用发布异常 | 重新拉起上一镜像标签（`sha-xxxx` / `vX.Y.Z`） | < 2 分钟 |
| 静态资源异常 | Nginx `root` 指回上一版本目录 | < 1 分钟 |
| 数据库迁移异常 | 执行对应 `down` 迁移，必要时基于 WAL 做 PITR | 按数据量评估 |
| Pages 发布异常 | 回退至上一成功部署记录并重新发布 | < 5 分钟 |

每季度在 `yyc3-66` 执行一次完整回滚演练，演练记录归档至 `docs/05-YYC3-CP-IM-项目部署-文档闭环/`。

## 六、监控与告警

| 指标 | 采集方式 | 阈值 |
| ---- | -------- | ---- |
| 服务可用性 | Prometheus Job `pivotmatrix_ops` | 连续 3 次探测失败 |
| 接口 P95 延迟 | Nginx 日志 / 应用埋点 | > 800ms 持续 5 分钟 |
| GPU 利用率 | DGX exporter | > 95% 持续 15 分钟 |
| 磁盘水位 | NAS exporter | > 85% |
| 备份结果 | 备份任务日志 | 任一失败立即告警 |

告警分级：`info` / `warning` / `error` / `critical`，其中 `critical` 需电话或即时通讯直达值班人。

## 七、备份与容灾

| 对象 | 策略 | 保留 |
| ---- | ---- | ---- |
| PostgreSQL | 每日全量 + WAL 归档，主备流复制 | 全量 30 天，WAL 7 天 |
| Redis | AOF `everysec` + 每日 RDB | 7 天 |
| 静态产物 | 每版本归档 + SHA256 清单 | 最近 3 个版本 |
| 配置 | 脱敏后纳入版本库，密钥留在密钥管理 | 永久 |

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-10 | 首次建立部署运维文档，覆盖节点分配、容器化、发布、回滚、监控与容灾 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
