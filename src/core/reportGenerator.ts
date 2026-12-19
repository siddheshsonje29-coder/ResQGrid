import { CATEGORY_META, DISASTER_SCENARIOS, NODE_BY_ID, SEVERITY_META } from './dataset';
import type { ImpactAnalysisReport, SimulationResult } from './types';

export const SIMULATION_DISCLAIMER =
  'SIMULATION ENVIRONMENT — All infrastructure data, outages, and impact predictions are fictional. This prototype is not intended for actual emergency decision-making.';

/**
 * Deterministic Local Rule-Based Impact Analysis Generator.
 * Strictly grounded in actual SimulationResult output — never invents nodes or metrics.
 */
export function generateDeterministicReport(
  result: SimulationResult,
): ImpactAnalysisReport {
  const scenario = DISASTER_SCENARIOS.find((s) => s.id === result.config.scenarioId);
  const initialNode = NODE_BY_ID[result.config.initialNodeId];
  const severityLabel = SEVERITY_META[result.config.severity].label;
  const { metrics } = result;

  const criticalNodes = Object.values(result.nodeStates)
    .filter((s) => s.status === 'critical_risk' || s.status === 'simulated_outage')
    .sort((a, b) => b.impactScore - a.impactScore)
    .map((s) => ({
      state: s,
      node: NODE_BY_ID[s.nodeId],
    }))
    .filter((x) => Boolean(x.node));

  const affectedCategories = result.categoryBreakdown
    .filter((c) => c.affected + c.critical + c.outage + c.recovering > 0)
    .sort((a, b) => b.avgImpact - a.avgImpact);

  const topPriorities = result.recoveryPriorities.slice(0, 5);

  const levelSummaries = result.levelBreakdown.map(
    (l) =>
      `${l.label}: ${l.count} infrastructure node(s) (${l.criticalCount} outage/critical, avg impact ${l.avgImpact}/100).`,
  );

  const resilienceDrop = Math.max(0, result.baselineResilienceScore - metrics.resilienceScore);
  const resilienceRating =
    metrics.resilienceScore >= 75
      ? 'High / Localized Impact'
      : metrics.resilienceScore >= 52
        ? 'Moderate / Contained Strain'
        : metrics.resilienceScore >= 34
          ? 'Low / Significant Cascade'
          : 'Critical / Systemic Stress';

  const assumptions = scenario?.assumptions ?? [
    'Static fictional dependency strengths represent peak demand coupling.',
    'Backup generators and battery buffers dampen propagation up to modeled thresholds.',
    'Real-time crew dispatch delays, weather shifts, and mobile assets are omitted.',
  ];

  const bufferedEdgesCount = Object.values(result.edgeStates).filter(
    (e) => e.bufferedByRedundancy,
  ).length;
  const activeEdgesCount = Object.values(result.edgeStates).filter(
    (e) => e.activePropagation,
  ).length;

  return {
    id: `rpt-${result.id}`,
    simulationId: result.id,
    generatedAt: new Date().toISOString(),
    engineType: 'deterministic_local',
    engineLabel: 'Deterministic Local Analysis Engine (No External AI Key Required)',
    disclaimer: SIMULATION_DISCLAIMER,
    executiveSummary: `Under "${result.config.scenarioName}" (${severityLabel} severity) originating at ${
      initialNode?.name ?? result.config.initialNodeId
    }, ResQGrid projects ${metrics.totalImpactedNodes} of ${metrics.totalNodes} fictional nodes impacted (${
      metrics.criticalRiskNodes
    } critical risk, ${metrics.potentiallyAffectedNodes} potentially affected, ${
      metrics.simulatedOutageNodes
    } outage) across ${metrics.maxCascadeDepth} cascade tier(s). Network resilience moves from ${
      result.baselineResilienceScore
    } to ${metrics.resilienceScore}/100.`,
    sections: {
      disasterOverview: {
        title: 'A. Disaster Overview',
        body: `This simulation evaluates the "${result.config.scenarioName}" scenario initiated at ${
          initialNode?.name ?? result.config.initialNodeId
        } (${
          initialNode ? CATEGORY_META[initialNode.category].label : 'Infrastructure'
        }) with ${severityLabel} severity. ${
          scenario?.description ?? ''
        } Propagation traversed ${activeEdgesCount} active dependency links while ${bufferedEdgesCount} links remained buffered below their threshold.`,
        bullets: [
          `Initial Outage Source: ${initialNode?.name ?? result.config.initialNodeId}${
            result.config.additionalOutageNodeIds?.length
              ? ` + ${result.config.additionalOutageNodeIds
                  .map((id) => NODE_BY_ID[id]?.name ?? id)
                  .join(', ')}`
              : ''
          }`,
          `Simulated Severity: ${severityLabel} (propagation multiplier ${SEVERITY_META[result.config.severity].multiplier}x)`,
          `Total Impacted Assets: ${metrics.totalImpactedNodes} of ${metrics.totalNodes} nodes`,
          `Est. Fictional Population Exposed: ~${metrics.estimatedPopulationAffected.toLocaleString()} residents`,
        ],
      },
      infrastructureImpact: {
        title: 'B. Infrastructure Impact',
        body:
          affectedCategories.length > 0
            ? `Impacts concentrate across ${affectedCategories.length} essential service sector(s), led by ${affectedCategories
                .slice(0, 3)
                .map((c) => `${c.label} (avg impact ${c.avgImpact}/100)`)
                .join(', ')}. ${metrics.operationalNodes} node(s) remain operational inside baseline tolerance.`
            : 'No downstream sectors crossed propagation thresholds in the current simulation state.',
        bullets: affectedCategories.map(
          (c) =>
            `${c.label}: ${c.outage} outage, ${c.critical} critical risk, ${c.affected} potentially affected, ${c.operational} operational (avg impact ${c.avgImpact}/100).`,
        ),
      },
      cascadingFailureAnalysis: {
        title: 'C. Cascading Failure Analysis',
        body: `The deterministic BFS engine propagated failure signals up to Level ${metrics.maxCascadeDepth}. Nodes only transition when incoming weighted signal (after redundancy damping) crosses each edge's propagation threshold.`,
        bullets:
          levelSummaries.length > 0
            ? levelSummaries
            : ['All cascade paths are currently isolated or restored.'],
      },
      criticalInfrastructure: {
        title: 'D. Critical Infrastructure',
        body:
          criticalNodes.length > 0
            ? `${criticalNodes.length} asset(s) currently sit in outage or critical risk status and dominate potential systemic consequence.`
            : 'No nodes remain in outage or critical risk status.',
        bullets: criticalNodes.slice(0, 6).map(
          ({ node, state }) =>
            `${node.name} (${CATEGORY_META[node.category].label}) — Status: ${state.status.replaceAll('_', ' ')}, Impact: ${state.impactScore}/100, Criticality: ${node.criticalityScore}/100, Downstream affected: ${state.affectedDownstreamCount}.`,
        ),
      },
      resilienceAssessment: {
        title: 'E. Resilience Assessment',
        body: `Nova City's simulated resilience index is ${metrics.resilienceScore}/100 (${resilienceRating}), a change of -${resilienceDrop} points from the baseline ${result.baselineResilienceScore}/100. The dependency vulnerability index stands at ${metrics.dependencyVulnerabilityIndex}/100.`,
        bullets: [
          `Operational Continuity: ${Math.round(
            ((metrics.operationalNodes + metrics.restoredNodes) / Math.max(1, metrics.totalNodes)) * 100,
          )}% of assets operating or restored.`,
          `Active Dependency Stress: ${activeEdgesCount} triggered links vs. ${bufferedEdgesCount} redundancy-buffered links.`,
          `Restored / Recovering: ${metrics.restoredNodes} restored, ${metrics.recoveryInProgressNodes} recovery in progress.`,
        ],
      },
      recoveryPriorities: {
        title: 'F. Recovery Priorities (Simulated)',
        body:
          topPriorities.length > 0
            ? 'Based on criticality, downstream blast radius, cascade depth, and backup limits, the recommended simulated restoration sequence focuses first on upstream root causes and life-safety nodes.'
            : 'All impacted nodes are currently restored or operational.',
        bullets: topPriorities.map(
          (p) =>
            `#${p.rank} ${p.nodeName} (Priority ${p.priorityScore}/100, ~${p.estimatedRecoveryHours}h est.) — ${p.reason}`,
        ),
      },
      uncertaintyAnalysis: {
        title: 'G. Uncertainty Analysis',
        body: 'Because ResQGrid is a deterministic simulation prototype operating on fictional Nova City data, predicted outcomes depend strongly on static assumptions and unmodeled operational dynamics.',
        bullets: [
          ...assumptions,
          'Mutual-aid resources, weather-induced roadblocks, and manual rerouting are not dynamically simulated.',
          'All outputs represent potential simulated exposure — never confirmed real-world outcomes.',
        ],
      },
    },
  };
}
