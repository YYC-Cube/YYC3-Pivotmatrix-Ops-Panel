/**
 * @file: operation-slice.ts
 * @description: YYC³ 运维管理 Slice · 统一操作中心数据管理
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-25
 * @updated: 2026-04-25
 * @status: active
 * @tags: [store],[slice],[operation]
 *
 * @brief: 替代 useOperationCenter.ts 中的硬编码 Mock 数据
 * @features:
 * - 快速操作 (quickActions) — 可编辑、可增删
 * - 操作模板 (templates) — 可编辑、可增删
 * - 操作日志 (logs) — 可编辑、可增删
 * - localStorage 持久化
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  OperationItem,
  OperationLogEntry,
  OperationStatus,
  OperationTemplateItem,
} from '../../types';

interface OperationSlice {
  quickActions: OperationItem[];
  templates: OperationTemplateItem[];
  logs: OperationLogEntry[];

  // QuickActions CRUD
  setQuickActions: (data: OperationItem[]) => void;
  addQuickAction: (action: OperationItem) => void;
  updateQuickAction: (id: string, updates: Partial<OperationItem>) => void;
  removeQuickAction: (id: string) => void;
  updateQuickActionStatus: (id: string, status: OperationStatus) => void;

  // Templates CRUD
  setTemplates: (data: OperationTemplateItem[]) => void;
  addTemplate: (template: OperationTemplateItem) => void;
  updateTemplate: (id: string, updates: Partial<OperationTemplateItem>) => void;
  removeTemplate: (id: string) => void;

  // Logs CRUD
  setLogs: (data: OperationLogEntry[]) => void;
  addLog: (log: OperationLogEntry) => void;
  removeLog: (id: string) => void;
  clearLogs: () => void;

  resetAll: () => void;
}

const DEFAULT_QUICK_ACTIONS: OperationItem[] = [
  { id: "qa1", category: "node", label: "重启节点", description: "重启指定 GPU 计算节点", icon: "RotateCw", status: "pending" },
  { id: "qa2", category: "model", label: "部署模型", description: "部署新模型到指定节点", icon: "Upload", status: "pending" },
  { id: "qa3", category: "system", label: "清理缓存", description: "清理推理缓存和临时文件", icon: "Trash2", status: "pending" },
  { id: "qa4", category: "system", label: "导出日志", description: "导出系统日志到本地文件", icon: "Download", status: "pending" },
  { id: "qa5", category: "system", label: "生成报告", description: "生成系统性能报告 (JSON/PDF)", icon: "FileText", status: "pending" },
  { id: "qa6", category: "node", label: "批量重启", description: "批量重启所有异常节点", icon: "RefreshCw", status: "pending", dangerous: true },
  { id: "qa7", category: "model", label: "模型迁移", description: "将模型迁移到负载更低的节点", icon: "ArrowRightLeft", status: "pending" },
  { id: "qa8", category: "task", label: "暂停队列", description: "暂停推理任务队列", icon: "Pause", status: "pending" },
  { id: "qa9", category: "task", label: "恢复队列", description: "恢复推理任务队列", icon: "Play", status: "pending" },
  { id: "qa10", category: "node", label: "健康检查", description: "对所有节点执行健康检查", icon: "HeartPulse", status: "pending" },
  { id: "qa11", category: "system", label: "备份配置", description: "备份当前系统配置到本地", icon: "HardDrive", status: "pending" },
  { id: "qa12", category: "custom", label: "自定义脚本", description: "执行自定义运维脚本", icon: "Terminal", status: "pending" },
];

const DEFAULT_TEMPLATES: OperationTemplateItem[] = [
  {
    id: "tpl1",
    name: "模型部署标准流程",
    description: "标准模型部署 → 验证 → 上线流程",
    category: "model",
    steps: ["选择目标节点", "上传模型权重", "配置推理参数", "运行冒烟测试", "切换流量"],
    createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
    lastUsed: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: "tpl2",
    name: "节点故障排查流程",
    description: "GPU 节点异常 → 诊断 → 修复 → 验证",
    category: "node",
    steps: ["检查 GPU 温度/显存", "查看错误日志", "重启推理服务", "验证响应延迟", "恢复任务队列"],
    createdAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
    lastUsed: Date.now() - 24 * 60 * 60 * 1000,
  },
  {
    id: "tpl3",
    name: "每日备份任务",
    description: "配置 + 数据库 + 日志定时备份",
    category: "system",
    steps: ["备份 PostgreSQL 数据", "导出系统配置", "压缩日志归档", "上传到 NAS", "清理旧备份"],
    createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
    lastUsed: Date.now() - 12 * 60 * 60 * 1000,
  },
];

const DEFAULT_LOGS: OperationLogEntry[] = [
  { id: "log-1", timestamp: Date.now() - 300000, category: "system", action: "系统启动", user: "system", status: "success", detail: "所有服务正常启动" },
  { id: "log-2", timestamp: Date.now() - 600000, category: "node", action: "节点检查", user: "admin", status: "success", detail: "8/9 节点在线" },
  { id: "log-3", timestamp: Date.now() - 900000, category: "model", action: "模型加载", user: "api_svc", status: "success", detail: "DeepSeek-V3 加载完成" },
];

export const useOperationSlice = create<OperationSlice>()(
  persist(
    (set) => ({
      quickActions: DEFAULT_QUICK_ACTIONS,
      templates: DEFAULT_TEMPLATES,
      logs: DEFAULT_LOGS,

      // QuickActions CRUD
      setQuickActions: (data) => set({ quickActions: data }),
      addQuickAction: (action) => set((s) => ({ quickActions: [...s.quickActions, action] })),
      updateQuickAction: (id, updates) => set((s) => ({
        quickActions: s.quickActions.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      })),
      removeQuickAction: (id) => set((s) => ({
        quickActions: s.quickActions.filter((a) => a.id !== id),
      })),
      updateQuickActionStatus: (id, status) => set((s) => ({
        quickActions: s.quickActions.map((a) => (a.id === id ? { ...a, status } : a)),
      })),

      // Templates CRUD
      setTemplates: (data) => set({ templates: data }),
      addTemplate: (template) => set((s) => ({ templates: [...s.templates, template] })),
      updateTemplate: (id, updates) => set((s) => ({
        templates: s.templates.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      })),
      removeTemplate: (id) => set((s) => ({
        templates: s.templates.filter((t) => t.id !== id),
      })),

      // Logs CRUD
      setLogs: (data) => set({ logs: data }),
      addLog: (log) => set((s) => ({ logs: [log, ...s.logs].slice(0, 500) })),
      removeLog: (id) => set((s) => ({
        logs: s.logs.filter((l) => l.id !== id),
      })),
      clearLogs: () => set({ logs: [] }),

      resetAll: () => set({
        quickActions: DEFAULT_QUICK_ACTIONS,
        templates: DEFAULT_TEMPLATES,
        logs: DEFAULT_LOGS,
      }),
    }),
    {
      name: 'yyc3-operation-slice',
      partialize: (state) => ({
        quickActions: state.quickActions,
        templates: state.templates,
        logs: state.logs,
      }),
    }
  )
);
