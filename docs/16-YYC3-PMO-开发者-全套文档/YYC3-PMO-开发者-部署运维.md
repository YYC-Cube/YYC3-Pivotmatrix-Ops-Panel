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

## 八、桌面安装包与签名发布

`release.yml` 在版本标签（`v*`）或手动触发时构建三平台安装包，并附加到同版本 Release：

| 平台 | 产物 | Runner | 类型 |
| ---- | ---- | ------ | ---- |
| macOS | `yyc3-pivotmatrix-ops-<版本>-mac-<arch>.dmg` | `macos-latest` | DMG（arm64 + x64） |
| Windows | `yyc3-pivotmatrix-ops-<版本>-win-x64.exe` | `windows-latest` | NSIS |
| Linux | `yyc3-pivotmatrix-ops-<版本>-linux-x64.AppImage` / `.deb` | `ubuntu-24.04` | AppImage + deb |

### 签名与公证（配置后自动生效）

| Secret | 用途 | 缺失时行为 |
| ------ | ---- | ---------- |
| `MAC_CERTIFICATE` | Developer ID Application 证书（base64 编码 `.p12`） | 输出未签名 DMG |
| `MAC_CERTIFICATE_PASSWORD` | 证书口令 | 同上 |
| `APPLE_ID` | 公证账号 | 跳过公证 |
| `APPLE_APP_SPECIFIC_PASSWORD` | App 专用密码 | 跳过公证 |
| `APPLE_TEAM_ID` | 团队 ID | 跳过公证 |
| `WIN_CERTIFICATE` | Windows 代码签名证书（base64 编码 `.pfx`） | 输出未签名 NSIS |
| `WIN_CERTIFICATE_PASSWORD` | 证书口令 | 同上 |

- 证书以 base64 存入 Secrets，工作流通过 `CSC_LINK` / `WIN_CSC_LINK` 注入，electron-builder 自动完成签名；三项 Apple 凭据齐备时追加 `--config.mac.notarize=true` 完成公证。
- 证书缺失时流水线**不失败**，仅输出 `::warning::` 并产出未签名安装包，供内部验证使用。
- 资产上传使用内置 `GITHUB_TOKEN`（`contents: write`）；如需推送到其他仓库或外部存储，再配置个人访问令牌 `GH_TOKEN`。
- CI 验证阶段（`ci.yml`）统一使用 `--dir` 打包，只校验可构建性，不产出安装包、不签名，规避无证书环境限制。

### 安全门禁现状

| 门禁 | 阈值 | 状态 |
| ---- | ---- | ---- |
| Trivy（`fs`） | HIGH / CRITICAL，忽略未修复 | 阻断（`exit-code: 1`） |
| └ 生产依赖 | 同上 | 0 项；`pnpm overrides` 清理 `js-yaml` / `fast-uri` / `ws` / `builder-util-runtime` / `deepmerge-ts` / `basic-ftp` 等 |
| └ 开发工具链 | 同上 | 0 项（`TRIVY_INCLUDE_DEV_DEPS=true`）；工具链已升级至 electron 42.11.18、electron-builder 26.18.0、vite 8.3.7、@playwright/test 1.65.0、@lhci/cli 0.16.0 |
| E2E（Playwright · Chromium） | 全用例通过 | 阻断 |

> 漏洞库源固定为 `ghcr.io/aquasecurity/trivy-db`，避免部分网络下 `mirror.gcr.io` 超时；归档目录与构建产物通过 `TRIVY_SKIP_DIRS` 排除。
> 工具链升级后本地需执行 `pnpm exec playwright install chromium`，否则 E2E 会因浏览器二进制版本不匹配直接失败。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.1.0 | 2026-11-10 | 新增桌面安装包签名发布章节、Secrets 清单与安全门禁现状（E2E / Trivy 转硬门禁） | YYC³ Team |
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
