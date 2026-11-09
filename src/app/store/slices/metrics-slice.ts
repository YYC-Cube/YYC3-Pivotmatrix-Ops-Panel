/**
 * @file: metrics-slice.ts
 * @description: YYC³ 指标数据 Slice · 统一图表展示数据
 * @author: YanYuCloudCube Team
 * @version: v2.0.0
 * @created: 2026-04-15
 * @updated: 2026-04-25
 * @status: active
 * @tags: [store],[slice],[metrics]
 *
 * @brief: 合并原 modelPerfStore + modelDistStore + radarStore + predictionStore 为单一 Slice
 * @features:
 * - 模型性能评估 (modelPerf) — 可编辑、可增删
 * - 模型分布 (modelDist) — 可编辑、可增删
 * - 雷达图数据 (radarData) — 可编辑、可增删
 * - 预测数据 (predictionData) — 可编辑、可增删
 * - localStorage 持久化
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModelPerfEntry, ModelDistEntry, RadarEntry, PredictionEntry } from '../../types';

// Re-export for backward compatibility
export type { ModelPerfEntry, ModelDistEntry, RadarEntry, PredictionEntry };

interface MetricsSlice {
  modelPerf: ModelPerfEntry[];
  modelDist: ModelDistEntry[];
  radarData: RadarEntry[];
  predictionData: PredictionEntry[];

  // ModelPerf CRUD
  setModelPerf: (data: ModelPerfEntry[]) => void;
  addModelPerf: (entry: ModelPerfEntry) => void;
  updateModelPerf: (id: string, updates: Partial<ModelPerfEntry>) => void;
  removeModelPerf: (id: string) => void;

  // ModelDist CRUD
  setModelDist: (data: ModelDistEntry[]) => void;
  addModelDist: (entry: ModelDistEntry) => void;
  updateModelDist: (id: string, updates: Partial<ModelDistEntry>) => void;
  removeModelDist: (id: string) => void;

  // Radar CRUD
  setRadarData: (data: RadarEntry[]) => void;
  addRadarEntry: (entry: RadarEntry) => void;
  updateRadarData: (id: string, updates: Partial<RadarEntry>) => void;
  removeRadarEntry: (id: string) => void;

  // Prediction CRUD
  setPredictionData: (data: PredictionEntry[]) => void;
  addPredictionEntry: (entry: PredictionEntry) => void;
  updatePredictionEntry: (id: string, updates: Partial<PredictionEntry>) => void;
  removePredictionEntry: (id: string) => void;

  resetAll: () => void;
}

const DEFAULT_MODEL_PERF: ModelPerfEntry[] = [
  { id: "mp-1", model: "LLaMA-70B",    accuracy: 94.2, speed: 85, memory: 78, cost: 62 },
  { id: "mp-2", model: "Qwen-72B",     accuracy: 92.8, speed: 88, memory: 72, cost: 68 },
  { id: "mp-3", model: "DeepSeek-V3",  accuracy: 96.1, speed: 76, memory: 85, cost: 55 },
  { id: "mp-4", model: "GLM-4",        accuracy: 91.5, speed: 92, memory: 65, cost: 75 },
  { id: "mp-5", model: "Mixtral-8x7B", accuracy: 89.3, speed: 95, memory: 60, cost: 82 },
];

const DEFAULT_MODEL_DIST: ModelDistEntry[] = [
  { id: "md-1", name: "LLaMA-70B",   value: 35 },
  { id: "md-2", name: "Qwen-72B",    value: 25 },
  { id: "md-3", name: "DeepSeek-V3", value: 20 },
  { id: "md-4", name: "GLM-4",       value: 12 },
  { id: "md-5", name: "other",       value: 8 },
];

const DEFAULT_RADAR: RadarEntry[] = [
  { id: "rd-1", metric: "inferenceSpeed",    A: 92, B: 85 },
  { id: "rd-2", metric: "modelAccuracy",     A: 88, B: 94 },
  { id: "rd-3", metric: "memoryEfficiency",  A: 95, B: 78 },
  { id: "rd-4", metric: "throughput",        A: 90, B: 82 },
  { id: "rd-5", metric: "reliability",       A: 96, B: 91 },
  { id: "rd-6", metric: "latency",           A: 85, B: 88 },
];

const DEFAULT_PREDICTION: PredictionEntry[] = [
  { id: "pd-1", time: "now",  actual: 3800, predicted: null },
  { id: "pd-2", time: "+1h",  actual: null, predicted: 4100 },
  { id: "pd-3", time: "+2h",  actual: null, predicted: 4350 },
  { id: "pd-4", time: "+3h",  actual: null, predicted: 4200 },
  { id: "pd-5", time: "+4h",  actual: null, predicted: 3900 },
  { id: "pd-6", time: "+6h",  actual: null, predicted: 3500 },
  { id: "pd-7", time: "+8h",  actual: null, predicted: 3100 },
  { id: "pd-8", time: "+12h", actual: null, predicted: 2200 },
];

export const useMetricsSlice = create<MetricsSlice>()(
  persist(
    (set) => ({
      modelPerf: DEFAULT_MODEL_PERF,
      modelDist: DEFAULT_MODEL_DIST,
      radarData: DEFAULT_RADAR,
      predictionData: DEFAULT_PREDICTION,

      // ModelPerf CRUD
      setModelPerf: (data) => set({ modelPerf: data }),
      addModelPerf: (entry) => set((s) => ({ modelPerf: [...s.modelPerf, entry] })),
      updateModelPerf: (id, updates) => set((s) => ({
        modelPerf: s.modelPerf.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
      removeModelPerf: (id) => set((s) => ({
        modelPerf: s.modelPerf.filter((m) => m.id !== id),
      })),

      // ModelDist CRUD
      setModelDist: (data) => set({ modelDist: data }),
      addModelDist: (entry) => set((s) => ({ modelDist: [...s.modelDist, entry] })),
      updateModelDist: (id, updates) => set((s) => ({
        modelDist: s.modelDist.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
      removeModelDist: (id) => set((s) => ({
        modelDist: s.modelDist.filter((m) => m.id !== id),
      })),

      // Radar CRUD
      setRadarData: (data) => set({ radarData: data }),
      addRadarEntry: (entry) => set((s) => ({ radarData: [...s.radarData, entry] })),
      updateRadarData: (id, updates) => set((s) => ({
        radarData: s.radarData.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      })),
      removeRadarEntry: (id) => set((s) => ({
        radarData: s.radarData.filter((r) => r.id !== id),
      })),

      // Prediction CRUD
      setPredictionData: (data) => set({ predictionData: data }),
      addPredictionEntry: (entry) => set((s) => ({ predictionData: [...s.predictionData, entry] })),
      updatePredictionEntry: (id, updates) => set((s) => ({
        predictionData: s.predictionData.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      })),
      removePredictionEntry: (id) => set((s) => ({
        predictionData: s.predictionData.filter((p) => p.id !== id),
      })),

      resetAll: () => set({
        modelPerf: DEFAULT_MODEL_PERF,
        modelDist: DEFAULT_MODEL_DIST,
        radarData: DEFAULT_RADAR,
        predictionData: DEFAULT_PREDICTION,
      }),
    }),
    {
      name: 'yyc3-metrics-slice',
      partialize: (state) => ({
        modelPerf: state.modelPerf,
        modelDist: state.modelDist,
        radarData: state.radarData,
        predictionData: state.predictionData,
      }),
    }
  )
);
