/**
 * @file: index.ts
 * @description: YYC³ 全局类型 barrel re-export — 所有消费者从此文件导入
 * @author: YanYuCloudCube Team
 * @version: v2.0.0
 * @created: 2026-02-26
 * @updated: 2026-04-20
 * @status: active
 * @tags: [types],[barrel],[re-export]
 *
 * @brief: 纯 barrel 文件，所有类型定义已拆分至领域独立文件
 * @note: 消费者 `import { X } from "../types"` 无需任何改动
 */

// ── Foundation ──
export type { BaseSeverity } from "./common-types";

// ── Auth ──
export type { AppSession, AppUser, AuthContextValue, UserRole } from "./auth-types";

// ── Node & Cluster ──
export { toNodeData } from "./node-types";
export type { NodeData, NodeStatusRecord, NodeStatusType } from "./node-types";

// ── Model & Agent ──
export type { Agent, InferenceLog, InferenceStatus, Model, ModelStats, ModelTier } from "./model-agent-types";

// ── WebSocket ──
export type { AlertData, AlertLevel, ConnectionState, SystemStats, ThroughputPoint, WebSocketDataState, WSMessage } from "./websocket-types";

// ── Network & API ──
export type {
  APIEndpoints, ConnectionTestResult, NetworkConfig, NetworkConfigState, NetworkInterface, NetworkMode, TestStatus
} from "./network-types";

// ── Sync ──
export type { SyncItem, SyncItemType, SyncProcessResult, SyncQueueStats } from "./sync-types";

// ── Error ──
export type { AppError, ErrorCategory, ErrorSeverity, ErrorStats } from "./error-types";

// ── Layout ──
export type {
  Breakpoint, ErrorBoundaryLevel, ViewState
} from "./layout-types";

// ── UI Components ──
export type { BeforeInstallPromptEvent, CacheEntry, ChatMessage, CommandCategory, CommandPaletteItem, IDEPanelTab, KeyboardShortcut, PWAState, RegisteredShortcut, SWStatus, TerminalHistoryEntry } from "./ui-types";

// ── Follow-up ──
export type { ChainEvent, ChainEventType, FollowUpItem, FollowUpSeverity, FollowUpStatus, QuickAction } from "./followup-types";

// ── Operation Center ──
export type { LogFilterType, OperationCategoryMeta, OperationCategoryType, OperationItem, OperationLogEntry, OperationStatus, OperationTemplateItem } from "./operation-types";

// ── File System & Logs ──
export type { FileItem, FileItemType, LogEntry, LogLevel, RecentFile, ReportConfig, ReportFormat, ReportResult, ReportType } from "./filesystem-types";

// ── Service Loop ──
export type { DataFlowEdge, DataFlowNode, DataFlowNodeType, LoopRun, LoopStage, StageMeta, StageResult, StageStatus } from "./service-loop-types";

// ── AI Analysis ──
export type { AIAnalysisResult, AIRecommendation, AnomalyPatternType, DetectedPattern, PatternSeverity } from "./ai-analysis-types";

// ── i18n ──
export type { I18nContextValue, Locale, LocaleInfo } from "./i18n-types";

// ── Model Provider ──
export type { ConfiguredModel, ModelProviderDef, ModelProviderId, OllamaModel, OllamaTagsResponse } from "./model-provider-types";

// ── SDK ──
export type {
  ChatRole, ChatSession,
  SDKCapability, SDKChatRequest, SDKChatResponse, SDKConnectionStatus, SDKProviderCapabilities, SDKUsageStats
} from "./sdk-types";

// ── Inference ──
export type { GPUDeviceInfo, InferenceBackendStatus, InferenceBackendType, InferenceConfig, ModelLoadProgress, WebGPUPreset } from "./inference-types";

// ── Host File System ──
export type { FileVersion, HostFileEntry, HostFSState } from "./host-fs-types";

// ── Database ──
export type {
  ChangeType, CommittedChange, DatabaseType, DBBackup, DBColumn, DBConnection, DBConnectionStatus, DBTable, EditableCellChange, QueryResult, SQLTemplate
} from "./database-types";

// ── Patrol ──
export type { CheckStatus, PatrolCheckItem, PatrolInterval, PatrolResult, PatrolSchedule, PatrolStatus } from "./patrol-types";

// ── Security Monitor ──
export type {
  BrowserFeature, BrowserInfo, CookieResult, CSPResult, DataManagementState, DeviceInfo, MemoryResult, NetworkInfo, PerformanceResult, ResourceEntry, RiskLevel, ScanStatus, SecurityMonitorState, SecurityTab, SensitiveDataResult, StorageUsage, VitalRating, WebVital
} from "./security-types";

// ── Alert Rules ──
export type { AlertCondition, AlertEvent, AlertMetric, AlertRule, AlertRulesOptions, AlertSeverity, AlertThreshold, EscalationLevel, EscalationPolicy } from "./alert-rules-types";

// ── Report Export ──
export type { ExportFormat, ExportReportType, PerformanceSnapshot, ReportData, ReportHistoryEntry, ReportMetric, SecuritySnapshot, TimeRange } from "./report-export-types";

// ── AI Diagnostic ──
export type { ActionPriority, AnomalyRecord, ConfidenceLevel, DiagnosticHistoryEntry, DiagnosticPattern, DiagnosticSession, DiagnosticsOptions, DiagnosticStatus, DiagnosticView, PatternType, PredictiveForecast, SuggestedAction, WsNodeSnapshot } from "./diagnostic-types";

// ── Storage Infrastructure ──
export type {
  OfflineQueueItem, StorageChangeEvent, StorageConfig, StorageEvent, StorageStatus, StorageType, StoreName, SyncData
} from "./storage";

// ── Design System ──
export type { AcceptanceItem, AnimationToken, ChapterReview, ChapterStatus, ColorToken, ComponentEntry, InteractionSpec, ProjectStats, ShadowToken, SpacingToken, StatusDef, TypographyToken } from "./design-system-types";

// ── Dashboard ──
export type {
  DeployedModel, FollowUpRecord, ModelDistEntry, ModelPerfEntry, PredictionEntry, RadarEntry, RecentOpEntry, StoredLogEntry, UserRecord,
  WifiAutoReconnectSettings, WifiNetwork
} from "./dashboard-types";
