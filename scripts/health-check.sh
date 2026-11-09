#!/bin/bash
# YYC³ Matrix 自动化健康检测
# 运行方式: bash scripts/health-check.sh

set +e

PASS=0; FAIL=0; WARN=0; TOTAL=0
PORT=3219
BASE="http://localhost:${PORT}"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'

ok()   { TOTAL=$((TOTAL+1)); PASS=$((PASS+1));   echo "  ${GREEN}✅ PASS${NC} $1"; }
fail() { TOTAL=$((TOTAL+1)); FAIL=$((FAIL+1));   echo "  ${RED}❌ FAIL${NC} $1"; }
warn() { TOTAL=$((TOTAL+1)); WARN=$((WARN+1));   echo "  ${YELLOW}⚠️  WARN${NC} $1"; }
head() { echo ""; echo "${CYAN}━━━ $1 ━━━${NC}"; }

echo "=========================================="
echo "  YYC³ Matrix 健康检测"
echo "  $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================="

# ━━━ 1. 服务器 ━━━
head "1. 服务器状态"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" "${BASE}/" --max-time 5 2>/dev/null)
if [ "$HTTP" = "200" ]; then ok "Vite服务器响应 200"; else fail "Vite服务器响应 $HTTP (期望200)"; fi

HTTP_HASH=$(curl -s -o /dev/null -w "%{http_code}" "${BASE}/#/ide" --max-time 5 2>/dev/null)
if [ "$HTTP_HASH" = "200" ]; then ok "Hash路由可访问"; else fail "Hash路由响应 $HTTP"; fi

# ━━━ 2. 静态资源 ━━━
head "2. 静态资源 / 图标"

for ICON in \
  "/yyc3-icons/macOS/32.png" \
  "/yyc3-icons/macOS/64.png" \
  "/yyc3-icons/macOS/128.png" \
  "/yyc3-icons/macOS/512.png" \
  "/yyc3-icons/Web App/favicon-16.png" \
  "/yyc3-icons/Web App/favicon-32.png" \
  "/yyc3-icons/Web App/android-chrome-192.png" \
  "/yyc3-icons/Web App/android-chrome-512.png" \
  "/yyc3-icons/iOS/iPhone App 2x.png" \
  "/manifest.json" \
; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE}${ICON}" --max-time 3 2>/dev/null)
  if [ "$CODE" = "200" ]; then ok "${ICON}"; else fail "${ICON} → $CODE"; fi
done

# ━━━ 3. JS/CSS 入口 ━━━
head "3. JS/CSS 入口文件"

MAIN_TS=$(curl -s -o /dev/null -w "%{http_code}" "${BASE}/src/main.tsx" --max-time 5 2>/dev/null)
if [ "$MAIN_TS" = "200" ] || [ "$MAIN_TS" = "302" ]; then ok "/src/main.tsx 可达 ($MAIN_TS)"; else fail "/src/main.tsx → $MAIN_TS"; fi

INDEX_HTML=$(curl -s "${BASE}/" --max-time 5 2>/dev/null)
if echo "$INDEX_HTML" | grep -q 'id="root"'; then ok "index.html 包含 #root"; else fail "index.html 缺少 #root"; fi
if echo "$INDEX_HTML" | grep -q 'manifest.json'; then ok "PWA manifest 已链接"; else warn "PWA manifest 未链接"; fi
if echo "$INDEX_HTML" | grep -q 'favicon'; then ok "Favicon 已配置"; else warn "Favicon 未配置"; fi

# ━━━ 4. 关键模块导入 ━━━
head "4. 关键模块文件存在性"

PROJECT_ROOT="/Volumes/Development/yyc3-77/YYC3-AI-PAI/YYC3-CloudIntelli-Matrix"

for FILE in \
  "src/app/App.tsx" \
  "src/app/routes.tsx" \
  "src/app/components/Layout.tsx" \
  "src/app/components/ide/IDELayout.tsx" \
  "src/app/components/ide/AIChatPanel.tsx" \
  "src/app/components/ide/FileExplorer.tsx" \
  "src/app/components/ide/CodePreviewPanel.tsx" \
  "src/app/components/ide/IDETerminal.tsx" \
  "src/app/components/ide/IDETopBar.tsx" \
  "src/app/components/ide/IDEStatusBar.tsx" \
  "src/app/components/SDKChatPanel.tsx" \
  "src/app/components/CodeEditor.tsx" \
  "src/app/components/HotelDashboard.tsx" \
  "src/app/components/AIFamilyPage.tsx" \
  "src/app/hooks/useBigModelSDK.ts" \
  "src/app/lib/zhipu-ai-service.ts" \
  "src/app/store/index.ts" \
  "src/app/store/slices/provider-slice.ts" \
  "src/app/store/slices/sdk-session-slice.ts" \
  "src/app/store/slices/model-slice.ts" \
  "electron/main.ts" \
  "electron/preload.ts" \
  ".env" \
  "package.json" \
  "vite.config.ts" \
; do
  if [ -f "${PROJECT_ROOT}/${FILE}" ]; then ok "${FILE}"; else fail "${FILE} 缺失!"; fi
done

# ━━━ 5. node_modules ━━━
head "5. 依赖状态"

if [ -d "${PROJECT_ROOT}/node_modules" ]; then
  ok "node_modules 存在"
  COUNT=$(ls "${PROJECT_ROOT}/node_modules" | grep -v "^\." | wc -l | tr -d ' ')
  ok "已安装 ${COUNT} 个包"
else
  fail "node_modules 不存在!"
fi

# ━━━ 6. .env 配置 ━━━
head "6. 环境配置"

ENV_FILE="${PROJECT_ROOT}/.env"
if grep -q "ZHIPU_API_KEY=." "$ENV_FILE" 2>/dev/null; then ok "ZHIPU_API_KEY 已配置"; else fail "ZHIPU_API_KEY 未配置"; fi
if grep -q "VITE_ENABLE_GHOST_MODE=true" "$ENV_FILE" 2>/dev/null; then ok "Ghost Mode 已启用"; else warn "Ghost Mode 未启用"; fi
if grep -q "VITE_ENABLE_AI_ASSISTANT=true" "$ENV_FILE" 2>/dev/null; then ok "AI助手已启用"; else warn "AI助手未启用"; fi
if grep -q "VITE_WS_URL=." "$ENV_FILE" 2>/dev/null; then ok "WebSocket URL 已配置"; else warn "WebSocket URL 未配置"; fi
if grep -q "OLLAMA_HOST=." "$ENV_FILE" 2>/dev/null; then ok "Ollama Host 已配置"; else warn "Ollama Host 未配置"; fi

# ━━━ 7. API连通性 ━━━
head "7. AI服务连通性"

# 智谱API
ZHIPU_KEY=$(grep "ZHIPU_API_KEY=" "$ENV_FILE" 2>/dev/null | cut -d'=' -f2)
if [ -n "$ZHIPU_KEY" ]; then
  ZHIPU_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Authorization: Bearer ${ZHIPU_KEY}" \
    "https://open.bigmodel.cn/api/paas/v4/models" \
    --max-time 10 2>/dev/null)
  if [ "$ZHIPU_CODE" = "200" ]; then ok "智谱API连通 (200)"; elif [ "$ZHIPU_CODE" = "000" ]; then warn "智谱API超时 (网络受限)"; else warn "智谱API响应 $ZHIPU_CODE"; fi
else
  fail "无法测试智谱API (KEY为空)"
fi

# Ollama本地
OLLAMA_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:11434/api/tags" --max-time 3 2>/dev/null)
if [ "$OLLAMA_CODE" = "200" ]; then ok "Ollama本地服务可达"; else warn "Ollama未运行 ($OLLAMA_CODE) — DGX环境启用即可"; fi

# ━━━ 8. Vite HMR ━━━
head "8. 开发服务器详情"

VITE_PID=$(lsof -ti :${PORT} 2>/dev/null | head -1)
if [ -n "$VITE_PID" ]; then ok "端口 ${PORT} 有进程 (PID: ${VITE_PID})"; else fail "端口 ${PORT} 无进程"; fi

# ━━━ 结果 ━━━
echo ""
echo "=========================================="
echo -e "  总计: ${TOTAL} 项"
echo -e "  ${GREEN}通过: ${PASS}${NC}  ${RED}失败: ${FAIL}${NC}  ${YELLOW}警告: ${WARN}${NC}"
echo "=========================================="

if [ $FAIL -eq 0 ]; then
  echo -e "  ${GREEN}🎉 核心功能全部就绪!${NC}"
else
  echo -e "  ${RED}有 ${FAIL} 项需要修复，见上方详情${NC}"
fi
echo ""
