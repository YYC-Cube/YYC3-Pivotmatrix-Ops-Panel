/**
 * @file: index.ts
 * @description: YYC³ Unified Store · Zustand 根 Store + 全部 Slices 统一入口
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-15
 * @updated: 2026-04-16
 * @status: active
 * @tags: [store],[root]
 *
 * @brief: 全应用唯一状态入口，组合所有 Slice
 *
 * @details:
 * - 每个 Slice 对应原独立 Store 的迁移目标
 * - 组件从此文件导入 useXxxSlice hooks
 * - 未来可在此添加跨 Slice 操作 (thunks / 中间件)
 */

export { useAISuggestionSlice } from './slices/ai-suggestion-slice';
export { useAppSlice } from './slices/app-slice';
export { useDbConnSlice } from './slices/db-conn-slice';
export type { PoolConfig } from './slices/db-conn-slice';
export { useFollowUpSlice } from './slices/follow-up-slice';
export { useFSSlice } from './slices/fs-slice';
export { useIDESettingsSlice } from './slices/ide-settings-slice';
export { useLogSlice } from './slices/log-slice';
export { useMetricsSlice } from './slices/metrics-slice';
export { useModelSlice } from './slices/model-slice';
export { useNetworkSlice } from './slices/network-slice';
export { useNodeSlice } from './slices/node-slice';
export { useOfflineSlice } from './slices/offline-slice';
export { useOperationSlice } from './slices/operation-slice';
export { useProviderSlice } from './slices/provider-slice';
export { useSDKSessionSlice } from './slices/sdk-session-slice';
export { useUIPrefsSlice } from './slices/ui-prefs-slice';
export type { AlertThresholds } from './slices/ui-prefs-slice';
export { useUserMgmtSlice } from './slices/user-mgmt-slice';

export type { NodeData } from '../types';
export type { ModelDistEntry, ModelPerfEntry, PredictionEntry, RadarEntry } from './slices/metrics-slice';
