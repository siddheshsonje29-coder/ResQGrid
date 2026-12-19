import { generateDeterministicReport } from '@/core/reportGenerator';
import type { ImpactAnalysisReport, SimulationHistoryRecord, SimulationResult } from '@/core/types';

export interface BackendHealth {
  ok: boolean;
  aiProvider: 'gemini' | 'openai' | 'deterministic_local';
  databaseMode: string;
}

export async function checkBackendHealth(): Promise<BackendHealth | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2200);
    const res = await fetch('/api/health', { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return null;
    return (await res.json()) as BackendHealth;
  } catch {
    return null;
  }
}

export async function requestImpactAnalysis(
  result: SimulationResult,
): Promise<ImpactAnalysisReport> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ result }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as { report?: ImpactAnalysisReport };
      if (data.report?.sections) {
        return data.report;
      }
    }
  } catch {
    // Graceful offline / standalone frontend fallback
  }
  return generateDeterministicReport(result);
}

export async function syncHistoryToBackend(record: SimulationHistoryRecord): Promise<void> {
  try {
    await fetch('/api/simulations/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
  } catch {
    // localStorage remains primary source of truth in demo mode
  }
}

export async function clearBackendHistory(): Promise<void> {
  try {
    await fetch('/api/simulations/history', { method: 'DELETE' });
  } catch {
    // Ignore when backend is not running
  }
}
