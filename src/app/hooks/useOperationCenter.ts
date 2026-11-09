/**
 * @file: useOperationCenter.ts
 * @description: 操作中心状态管理 Hook · 基于 operation-slice 的统一数据管理
 * @author: YanYuCloudCube Team
 * @version: v2.0.0
 * @created: 2026-02-26
 * @updated: 2026-04-25
 * @status: active
 * @tags: [hook],[operation-center],[management]
 *
 * @brief: 操作中心状态管理 — 已从本地 useState 迁移至 operation-slice
 * @details:
 * - 快速操作、模板、日志统一从 Zustand store 获取
 * - 支持 UI 页面编辑、增加、删除
 * - localStorage 持久化
 */

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";
import { useOperationSlice } from "../store";
import type {
  OperationCategoryType,
  OperationCategoryMeta,
  OperationItem,
  OperationTemplateItem,
  OperationLogEntry,
  OperationStatus,
  LogFilterType,
} from "../types";

// ============================================================
// Category Meta
// ============================================================

export const CATEGORY_META: OperationCategoryMeta[] = [
  { key: "node",   label: "节点操作", icon: "Server",   color: "#00d4ff" },
  { key: "model",  label: "模型操作", icon: "Brain",    color: "#aa55ff" },
  { key: "task",   label: "任务操作", icon: "ListTodo", color: "#00ff88" },
  { key: "system", label: "系统操作", icon: "Settings", color: "#ffaa00" },
  { key: "custom", label: "自定义",   icon: "Puzzle",   color: "#ff6699" },
];

// ============================================================
// Hook
// ============================================================

export function useOperationCenter() {
  const [activeCategory, setActiveCategory] = useState<OperationCategoryType | "all">("all");
  const [logFilter, setLogFilter] = useState<LogFilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isExecuting, setIsExecuting] = useState<string | null>(null);

  // ★ 统一从 operation-slice 获取数据
  const {
    quickActions,
    templates,
    logs,
    addQuickAction,
    updateQuickAction,
    removeQuickAction,
    updateQuickActionStatus,
    addTemplate,
    updateTemplate,
    removeTemplate,
    addLog,
    removeLog,
    clearLogs,
  } = useOperationSlice(
    useShallow((s) => ({
      quickActions: s.quickActions,
      templates: s.templates,
      logs: s.logs,
      addQuickAction: s.addQuickAction,
      updateQuickAction: s.updateQuickAction,
      removeQuickAction: s.removeQuickAction,
      updateQuickActionStatus: s.updateQuickActionStatus,
      addTemplate: s.addTemplate,
      updateTemplate: s.updateTemplate,
      removeTemplate: s.removeTemplate,
      addLog: s.addLog,
      removeLog: s.removeLog,
      clearLogs: s.clearLogs,
    }))
  );

  // Filtered actions
  const filteredActions = activeCategory === "all"
    ? quickActions
    : quickActions.filter((a) => a.category === activeCategory);

  // Filtered logs
  const filteredLogs = (() => {
    let result = [...logs];
    if (logFilter === "byCategory" && activeCategory !== "all") {
      result = result.filter((l) => l.category === activeCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (l) => l.action.toLowerCase().includes(q) || l.user.toLowerCase().includes(q)
      );
    }
    return result;
  })();

  // Execute an action
  const executeAction = useCallback(async (actionId: string) => {
    const action = quickActions.find((a) => a.id === actionId);
    if (!action) { return; }

    setIsExecuting(actionId);
    updateQuickActionStatus(actionId, "running");

    // Simulate execution
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 2000));

    const success = Math.random() > 0.15;
    const finalStatus: OperationStatus = success ? "success" : "failed";

    updateQuickActionStatus(actionId, finalStatus);

    // Add log entry
    const newLog: OperationLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: Date.now(),
      category: action.category,
      action: action.label,
      user: "admin",
      status: finalStatus,
      duration: 1500 + Math.floor(Math.random() * 2000),
    };
    addLog(newLog);
    setIsExecuting(null);

    if (success) {
      toast.success(`${action.label} 执行成功`);
    } else {
      toast.error(`${action.label} 执行失败`, { description: "请检查日志获取详情" });
    }

    // Reset status after 3s
    setTimeout(() => {
      updateQuickActionStatus(actionId, "pending");
    }, 3000);
  }, [quickActions, updateQuickActionStatus, addLog]);

  // Run template
  const runTemplate = useCallback(async (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) { return; }

    updateTemplate(templateId, { lastUsed: Date.now() });

    toast.info(`正在执行模板：${tpl.name}`, { description: `共 ${tpl.steps.length} 步` });

    // Simulate execution
    for (let i = 0; i < tpl.steps.length; i++) {
      await new Promise((r) => setTimeout(r, 800));
      const log: OperationLogEntry = {
        id: `log-tpl-${Date.now()}-${i}`,
        timestamp: Date.now(),
        category: tpl.category,
        action: `[${tpl.name}] ${tpl.steps[i]}`,
        user: "admin",
        status: "success",
        duration: 500 + Math.floor(Math.random() * 1500),
      };
      addLog(log);
    }

    toast.success(`模板「${tpl.name}」执行完成`);
  }, [templates, updateTemplate, addLog]);

  // Add new template (UI callable)
  const addTemplateUI = useCallback((name: string, description: string, category: OperationCategoryType, steps: string[]) => {
    const newTpl: OperationTemplateItem = {
      id: `tpl-${Date.now()}`,
      name,
      description,
      category,
      steps,
      createdAt: Date.now(),
    };
    addTemplate(newTpl);
    toast.success(`模板「${name}」已创建`);
  }, [addTemplate]);

  // Delete template (UI callable)
  const deleteTemplateUI = useCallback((templateId: string) => {
    removeTemplate(templateId);
    toast.info("模板已删除");
  }, [removeTemplate]);

  // Add quick action (UI callable)
  const addQuickActionUI = useCallback((action: OperationItem) => {
    addQuickAction(action);
    toast.success(`操作「${action.label}」已添加`);
  }, [addQuickAction]);

  // Delete quick action (UI callable)
  const deleteQuickActionUI = useCallback((actionId: string) => {
    removeQuickAction(actionId);
    toast.info("操作已删除");
  }, [removeQuickAction]);

  return {
    // Category
    categories: CATEGORY_META,
    activeCategory,
    setActiveCategory,
    // Actions
    actions: filteredActions,
    allActions: quickActions,
    isExecuting,
    executeAction,
    addQuickAction: addQuickActionUI,
    deleteQuickAction: deleteQuickActionUI,
    updateQuickAction,
    // Templates
    templates,
    runTemplate,
    addTemplate: addTemplateUI,
    deleteTemplate: deleteTemplateUI,
    updateTemplate,
    // Logs
    logs: filteredLogs,
    allLogs: logs,
    logFilter,
    setLogFilter,
    searchQuery,
    setSearchQuery,
    addLog,
    removeLog,
    clearLogs,
  };
}
