/**
 * @file: provider-slice.ts
 * @description: Provider & ConfiguredModel Zustand slice — AI 服务商统一管理
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-17
 * @updated: 2026-04-17
 * @status: active
 * @tags: [store],[slice],[provider]
 *
 * @details:
 * - 从 useModelProvider.ts 迁移的 Zustand slice
 * - 管理 9 个内置服务商 + 自定义服务商
 * - 管理已配置模型实例 (ConfiguredModel)
 * - Ollama 自动发现 + mock fallback
 * - localStorage 持久化 + 旧键迁移
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { testAIConnection, type AIConnectionConfig } from '../../lib/connection-test-engine';
import { getOllamaTagsUrl } from '../../lib/ollama-url';
import type {
  ConfiguredModel,
  ModelProviderDef,
  ModelProviderId,
  OllamaModel,
  OllamaTagsResponse,
} from '../../types';

// ============================================================
// 内置服务商定义（规范来源）
// ============================================================

export const BUILTIN_PROVIDERS: ModelProviderDef[] = [
  {
    id: "zhipu",
    label: "Z.ai",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    authType: "api-key",
    models: ["glm-4-flash", "glm-4-plus", "glm-4-air", "glm-4-airx", "glm-4-long", "glm-4v-plus"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "zhipu-plan",
    label: "Z.ai-plan",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    authType: "api-key",
    models: ["glm-4-plan", "glm-4-plan-plus"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "kimi-cn",
    label: "Kimi-CN",
    baseUrl: "https://api.moonshot.cn/v1",
    authType: "bearer",
    models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "kimi-global",
    label: "Kimi-Global",
    baseUrl: "https://api.moonshot.ai/v1",
    authType: "bearer",
    models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    authType: "bearer",
    models: ["deepseek-chat", "deepseek-coder", "deepseek-reasoner"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "volcengine",
    label: "火山引擎",
    baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
    authType: "bearer",
    models: ["doubao-pro-32k", "doubao-pro-128k", "doubao-lite-32k"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "volcengine-plan",
    label: "火山引擎 Plan",
    baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
    authType: "bearer",
    models: ["doubao-plan-pro", "doubao-plan-lite"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    authType: "bearer",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo", "o1-preview", "o1-mini"],
    requiresApiKey: true,
    isLocal: false,
    isBuiltin: true,
  },
  {
    id: "ollama",
    label: "Ollama (本地)",
    baseUrl: "http://localhost:11434",
    authType: "none",
    models: [],  // 运行时从 /api/tags 自动获取
    requiresApiKey: false,
    isLocal: true,
    isBuiltin: true,
  },
];

// ============================================================
// Storage Keys
// ============================================================

const PROVIDERS_KEY = "yyc3_model_providers";
const MODELS_KEY = "yyc3_configured_models";

// ============================================================
// 迁移辅助：从旧 localStorage 键读取数据
// ============================================================

function migrateProviders(): ModelProviderDef[] {
  try {
    const raw = localStorage.getItem(PROVIDERS_KEY);
    if (raw) {
      const saved: ModelProviderDef[] = JSON.parse(raw);
      const savedIds = new Set(saved.map((p) => p.id));
      const missing = BUILTIN_PROVIDERS.filter((bp) => !savedIds.has(bp.id)).map((bp) => ({ ...bp }));
      return [...saved, ...missing];
    }
  } catch { /* ignore */ }
  return BUILTIN_PROVIDERS.map((p) => ({ ...p }));
}

function migrateModels(): ConfiguredModel[] {
  try {
    const raw = localStorage.getItem(MODELS_KEY);
    if (raw) {
      const saved: ConfiguredModel[] = JSON.parse(raw);
      if (saved.length > 0) { return saved; }
    }
  } catch { /* ignore */ }
  return createDefaultModels();
}

function createDefaultModels(): ConfiguredModel[] {
  let zhipuKey = "";
  try {
    zhipuKey = (import.meta as any).env?.VITE_ZHIPU_API_KEY || "";
  } catch { /* ssr */ }
  const now = Date.now();
  const models: ConfiguredModel[] = [];

  if (zhipuKey) {
    models.push({
      id: "default-zhipu-glm4-flash",
      providerId: "zhipu",
      providerLabel: "Z.ai",
      model: "glm-4-flash",
      apiKey: zhipuKey,
      baseUrl: "https://open.bigmodel.cn/api/paas/v4",
      createdAt: now,
      lastUsed: null,
      status: "active",
    });
    models.push({
      id: "default-zhipu-glm4-plus",
      providerId: "zhipu",
      providerLabel: "Z.ai",
      model: "glm-4-plus",
      apiKey: zhipuKey,
      baseUrl: "https://open.bigmodel.cn/api/paas/v4",
      createdAt: now,
      lastUsed: null,
      status: "active",
    });
  }

  models.push({
    id: "default-ollama",
    providerId: "ollama",
    providerLabel: "Ollama",
    model: "llama3",
    apiKey: "",
    baseUrl: "http://localhost:11434",
    createdAt: now,
    lastUsed: null,
    status: "unchecked",
  });

  return models;
}

// ============================================================
// Slice State & Actions
// ============================================================

export interface ProviderSlice {
  // State
  providers: ModelProviderDef[];
  configuredModels: ConfiguredModel[];
  ollamaModels: OllamaModel[];
  ollamaLoading: boolean;
  ollamaError: string | null;

  // Provider CRUD
  addProvider: (provider: Omit<ModelProviderDef, "id" | "isBuiltin" | "isCustom" | "createdAt">) => ModelProviderDef;
  updateProvider: (id: ModelProviderId, updates: Partial<ModelProviderDef>) => void;
  removeProvider: (id: ModelProviderId) => void;
  resetProvider: (id: ModelProviderId) => void;
  addModelToProvider: (providerId: ModelProviderId, modelName: string) => void;
  removeModelFromProvider: (providerId: ModelProviderId, modelName: string) => void;

  // Configured Model CRUD
  addModel: (providerId: ModelProviderId, model: string, apiKey: string, customBaseUrl?: string, proxyUrl?: string) => ConfiguredModel | undefined;
  updateModel: (id: string, updates: Partial<ConfiguredModel>) => void;
  removeModel: (id: string) => void;
  testConnection: (id: string) => Promise<void>;

  // Ollama
  fetchOllamaModels: (baseUrl?: string) => Promise<OllamaModel[]>;

  // Import/Export
  exportConfig: () => string;
  importConfig: (jsonStr: string) => boolean;
}

export const useProviderSlice = create<ProviderSlice>()(
  persist(
    (set, get) => ({
      // ── State ──
      providers: migrateProviders(),
      configuredModels: migrateModels(),
      ollamaModels: [],
      ollamaLoading: false,
      ollamaError: null,

      // ── Provider CRUD ──

      addProvider: (input) => {
        const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newProvider: ModelProviderDef = {
          ...input,
          id,
          isBuiltin: false,
          isCustom: true,
          createdAt: Date.now(),
        };
        set((s) => ({ providers: [...s.providers, newProvider] }));
        return newProvider;
      },

      updateProvider: (id, updates) => {
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
          ),
          // 同步更新已配置模型中的 providerLabel / baseUrl
          configuredModels: updates.label || updates.baseUrl
            ? s.configuredModels.map((m) =>
              m.providerId === id
                ? { ...m, providerLabel: updates.label ?? m.providerLabel, baseUrl: updates.baseUrl ?? m.baseUrl }
                : m
            )
            : s.configuredModels,
        }));
      },

      removeProvider: (id) => {
        set((s) => ({
          providers: s.providers.filter((p) => p.id !== id),
          configuredModels: s.configuredModels.filter((m) => m.providerId !== id),
        }));
      },

      resetProvider: (id) => {
        const builtin = BUILTIN_PROVIDERS.find((p) => p.id === id);
        if (!builtin) { return; }
        set((s) => ({
          providers: s.providers.map((p) => (p.id === id ? { ...builtin, updatedAt: Date.now() } : p)),
        }));
      },

      addModelToProvider: (providerId, modelName) => {
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === providerId && !p.models.includes(modelName)
              ? { ...p, models: [...p.models, modelName], updatedAt: Date.now() }
              : p
          ),
        }));
      },

      removeModelFromProvider: (providerId, modelName) => {
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === providerId
              ? { ...p, models: p.models.filter((m) => m !== modelName), updatedAt: Date.now() }
              : p
          ),
        }));
      },

      // ── Configured Model CRUD ──

      addModel: (providerId, model, apiKey, customBaseUrl, proxyUrl) => {
        const provider = get().providers.find((p) => p.id === providerId);
        if (!provider) { return undefined; }

        const newModel: ConfiguredModel = {
          id: `${providerId}-${model}-${Date.now()}`,
          providerId,
          providerLabel: provider.label,
          model,
          apiKey,
          baseUrl: customBaseUrl || provider.baseUrl,
          proxyUrl: proxyUrl || undefined,
          createdAt: Date.now(),
          lastUsed: null,
          status: "unchecked",
        };

        set((s) => ({ configuredModels: [...s.configuredModels, newModel] }));
        return newModel;
      },

      updateModel: (id, updates) => {
        set((s) => ({
          configuredModels: s.configuredModels.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        }));
      },

      removeModel: (id) => {
        set((s) => ({ configuredModels: s.configuredModels.filter((m) => m.id !== id) }));
      },

      testConnection: async (id) => {
        const model = get().configuredModels.find((m) => m.id === id);
        if (!model) { return; }

        const isLocal = model.providerId === "ollama" || model.providerLabel.toLowerCase().includes("ollama");
        const baseUrl = model.baseUrl || (isLocal ? (typeof window !== "undefined"
          ? `${window.location.protocol}//${window.location.hostname}:11434`
          : "http://localhost:11434") : "");

        try {
          const config: AIConnectionConfig = {
            providerId: model.providerId,
            providerLabel: model.providerLabel,
            baseUrl,
            authType: "bearer",
            apiKey: model.apiKey || "",
            modelId: model.id,
            modelName: model.model,
            isLocal,
            proxyUrl: model.proxyUrl,
          };

          const result = await testAIConnection(config);

          set((s) => ({
            configuredModels: s.configuredModels.map((m) => {
              if (m.id !== id) { return m; }
              return {
                ...m,
                status: result.overallStatus === "pass" || result.overallStatus === "warn" ? "active" as const : "error" as const,
                lastUsed: Date.now(),
              };
            }),
          }));
        } catch {
          set((s) => ({
            configuredModels: s.configuredModels.map((m) => {
              if (m.id !== id) { return m; }
              return { ...m, status: "error" as const, lastUsed: Date.now() };
            }),
          }));
        }
      },

      // ── Ollama ──

      fetchOllamaModels: async (baseUrl) => {
        const ollamaProvider = get().providers.find((p) => p.id === "ollama");
        const url = baseUrl || ollamaProvider?.baseUrl || "http://localhost:11434";

        set({ ollamaLoading: true, ollamaError: null });

        try {
          const tagsUrl = baseUrl ? `${baseUrl.replace(/\/$/, "")}/api/tags` : getOllamaTagsUrl();
          const res = await fetch(tagsUrl, { method: "GET", signal: AbortSignal.timeout(5000) });
          if (!res.ok) { throw new Error(`HTTP ${res.status}`); }

          const data: OllamaTagsResponse = await res.json();
          const models = data.models || [];

          set((s) => ({
            ollamaModels: models,
            ollamaLoading: false,
            providers: models.length > 0
              ? s.providers.map((p) => p.id === "ollama" ? { ...p, models: models.map((m) => m.name), baseUrl: url } : p)
              : s.providers,
          }));

          return models;
        } catch (err: unknown) {
          // Mock fallback for development
          const mockModels: OllamaModel[] = [
            { name: "codegeex4:latest", model: "codegeex4:latest", modified_at: "2026-02-22T00:55:15.920502035+08:00", size: 5455323291, digest: "867b8e81d03898ac2289d809edb718d67a6d706d6a644bb1a922ee1607c7e5ed", details: { parent_model: "", format: "gguf", family: "chatglm", parameter_size: "9.4B", quantization_level: "Q4_0" } },
            { name: "qwen2.5:7b", model: "qwen2.5:7b", modified_at: "2026-02-22T00:28:20.785576365+08:00", size: 4683087332, digest: "845dbda0ea48ed749caafd9e6037047aa19acfcfd82e704d7ca97d631a0b697e", details: { parent_model: "", format: "gguf", family: "qwen2", parameter_size: "7.6B", quantization_level: "Q4_K_M" } },
            { name: "gpt-oss:120b-cloud", model: "gpt-oss:120b-cloud", modified_at: "2026-02-20T19:35:46.930016073+08:00", size: 384, digest: "569662207105c69bb0eca2f79a3fdf8691ad6301def477a5ec66f8e8bae237e3", details: { parent_model: "", format: "", family: "gptoss", parameter_size: "116.8B", quantization_level: "MXFP4" } },
            { name: "nomic-embed-text:latest", model: "nomic-embed-text:latest", modified_at: "2026-02-17T22:24:23.909072343+08:00", size: 274302450, digest: "0a109f422b47e3a30ba2b10eca18548e944e8a23073ee3f3e947efcf3c45e59f", details: { parent_model: "", format: "gguf", family: "nomic-bert", parameter_size: "137M", quantization_level: "F16" } },
            { name: "deepseek-v3.1:671b-cloud", model: "deepseek-v3.1:671b-cloud", modified_at: "2025-12-11T12:32:45.905310644+08:00", size: 405, digest: "d3749919e45f955731da7a7e76849e20f7ed310725d3b8b52822e811f55d0a90", details: { parent_model: "", format: "", family: "deepseek2", parameter_size: "671.0B", quantization_level: "FP8_E4M3" } },
            { name: "qwen2.5-coder:1.5b", model: "qwen2.5-coder:1.5b", modified_at: "2025-09-26T03:48:11.422863972+08:00", size: 986062089, digest: "d7372fd828518a4d38b1eb196c673c31a85f2ed302b3d1e406c4c2d1b64a0668", details: { parent_model: "", format: "gguf", family: "qwen2", parameter_size: "1.5B", quantization_level: "Q4_K_M" } },
          ];

          set((s) => ({
            ollamaModels: mockModels,
            ollamaError: `连接失败 (Mock 模式): ${(err as Error).message}`,
            ollamaLoading: false,
            providers: s.providers.map((p) =>
              p.id === "ollama" ? { ...p, models: mockModels.map((m) => m.name) } : p
            ),
          }));

          return mockModels;
        }
      },

      // ── Import/Export ──

      exportConfig: () => {
        const { providers, configuredModels } = get();
        return JSON.stringify({
          version: 2,
          exportedAt: Date.now(),
          providers: providers.filter((p) => !p.isBuiltin || p.updatedAt),
          configuredModels,
        }, null, 2);
      },

      importConfig: (jsonStr) => {
        try {
          const data = JSON.parse(jsonStr);
          if (data.providers) {
            set((s) => {
              const currentIds = new Set(s.providers.map((p) => p.id));
              const imported = data.providers.filter((p: ModelProviderDef) => !currentIds.has(p.id));
              const updated = s.providers.map((p) => {
                const match = data.providers.find((dp: ModelProviderDef) => dp.id === p.id && !p.isBuiltin);
                return match ? { ...p, ...match } : p;
              });
              return { providers: [...updated, ...imported] };
            });
          }
          if (data.configuredModels) {
            set((s) => {
              const currentIds = new Set(s.configuredModels.map((m) => m.id));
              const imported = data.configuredModels.filter((m: ConfiguredModel) => !currentIds.has(m.id));
              return { configuredModels: [...s.configuredModels, ...imported] };
            });
          }
          return true;
        } catch {
          return false;
        }
      },
    }),
    {
      name: 'yyc3-provider-slice',
      partialize: (state) => ({
        providers: state.providers,
        configuredModels: state.configuredModels,
      }),
      skipHydration: true,
    }
  )
);
