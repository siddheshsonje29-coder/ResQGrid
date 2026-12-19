import { NODE_BY_ID } from '../src/core/dataset';
import {
  generateDeterministicReport,
  SIMULATION_DISCLAIMER,
} from '../src/core/reportGenerator';
import type { ImpactAnalysisReport, SimulationResult } from '../src/core/types';

const AI_TIMEOUT_MS = 12000;

function isValidApiKey(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (trimmed.length < 12) return false;
  if (/^(your_|placeholder|example|xxx|changeme)/i.test(trimmed)) return false;
  return true;
}

export function getAvailableAiProvider(): 'gemini' | 'openai' | 'deterministic_local' {
  if (isValidApiKey(process.env.GEMINI_API_KEY)) {
    return 'gemini';
  }
  if (isValidApiKey(process.env.OPENAI_API_KEY)) {
    return 'openai';
  }
  return 'deterministic_local';
}

function buildGroundedPrompt(result: SimulationResult): string {
  const impactedNodes = Object.values(result.nodeStates)
    .filter((s) => s.status !== 'operational')
    .map((s) => ({
      id: s.nodeId,
      name: NODE_BY_ID[s.nodeId]?.name ?? s.nodeId,
      status: s.status,
      cascadeLevel: s.cascadeLevel,
      impactScore: s.impactScore,
      triggerSources: s.triggerSources.map((id) => NODE_BY_ID[id]?.name ?? id),
      reason: s.explanation,
    }));

  const payload = {
    scenario: result.config.scenarioName,
    severity: result.config.severity,
    initialNode: NODE_BY_ID[result.config.initialNodeId]?.name ?? result.config.initialNodeId,
    metrics: result.metrics,
    baselineResilienceScore: result.baselineResilienceScore,
    impactedNodes,
    levelBreakdown: result.levelBreakdown,
    categoryBreakdown: result.categoryBreakdown.filter(
      (c) => c.affected + c.critical + c.outage + c.recovering > 0,
    ),
    topRecoveryPriorities: result.recoveryPriorities.slice(0, 6).map((p) => ({
      rank: p.rank,
      name: p.nodeName,
      priorityScore: p.priorityScore,
      reason: p.reason,
    })),
  };

  return `You are ResQGrid's disaster infrastructure resilience analyst for a FICTIONAL simulation prototype (DIS04).
STRICT RULES:
- Use ONLY the nodes, numbers, and facts present in the JSON below. NEVER invent infrastructure nodes, outages, or metrics.
- Clearly frame everything as simulated potential impact, never confirmed real-world outcomes.
- Respond ONLY with valid JSON matching this exact shape (no markdown fences):
{
  "executiveSummary": "2-3 sentence summary",
  "sections": {
    "disasterOverview": { "title": "A. Disaster Overview", "body": "...", "bullets": ["..."] },
    "infrastructureImpact": { "title": "B. Infrastructure Impact", "body": "...", "bullets": ["..."] },
    "cascadingFailureAnalysis": { "title": "C. Cascading Failure Analysis", "body": "...", "bullets": ["..."] },
    "criticalInfrastructure": { "title": "D. Critical Infrastructure", "body": "...", "bullets": ["..."] },
    "resilienceAssessment": { "title": "E. Resilience Assessment", "body": "...", "bullets": ["..."] },
    "recoveryPriorities": { "title": "F. Recovery Priorities (Simulated)", "body": "...", "bullets": ["..."] },
    "uncertaintyAnalysis": { "title": "G. Uncertainty Analysis", "body": "...", "bullets": ["..."] }
  }
}

SIMULATION DATA:
${JSON.stringify(payload, null, 2)}`;
}

function safeParseAiJson(text: string): Partial<ImpactAnalysisReport> | null {
  try {
    const cleaned = text
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    const parsed = JSON.parse(cleaned) as Partial<ImpactAnalysisReport>;
    if (!parsed.executiveSummary || !parsed.sections) return null;
    const requiredKeys: Array<keyof ImpactAnalysisReport['sections']> = [
      'disasterOverview',
      'infrastructureImpact',
      'cascadingFailureAnalysis',
      'criticalInfrastructure',
      'resilienceAssessment',
      'recoveryPriorities',
      'uncertaintyAnalysis',
    ];
    for (const k of requiredKeys) {
      if (!parsed.sections[k]?.body) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function callGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!isValidApiKey(apiKey)) return null;
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!res.ok) {
      console.warn(`[ResQGrid AI] Gemini returned HTTP ${res.status}; falling back.`);
      return null;
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callOpenAi(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!isValidApiKey(apiKey)) return null;
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Output only valid JSON grounded in the provided simulation metrics.' },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) {
      console.warn(`[ResQGrid AI] OpenAI returned HTTP ${res.status}; falling back.`);
      return null;
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content ?? null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateImpactReport(
  result: SimulationResult,
): Promise<ImpactAnalysisReport> {
  const provider = getAvailableAiProvider();
  if (provider === 'deterministic_local') {
    return generateDeterministicReport(result);
  }

  const prompt = buildGroundedPrompt(result);
  try {
    const raw =
      provider === 'gemini' ? await callGemini(prompt) : await callOpenAi(prompt);
    const parsed = raw ? safeParseAiJson(raw) : null;
    if (parsed?.executiveSummary && parsed.sections) {
      return {
        id: `rpt-ai-${result.id}-${Date.now()}`,
        simulationId: result.id,
        generatedAt: new Date().toISOString(),
        engineType: provider === 'gemini' ? 'ai_gemini' : 'ai_openai',
        engineLabel:
          provider === 'gemini'
            ? `Gemini AI Analysis (${process.env.GEMINI_MODEL || 'gemini-2.0-flash'})`
            : `OpenAI Analysis (${process.env.OPENAI_MODEL || 'gpt-4o-mini'})`,
        disclaimer: SIMULATION_DISCLAIMER,
        executiveSummary: parsed.executiveSummary,
        sections: parsed.sections,
      };
    }
  } catch (err) {
    console.warn('[ResQGrid AI] Provider call failed, falling back to deterministic engine:', err);
  }

  const fallback = generateDeterministicReport(result);
  return {
    ...fallback,
    engineLabel:
      'Deterministic Local Analysis Engine (AI provider unavailable — automatic fallback)',
  };
}
