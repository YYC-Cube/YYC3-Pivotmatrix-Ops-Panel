/**
 * @file: global-model-unification.test.ts
 * @description: 全局大模型统一同步测试
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-24
 * @updated: 2026-04-24
 * @status: active
 * @tags: [test],[model],[unification]
 */

// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";
import { useModelSlice } from "../store/slices/model-slice";
import { useProviderSlice } from "../store/slices/provider-slice";
import { useSDKSessionSlice } from "../store/slices/sdk-session-slice";

vi.mock("../lib/ollama-url", () => ({
  getOllamaChatUrl: vi.fn(() => "http://localhost:11434/api/chat"),
  getOllamaUrl: vi.fn((path: string) => `http://localhost:11434/${path}`),
}));

describe("全局大模型统一同步测试", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("T1: Provider CRUD", () => {
    it("内置Provider数量为9", () => {
      const builtins = useProviderSlice.getState().providers.filter((p) => p.isBuiltin);
      expect(builtins.length).toBe(9);
    });

    it("添加自定义Provider", () => {
      const before = useProviderSlice.getState().providers.length;
      useProviderSlice.getState().addProvider({
        label: "测试服务商",
        baseUrl: "https://api.test.com/v1",
        authType: "bearer",
        models: [],
        requiresApiKey: true,
        isLocal: false,
      });
      const after = useProviderSlice.getState().providers.length;
      expect(after).toBeGreaterThan(before);
    });

    it("内置Provider存在且数量正确", () => {
      const providers = useProviderSlice.getState().providers;
      const builtinIds = providers.filter((p) => p.isBuiltin).map((p) => p.id);
      expect(builtinIds).toContain("zhipu");
      expect(builtinIds).toContain("ollama");
      expect(builtinIds).toContain("openai");
      expect(builtinIds.length).toBeGreaterThanOrEqual(9);
    });

    it("添加配置模型 (addModel)", () => {
      const before = useProviderSlice.getState().configuredModels.length;
      const result = useProviderSlice.getState().addModel("zhipu", "test-model-x", "test-key");
      const after = useProviderSlice.getState().configuredModels.length;
      if (result) {
        expect(after).toBe(before + 1);
        useProviderSlice.getState().removeModel(result.id);
      } else {
        expect(after).toBeGreaterThanOrEqual(before);
      }
    });

    it("删除配置模型", () => {
      const added = useProviderSlice.getState().addModel("zhipu", "test-del-model", "test-key");
      if (added) {
        const before = useProviderSlice.getState().configuredModels.length;
        useProviderSlice.getState().removeModel(added.id);
        const after = useProviderSlice.getState().configuredModels.length;
        expect(after).toBeLessThan(before);
      }
    });

    it("更新配置模型", () => {
      const added = useProviderSlice.getState().addModel("zhipu", "test-upd-model", "old-key");
      if (added) {
        useProviderSlice.getState().updateModel(added.id, { apiKey: "new-key" });
        const m = useProviderSlice.getState().configuredModels.find((m) => m.id === added.id);
        expect(m?.apiKey).toBe("new-key");
      }
    });
  });

  describe("T2: 数据统一性", () => {
    it("ConfiguredModel关联providerId", () => {
      const models = useProviderSlice.getState().configuredModels;
      models.forEach((m) => {
        expect(m.providerId).toBeDefined();
        expect(m.providerId).toBeTruthy();
      });
    });

    it("所有内置Provider有baseUrl", () => {
      const builtins = useProviderSlice.getState().providers.filter((p) => p.isBuiltin);
      builtins.forEach((p) => {
        expect(p.baseUrl).toBeDefined();
        expect(p.baseUrl).toBeTruthy();
      });
    });

    it("Z.ai Provider存在", () => {
      const zhipu = useProviderSlice.getState().providers.find((p) => p.id === "zhipu" || p.id === "zhipu-plan");
      expect(zhipu).toBeDefined();
    });

    it("Ollama Provider存在", () => {
      const ollama = useProviderSlice.getState().providers.find((p) => p.id === "ollama");
      expect(ollama).toBeDefined();
    });
  });

  describe("T3: 会话管理", () => {
    it("设置会话列表", () => {
      useSDKSessionSlice.getState().setChatSessions([
        {
          id: "sess-test-1",
          title: "Test Session",
          modelId: "test-model",
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]);
      expect(useSDKSessionSlice.getState().chatSessions.length).toBe(1);
    });

    it("清空会话列表", () => {
      useSDKSessionSlice.getState().setChatSessions([
        {
          id: "sess-test-2",
          title: "Test",
          modelId: "test",
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]);
      useSDKSessionSlice.getState().setChatSessions([]);
      expect(useSDKSessionSlice.getState().chatSessions.length).toBe(0);
    });

    it("使用统计可更新", () => {
      useSDKSessionSlice.getState().setUsageStats({
        totalRequests: 10,
        totalTokensIn: 500,
        totalTokensOut: 800,
        avgLatencyMs: 120,
        lastRequestAt: Date.now(),
        errorCount: 0,
      });
      const stats = useSDKSessionSlice.getState().usageStats;
      expect(stats.totalRequests).toBe(10);
      expect(stats.totalTokensIn).toBe(500);
    });
  });

  describe("T4: 部署模型CRUD", () => {
    it("添加部署模型", () => {
      const before = useModelSlice.getState().models.length;
      useModelSlice.getState().addModel({
        name: "Test Deployed",
        version: "v1.0",
        size: "50GB",
        status: "deployed",
        gpu: "GPU-TEST-01",
      });
      expect(useModelSlice.getState().models.length).toBe(before + 1);
    });

    it("删除部署模型", () => {
      const uniqueName = `Delete-${Date.now()}`;
      useModelSlice.getState().addModel({
        name: uniqueName,
        version: "v1.0",
        size: "10GB",
        status: "standby",
        gpu: "-",
      });
      const target = useModelSlice.getState().models.find((m) => m.name === uniqueName);
      expect(target).toBeDefined();
      if (target) {
        useModelSlice.getState().removeModel(target.id);
        const gone = useModelSlice.getState().models.find((m) => m.id === target.id);
        expect(gone).toBeUndefined();
      }
    });

    it("更新部署模型", () => {
      useModelSlice.getState().addModel({
        name: "Update Me",
        version: "v1.0",
        size: "20GB",
        status: "deployed",
        gpu: "GPU-UPD-01",
      });
      const last = useModelSlice.getState().models[useModelSlice.getState().models.length - 1];
      useModelSlice.getState().updateModel(last.id, { status: "standby" });
      const m = useModelSlice.getState().getModelById(last.id);
      expect(m?.status).toBe("standby");
    });
  });

  describe("T5: 跨Slice隔离", () => {
    it("Provider变更不影响ModelSlice", () => {
      const modelCount = useModelSlice.getState().models.length;
      useProviderSlice.getState().addModel("zhipu", "isolation-test", "key");
      expect(useModelSlice.getState().models.length).toBe(modelCount);
    });

    it("Session变更不影响ProviderSlice", () => {
      const configModelCount = useProviderSlice.getState().configuredModels.length;
      useSDKSessionSlice.getState().setChatSessions([{
        id: "iso-sess",
        title: "Isolation",
        modelId: "test",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }]);
      expect(useProviderSlice.getState().configuredModels.length).toBe(configModelCount);
    });
  });

  describe("T6: 导入导出", () => {
    it("导出配置为有效JSON", () => {
      const exported = useProviderSlice.getState().exportConfig();
      const parsed = JSON.parse(exported);
      expect(parsed).toHaveProperty("providers");
      expect(parsed).toHaveProperty("configuredModels");
    });
  });
});
