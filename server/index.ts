import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { z } from 'zod';
import {
  CITY_NAME,
  DISASTER_SCENARIOS,
  NOVA_CITY_EDGES,
  NOVA_CITY_NODES,
} from '../src/core/dataset';
import {
  getBaselineVulnerabilityRanking,
  runDisasterSimulation,
} from '../src/core/simulationEngine';
import type { SimulationHistoryRecord, SimulationResult } from '../src/core/types';
import { generateImpactReport, getAvailableAiProvider } from './aiService';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Lightweight in-memory history mirror for demo sessions (MongoDB Atlas optional via MONGODB_URI)
let serverHistory: SimulationHistoryRecord[] = [];

const runSimulationSchema = z.object({
  scenarioId: z.string().min(1),
  scenarioName: z.string().min(1),
  initialNodeId: z.string().min(1),
  additionalOutageNodeIds: z.array(z.string()).optional(),
  severity: z.enum(['low', 'moderate', 'high', 'severe']),
  restoredNodeIds: z.array(z.string()).optional(),
  recoveringNodeIds: z.array(z.string()).optional(),
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ResQGrid API',
    problemStatement: 'DIS04',
    aiProvider: getAvailableAiProvider(),
    databaseMode: process.env.MONGODB_URI ? 'mongodb_configured' : 'demo_memory_localstorage',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/infrastructure', (_req, res) => {
  res.json({
    city: CITY_NAME,
    disclaimer: 'Fictional infrastructure dataset — simulated environment only.',
    nodes: NOVA_CITY_NODES,
    edges: NOVA_CITY_EDGES,
    vulnerabilityRanking: getBaselineVulnerabilityRanking(),
  });
});

app.get('/api/scenarios', (_req, res) => {
  res.json({ scenarios: DISASTER_SCENARIOS });
});

app.post('/api/simulations/run', (req, res) => {
  const parsed = runSimulationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid simulation parameters', details: parsed.error.flatten() });
    return;
  }

  const { restoredNodeIds, recoveringNodeIds, ...config } = parsed.data;
  const result = runDisasterSimulation(config, {
    restoredNodeIds,
    recoveringNodeIds,
    timestamp: new Date().toISOString(),
  });
  res.json({ result });
});

app.post('/api/ai/analyze', async (req, res) => {
  const body = req.body as { result?: SimulationResult };
  if (!body?.result?.config || !body?.result?.metrics) {
    res.status(400).json({ error: 'Missing simulation result payload for analysis.' });
    return;
  }
  const report = await generateImpactReport(body.result);
  res.json({ report });
});

app.get('/api/simulations/history', (_req, res) => {
  res.json({ history: serverHistory });
});

app.post('/api/simulations/history', (req, res) => {
  const record = req.body as SimulationHistoryRecord;
  if (!record?.id || !record?.scenarioId) {
    res.status(400).json({ error: 'Invalid history record.' });
    return;
  }
  serverHistory = [record, ...serverHistory.filter((h) => h.id !== record.id)].slice(0, 40);
  res.status(201).json({ ok: true, count: serverHistory.length });
});

app.delete('/api/simulations/history', (_req, res) => {
  serverHistory = [];
  res.json({ ok: true });
});

// Serve built frontend from dist/ when available (single-origin full-stack mode)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[ResQGrid] Full-stack server running at http://localhost:${PORT} (AI: ${getAvailableAiProvider()})`);
});
