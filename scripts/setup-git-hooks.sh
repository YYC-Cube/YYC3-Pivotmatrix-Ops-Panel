#!/bin/bash
# ============================================================
# YYC³（YanYuCloudCube™ · 注册商标）
# 言启象限 | 语枢未来
# 万象归元于云枢 | 深栈智启新纪元
# ============================================================
# 安装版本化 Git Hooks（scripts/git-hooks），不再复制到 .git/hooks
# ============================================================
set -euo pipefail

HOOKS_DIR="scripts/git-hooks"

if [ ! -d "$HOOKS_DIR" ]; then
  echo "❌ 未找到 $HOOKS_DIR"
  exit 1
fi

chmod +x "$HOOKS_DIR"/*
git config core.hooksPath "$HOOKS_DIR"

echo "✅ Git hooks 已启用：core.hooksPath = $HOOKS_DIR"
echo ""
echo "当前生效的 hooks："
ls -1 "$HOOKS_DIR"
echo ""
echo "跳过检查（不推荐）：git commit --no-verify"
