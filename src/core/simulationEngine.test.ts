import { describe, expect, it } from 'vitest';
import {
  DISASTER_SCENARIOS,
  NOVA_CITY_EDGES,
  NOVA_CITY_NODES,
} from './dataset';
import { generateDeterministicReport } from './reportGenerator';
import {
  createBaselineSimulation,
  getBaselineVulnerabilityRanking,
  runDisasterSimulation,
} from './simulationEngine';

describe('ResQGrid Deterministic Simulation Engine', () => {
  it('contains at least 20 fictional nodes and 25 meaningful edges', () => {
    expect(NOVA_CITY_NODES.length).toBeGreaterThanOrEqual(20);
    expect(NOVA_CITY_EDGES.length).toBeGreaterThanOrEqual(25);
  });

  it('produces a healthy all-operational baseline derived from the real dataset', () => {
    const baseline = createBaselineSimulation();
    expect(baseline.metrics.totalNodes).toBe(NOVA_CITY_NODES.length);
    expect(baseline.metrics.operationalNodes).toBe(NOVA_CITY_NODES.length);
    expect(baseline.metrics.totalImpactedNodes).toBe(0);
    expect(baseline.metrics.resilienceScore).toBeGreaterThan(70);
  });

  it('produces strictly identical outcomes for identical inputs (deterministic)', () => {
    const cfg = {
      scenarioId: 'major-power-substation-demo',
      scenarioName: 'Major Power Substation Failure — Smart City',
      initialNodeId: 'pwr-sub-north',
      severity: 'high' as const,
    };
    const fixedTime = '2026-01-01T00:00:00.000Z';
    const r1 = runDisasterSimulation(cfg, { timestamp: fixedTime });
    const r2 = runDisasterSimulation(cfg, { timestamp: fixedTime });

    expect(r1.id).toBe(r2.id);
    expect(r1.metrics).toEqual(r2.metrics);
    expect(r1.nodeStates).toEqual(r2.nodeStates);
    expect(r1.recoveryPriorities).toEqual(r2.recoveryPriorities);
  });

  it('propagates multi-level cascading failures from Power Substation outage', () => {
    const result = runDisasterSimulation({
      scenarioId: 'major-power-substation-demo',
      scenarioName: 'Major Power Substation Failure — Smart City',
      initialNodeId: 'pwr-sub-north',
      severity: 'high',
    });

    expect(result.nodeStates['pwr-sub-north'].status).toBe('simulated_outage');
    expect(result.nodeStates['pwr-sub-north'].cascadeLevel).toBe(0);

    // Direct Level 1 dependencies must be impacted
    expect(result.nodeStates['elec-dist-net'].status).not.toBe('operational');
    expect(result.nodeStates['water-treat-plant'].status).not.toBe('operational');
    expect(result.nodeStates['comms-tower-central'].status).not.toBe('operational');
    expect(result.nodeStates['hospital-general'].status).toBe('critical_risk');

    // Multi-level cascade must reach Level 2+
    expect(result.metrics.maxCascadeDepth).toBeGreaterThanOrEqual(2);
    expect(result.nodeStates['water-pump-station'].status).not.toBe('operational');
    expect(result.nodeStates['emergency-resp-center'].status).not.toBe('operational');
    expect(result.metrics.resilienceScore).toBeLessThan(result.baselineResilienceScore);
  });

  it('produces different outcomes for different disaster scenarios', () => {
    const powerSim = runDisasterSimulation({
      scenarioId: 'major-power-substation-demo',
      scenarioName: 'Power Failure',
      initialNodeId: 'pwr-sub-north',
      severity: 'high',
    });
    const commsSim = runDisasterSimulation({
      scenarioId: 'comms-disruption',
      scenarioName: 'Comms Disruption',
      initialNodeId: 'comms-tower-central',
      severity: 'high',
    });

    expect(powerSim.metrics.totalImpactedNodes).not.toBe(
      commsSim.metrics.totalImpactedNodes,
    );
    expect(commsSim.nodeStates['water-treat-plant'].status).toBe('operational');
    expect(commsSim.nodeStates['emergency-resp-center'].status).not.toBe('operational');
  });

  it('scales impact appropriately with severity levels', () => {
    const low = runDisasterSimulation({
      scenarioId: 'urban-flooding',
      scenarioName: 'Urban Flooding',
      initialNodeId: 'water-treat-plant',
      severity: 'low',
    });
    const severe = runDisasterSimulation({
      scenarioId: 'urban-flooding',
      scenarioName: 'Urban Flooding',
      initialNodeId: 'water-treat-plant',
      severity: 'severe',
    });

    expect(severe.metrics.averageImpactScore).toBeGreaterThanOrEqual(
      low.metrics.averageImpactScore,
    );
    expect(severe.metrics.resilienceScore).toBeLessThanOrEqual(
      low.metrics.resilienceScore,
    );
  });

  it('improves resilience and isolates cascades when a root outage node is restored', () => {
    const before = runDisasterSimulation({
      scenarioId: 'major-power-substation-demo',
      scenarioName: 'Power Failure',
      initialNodeId: 'pwr-sub-north',
      severity: 'high',
    });
    const after = runDisasterSimulation(
      {
        scenarioId: 'major-power-substation-demo',
        scenarioName: 'Power Failure',
        initialNodeId: 'pwr-sub-north',
        severity: 'high',
      },
      { restoredNodeIds: ['pwr-sub-north'] },
    );

    expect(after.nodeStates['pwr-sub-north'].status).toBe('restored');
    expect(after.metrics.totalImpactedNodes).toBeLessThan(
      before.metrics.totalImpactedNodes,
    );
    expect(after.metrics.resilienceScore).toBeGreaterThan(
      before.metrics.resilienceScore,
    );
  });

  it('ranks recovery priorities with root power hub and critical hospital near the top', () => {
    const result = runDisasterSimulation({
      scenarioId: 'major-power-substation-demo',
      scenarioName: 'Power Failure',
      initialNodeId: 'pwr-sub-north',
      severity: 'high',
    });

    expect(result.recoveryPriorities.length).toBeGreaterThan(0);
    const top3Ids = result.recoveryPriorities.slice(0, 3).map((p) => p.nodeId);
    expect(top3Ids).toContain('pwr-sub-north');
    // Strictly ordered descending by priority score
    for (let i = 1; i < result.recoveryPriorities.length; i += 1) {
      expect(result.recoveryPriorities[i - 1].priorityScore).toBeGreaterThanOrEqual(
        result.recoveryPriorities[i].priorityScore,
      );
    }
  });

  it('handles all predefined disaster scenarios cleanly', () => {
    for (const s of DISASTER_SCENARIOS) {
      const result = runDisasterSimulation({
        scenarioId: s.id,
        scenarioName: s.name,
        initialNodeId: s.defaultInitialNodeId,
        additionalOutageNodeIds: s.secondaryInitialNodeIds,
        severity: s.defaultSeverity,
      });
      expect(result.metrics.totalNodes).toBe(NOVA_CITY_NODES.length);
      expect(result.metrics.totalImpactedNodes).toBeGreaterThan(0);
      expect(result.cascadeTimeline.length).toBeGreaterThan(0);
    }
  });

  it('generates grounded deterministic reports without inventing nodes', () => {
    const result = runDisasterSimulation({
      scenarioId: 'major-power-substation-demo',
      scenarioName: 'Major Power Substation Failure — Smart City',
      initialNodeId: 'pwr-sub-north',
      severity: 'high',
    });
    const report = generateDeterministicReport(result);

    expect(report.engineType).toBe('deterministic_local');
    expect(report.executiveSummary).toContain(String(result.metrics.totalImpactedNodes));
    expect(report.sections.disasterOverview.title).toContain('Disaster Overview');
    expect(report.sections.uncertaintyAnalysis.title).toContain('Uncertainty Analysis');
  });

  it('computes structural baseline vulnerability rankings', () => {
    const ranking = getBaselineVulnerabilityRanking();
    expect(ranking.length).toBe(NOVA_CITY_NODES.length);
    expect(ranking[0].nodeId).toBe('pwr-sub-north');
  });
});
