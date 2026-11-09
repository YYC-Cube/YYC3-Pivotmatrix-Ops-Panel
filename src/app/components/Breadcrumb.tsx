/**
 * @file: Breadcrumb.tsx
 * @description: 面包屑导航 — 情境感知路径指示器
  * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-08
 * @updated: 2026-11-10
 * @status: active
 * @tags: [module]
*/

import { Activity, ChevronRight, Layers, Monitor, ShieldCheck, Wrench } from "lucide-react";
import React from "react";
import { useLocation, useNavigate } from "react-router";
import { useI18n } from "../hooks/useI18n";

/* ── 路径映射：路径 → 可读标签 ── */
const PATH_LABELS: Record<string, string> = {
  "/": "nav.dashboard",
  "/connection-monitor": "nav.connectionMonitor",
  "/host-files": "nav.hostFiles",
  "/connection-test": "nav.connectionTest",
  "/performance": "nav.performance",
  "/follow-up": "nav.followUp",
  "/follow-up-manager": "nav.followUpManager",
  "/patrol": "nav.patrol",
  "/alerts": "nav.alertRules",
  "/security": "nav.securityMonitor",
  "/operations": "nav.operations",
  "/terminal": "nav.terminal",
  "/files": "nav.fileManager",
  "/loop": "nav.serviceLoop",
  "/reports": "nav.reportExport",
  "/export-center": "nav.exportCenter",
  "/database": "nav.database",
  "/db-connections": "nav.dbConnections",
  "/ai": "nav.aiDecision",
  "/models": "modelProvider.title",
  "/ai-diagnosis": "nav.aiDiagnostics",
  "/architecture": "nav.architecture",
  "/env-config": "nav.envConfig",
  "/audit": "nav.audit",
  "/users": "nav.userMgmt",
  "/settings": "nav.settings",
  "/unified-settings": "nav.unifiedSettings",
  "/pwa": "nav.pwa",
  "/data-editor": "nav.dataEditor",
  "/storage": "nav.storage",
  "/config-center": "nav.configCenter",
  "/variables": "nav.variables",
  "/design-system": "nav.designSystem",
  "/dev-guide": "nav.devGuide",
  "/theme": "nav.theme",
  "/ide": "nav.ide",
  "/refactoring": "nav.refactoring",
};

/* ── 分类图标映射 ── */
const CATEGORY_ICONS: Record<string, React.ElementType> = {
  devices: Monitor,
  monitor: Activity,
  ops: Wrench,
  gateway: Layers,
  admin: ShieldCheck,
};

/* ── 分类 ID 映射：路径 → 分类 ── */
const CATEGORY_MAP: Record<string, string> = {
  "/": "devices",
  "/connection-monitor": "devices",
  "/host-files": "devices",
  "/connection-test": "devices",
  "/performance": "devices",
  "/follow-up": "monitor",
  "/follow-up-manager": "monitor",
  "/patrol": "monitor",
  "/alerts": "monitor",
  "/security": "monitor",
  "/operations": "ops",
  "/terminal": "ops",
  "/files": "ops",
  "/loop": "ops",
  "/reports": "ops",
  "/export-center": "ops",
  "/database": "ops",
  "/db-connections": "ops",
  "/ai": "gateway",
  "/models": "gateway",
  "/ai-diagnosis": "gateway",
  "/architecture": "gateway",
  "/env-config": "gateway",
  "/audit": "admin",
  "/users": "admin",
  "/settings": "admin",
  "/unified-settings": "admin",
  "/pwa": "admin",
  "/data-editor": "admin",
  "/storage": "admin",
  "/config-center": "admin",
  "/variables": "admin",
  "/design-system": "admin",
  "/dev-guide": "admin",
  "/theme": "admin",
  "/ide": "admin",
  "/refactoring": "admin",
};

const CATEGORY_LABELS: Record<string, string> = {
  devices: "nav.catDevices",
  monitor: "nav.catMonitor",
  ops: "nav.catOps",
  gateway: "nav.catGateway",
  admin: "nav.catAdmin",
};

export function Breadcrumb() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();
  const path = location.pathname;

  const catId = CATEGORY_MAP[path];
  if (catId === undefined) { return null; }

  const CatIcon = CATEGORY_ICONS[catId];
  const labelKey = PATH_LABELS[path];

  return (
    <nav className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(0,212,255,0.4)" }}>
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-1 hover:text-[#00d4ff] transition-colors"
      >
        <span>YYC³</span>
      </button>
      <ChevronRight className="w-3 h-3" style={{ opacity: 0.4 }} />
      <button
        onClick={() => navigate(path)}
        className="flex items-center gap-1 hover:text-[#00d4ff] transition-colors"
      >
        {CatIcon && <CatIcon className="w-3 h-3" />}
        <span>{t(CATEGORY_LABELS[catId] || catId)}</span>
      </button>
      {labelKey && (
        <>
          <ChevronRight className="w-3 h-3" style={{ opacity: 0.4 }} />
          <span className="text-[rgba(0,212,255,0.65)]">{t(labelKey)}</span>
        </>
      )}
    </nav>
  );
}
