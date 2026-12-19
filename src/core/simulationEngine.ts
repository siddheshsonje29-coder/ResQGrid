import {
  CATEGORY_META,
  DISASTER_SCENARIOS,
  NOVA_CITY_EDGES,
  NOVA_CITY_NODES,
  SEVERITY_META,
} from './dataset';
import type {
  CascadeStepRecord,
  CategoryImpactBreakdown,
  DependencyEdge,
  DisasterScenario,
  EdgeSimulationState,
  InfrastructureCategory,
  InfrastructureNode,
  InfrastructureStatus,
  LevelImpactBreakdown,
  NodeSimulationState,
  RecoveryPriorityItem,
  SeverityLevel,
  SimulationConfig,
  SimulationMetrics,
  SimulationResult,
  VulnerabilityNodeRank,
} from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface EngineOptions {
  nodes?: InfrastructureNode[];
  edges?: DependencyEdge[];
  scenarios?: DisasterScenario[];
  restoredNodeIds?: string[];
  recoveringNodeIds?: string[];
  simulationId?: string;
  timestamp?: string;
}

function buildAdjacency(nodes: InfrastructureNode[], edges: DependencyEdge[]) {
  const nodeMap = new Map<string, InfrastructureNode>();
  const outgoing = new Map<string, DependencyEdge[]>();
  const incoming = new Map<string, DependencyEdge[]>();

  for (const n of nodes) {
    nodeMap.set(n.id, n);
    outgoing.set(n.id, []);
    incoming.set(n.id, []);
  }
  for (const e of edges) {
    outgoing.get(e.source)?.push(e);
    incoming.get(e.target)?.push(e);
  }
  return { nodeMap, outgoing, incoming };
}

/**
 * Deterministic ID generator based on simulation inputs so identical runs
 * produce consistent signatures when no explicit ID is passed.
 */
function deterministicSignature(
  scenarioId: string,
  initialNodeId: string,
  additionalIds: string[],
  severity: SeverityLevel,
): string {
  const key = [scenarioId, initialNodeId, ...[...additionalIds].sort(), severity].join('|');
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `sim-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function getAllDownstreamNodes(
  startId: string,
  outgoing: Map<string, DependencyEdge[]>,
): Set<string> {
  const visited = new Set<string>();
  const queue = [startId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    const out = outgoing.get(current) ?? [];
    for (const edge of out) {
      if (!visited.has(edge.target) && edge.target !== startId) {
        visited.add(edge.target);
        queue.push(edge.target);
      }
    }
  }
  return visited;
}

function computeBaselineResilience(
  nodes: InfrastructureNode[],
  edges: DependencyEdge[],
): number {
  const { outgoing } = buildAdjacency(nodes, edges);
  const totalWeight = nodes.reduce((acc, n) => acc + n.criticalityScore, 0);
  if (totalWeight === 0) return 100;
  // Baseline reflects structural redundancy minus single-point-of-failure exposure
  const avgRedundancy =
    nodes.reduce((acc, n) => acc + n.metadata.redundancyLevel * n.criticalityScore, 0) /
    totalWeight;
  const highFanoutPenalty = nodes.reduce((acc, n) => {
    const outCount = outgoing.get(n.id)?.length ?? 0;
    return acc + (outCount >= 4 ? 1.8 : outCount >= 3 ? 0.9 : 0);
  }, 0);
  return Math.round(clamp(82 + avgRedundancy * 28 - highFanoutPenalty, 70, 96));
}

export function getBaselineVulnerabilityRanking(
  nodes: InfrastructureNode[] = NOVA_CITY_NODES,
  edges: DependencyEdge[] = NOVA_CITY_EDGES,
): VulnerabilityNodeRank[] {
  const { outgoing, incoming } = buildAdjacency(nodes, edges);
  const maxReach = Math.max(1, nodes.length - 1);

  return nodes
    .map((node) => {
      const upstreamCount = incoming.get(node.id)?.length ?? 0;
      const downstreamSet = getAllDownstreamNodes(node.id, outgoing);
      const downstreamCount = outgoing.get(node.id)?.length ?? 0;
      const reachRatio = downstreamSet.size / maxReach;
      const redundancyPenalty = 1 - node.metadata.redundancyLevel;
      const centralityScore = Math.round(
        clamp(
          reachRatio * 48 +
            (node.criticalityScore / 100) * 32 +
            redundancyPenalty * 20,
          0,
          100,
        ),
      );
      const risk: VulnerabilityNodeRank['singlePointOfFailureRisk'] =
        centralityScore >= 76
          ? 'critical'
          : centralityScore >= 58
            ? 'high'
            : centralityScore >= 38
              ? 'moderate'
              : 'low';

      return {
        nodeId: node.id,
        nodeName: node.name,
        category: node.category,
        upstreamCount,
        downstreamCount,
        criticalityScore: node.criticalityScore,
        centralityScore,
        singlePointOfFailureRisk: risk,
      };
    })
    .sort((a, b) => b.centralityScore - a.centralityScore);
}

/**
 * Generates a calm, all-operational baseline simulation state derived from the real dataset.
 */
export function createBaselineSimulation(
  nodes: InfrastructureNode[] = NOVA_CITY_NODES,
  edges: DependencyEdge[] = NOVA_CITY_EDGES,
): SimulationResult {
  const { outgoing, incoming } = buildAdjacency(nodes, edges);
  const baselineResilience = computeBaselineResilience(nodes, edges);

  const nodeStates: Record<string, NodeSimulationState> = {};
  for (const n of nodes) {
    nodeStates[n.id] = {
      nodeId: n.id,
      status: 'operational',
      baseStatus: 'operational',
      cascadeLevel: null,
      impactScore: 0,
      effectiveExposure: 0,
      upstreamCount: incoming.get(n.id)?.length ?? 0,
      downstreamCount: outgoing.get(n.id)?.length ?? 0,
      affectedDownstreamCount: 0,
      triggerSources: [],
      explanation: 'Operating normally within simulated baseline capacity.',
    };
  }

  const edgeStates: Record<string, EdgeSimulationState> = {};
  for (const e of edges) {
    edgeStates[e.id] = {
      edgeId: e.id,
      activePropagation: false,
      propagationLevel: null,
      propagatedSignal: 0,
      bufferedByRedundancy: false,
    };
  }

  const categoryBreakdown = buildCategoryBreakdown(nodes, nodeStates);

  return {
    id: 'baseline-nova-city',
    timestamp: new Date().toISOString(),
    config: {
      scenarioId: 'baseline',
      scenarioName: 'Baseline Operational State',
      initialNodeId: '',
      severity: 'low',
    },
    isDemoScenario: false,
    nodeStates,
    edgeStates,
    cascadeTimeline: [],
    recoveryPriorities: [],
    categoryBreakdown,
    levelBreakdown: [],
    metrics: {
      totalNodes: nodes.length,
      operationalNodes: nodes.length,
      potentiallyAffectedNodes: 0,
      criticalRiskNodes: 0,
      simulatedOutageNodes: 0,
      recoveryInProgressNodes: 0,
      restoredNodes: 0,
      totalImpactedNodes: 0,
      resilienceScore: baselineResilience,
      estimatedPopulationAffected: 0,
      maxCascadeDepth: 0,
      averageImpactScore: 0,
      dependencyVulnerabilityIndex: 12,
    },
    activeRestorations: [],
    recoveringNodes: [],
    baselineResilienceScore: baselineResilience,
  };
}

function buildCategoryBreakdown(
  nodes: InfrastructureNode[],
  nodeStates: Record<string, NodeSimulationState>,
): CategoryImpactBreakdown[] {
  const categories = Object.keys(CATEGORY_META) as InfrastructureCategory[];
  return categories.map((category) => {
    const items = nodes.filter((n) => n.category === category);
    let operational = 0;
    let affected = 0;
    let critical = 0;
    let outage = 0;
    let recovering = 0;
    let restored = 0;
    let impactSum = 0;

    for (const item of items) {
      const s = nodeStates[item.id];
      impactSum += s.impactScore;
      switch (s.status) {
        case 'operational':
          operational += 1;
          break;
        case 'potentially_affected':
          affected += 1;
          break;
        case 'critical_risk':
          critical += 1;
          break;
        case 'simulated_outage':
          outage += 1;
          break;
        case 'recovery_in_progress':
          recovering += 1;
          break;
        case 'restored':
          restored += 1;
          break;
      }
    }

    return {
      category,
      label: CATEGORY_META[category].label,
      total: items.length,
      operational,
      affected,
      critical,
      outage,
      recovering,
      restored,
      avgImpact: items.length ? Math.round(impactSum / items.length) : 0,
    };
  });
}

/**
 * Core Deterministic Cascading Failure Propagation Engine.
 * Uses multi-wave BFS graph traversal with dependency strengths, thresholds,
 * backup redundancy damping, noisy-OR compound exposure, and restoration overrides.
 */
export function runDisasterSimulation(
  config: SimulationConfig,
  options: EngineOptions = {},
): SimulationResult {
  const nodes = options.nodes ?? NOVA_CITY_NODES;
  const edges = options.edges ?? NOVA_CITY_EDGES;
  const scenarios = options.scenarios ?? DISASTER_SCENARIOS;
  const restoredSet = new Set(options.restoredNodeIds ?? []);
  const recoveringSet = new Set(options.recoveringNodeIds ?? []);

  const { nodeMap, outgoing, incoming } = buildAdjacency(nodes, edges);
  const scenario = scenarios.find((s) => s.id === config.scenarioId);
  const severityMult = SEVERITY_META[config.severity].multiplier;
  const baselineResilience = computeBaselineResilience(nodes, edges);

  const rawInitialIds = [
    config.initialNodeId,
    ...(config.additionalOutageNodeIds ?? []),
  ].filter((id) => nodeMap.has(id));
  const initialIds = Array.from(new Set(rawInitialIds));

  // Tracking maps for deterministic propagation
  const exposureByNode = new Map<string, number>();
  const levelByNode = new Map<string, number>();
  const triggerSourcesByNode = new Map<string, string[]>();
  const primaryTriggerEdgeByNode = new Map<string, DependencyEdge>();
  const primaryTriggerSourceByNode = new Map<string, string>();
  const edgeStates: Record<string, EdgeSimulationState> = {};

  for (const e of edges) {
    edgeStates[e.id] = {
      edgeId: e.id,
      activePropagation: false,
      propagationLevel: null,
      propagatedSignal: 0,
      bufferedByRedundancy: false,
    };
  }

  for (const n of nodes) {
    exposureByNode.set(n.id, 0);
    triggerSourcesByNode.set(n.id, []);
  }

  // Track individual edge contributions into each target node for noisy-OR aggregation
  const edgeContributions = new Map<string, Map<string, number>>();
  for (const n of nodes) {
    edgeContributions.set(n.id, new Map());
  }

  // Level 0 seeding
  const frontier: Array<{ nodeId: string; level: number }> = [];
  for (const id of initialIds) {
    if (restoredSet.has(id)) {
      // Restored initial node no longer actively propagates outages
      exposureByNode.set(id, 0.04);
      levelByNode.set(id, 0);
      continue;
    }
    const baseExp = recoveringSet.has(id) ? 0.42 : 0.96;
    exposureByNode.set(id, baseExp);
    levelByNode.set(id, 0);
    frontier.push({ nodeId: id, level: 0 });
  }

  const MAX_CASCADE_DEPTH = 5;
  const cascadeEvents: CascadeStepRecord[] = [];

  // Record level 0 events
  for (const id of initialIds) {
    const node = nodeMap.get(id)!;
    const isRestored = restoredSet.has(id);
    const isRecovering = recoveringSet.has(id);
    cascadeEvents.push({
      nodeId: id,
      nodeName: node.name,
      category: node.category,
      level: 0,
      status: isRestored
        ? 'restored'
        : isRecovering
          ? 'recovery_in_progress'
          : 'simulated_outage',
      impactScore: isRestored ? 5 : isRecovering ? 46 : Math.round(clamp(90 + severityMult * 8, 92, 100)),
      triggerSourceId: null,
      triggerSourceName: null,
      triggerEdgeId: null,
      triggerReason: isRestored
        ? 'Initial outage node has been marked restored in simulation.'
        : isRecovering
          ? 'Initial outage node is currently in simulated recovery mode.'
          : `Initial simulated outage in ${scenario?.name ?? config.scenarioName} (${SEVERITY_META[config.severity].label} severity).`,
      redundancyBuffered: false,
      backupAbsorbed: false,
    });
  }

  // Wave-based deterministic BFS traversal
  let currentLevel = 0;
  let activeWave = frontier;
  const processedAtExposure = new Map<string, number>();

  while (activeWave.length > 0 && currentLevel < MAX_CASCADE_DEPTH) {
    const nextWaveSet = new Set<string>();
    const waveQueue = [...activeWave].sort((a, b) => a.nodeId.localeCompare(b.nodeId));

    for (const item of waveQueue) {
      const sourceNode = nodeMap.get(item.nodeId);
      if (!sourceNode) continue;

      if (restoredSet.has(sourceNode.id)) continue;

      const sourceExposure = exposureByNode.get(sourceNode.id) ?? 0;
      const lastSent = processedAtExposure.get(sourceNode.id) ?? 0;
      if (sourceExposure <= 0.22 || Math.abs(sourceExposure - lastSent) < 0.03) {
        continue;
      }
      processedAtExposure.set(sourceNode.id, sourceExposure);

      const outEdges = [...(outgoing.get(sourceNode.id) ?? [])].sort((a, b) =>
        a.id.localeCompare(b.id),
      );

      for (const edge of outEdges) {
        const targetNode = nodeMap.get(edge.target);
        if (!targetNode) continue;

        // Do not loop back into initial active outage nodes
        if (initialIds.includes(targetNode.id)) continue;

        // Restored nodes isolate downstream propagation
        const catMult =
          scenario?.categoryVulnerabilityMultipliers?.[targetNode.category] ?? 1.0;

        // Raw incoming signal before target backup damping
        const rawSignal = clamp(
          sourceExposure *
            edge.dependencyStrength *
            (1 - edge.redundancyFactor) *
            severityMult *
            catMult,
          0,
          1,
        );

        // Apply target's internal redundancy/backup buffer
        const dampedSignal = clamp(
          rawSignal * (1 - targetNode.metadata.redundancyLevel * 0.48),
          0,
          1,
        );

        if (rawSignal < edge.propagationThreshold || dampedSignal < 0.2) {
          if (!edgeStates[edge.id].activePropagation) {
            edgeStates[edge.id] = {
              edgeId: edge.id,
              activePropagation: false,
              propagationLevel: null,
              propagatedSignal: Number(dampedSignal.toFixed(3)),
              bufferedByRedundancy: true,
            };
          }
          continue;
        }

        // Propagation crosses threshold
        edgeStates[edge.id] = {
          edgeId: edge.id,
          activePropagation: true,
          propagationLevel: item.level + 1,
          propagatedSignal: Number(dampedSignal.toFixed(3)),
          bufferedByRedundancy: false,
        };

        if (restoredSet.has(targetNode.id)) {
          continue;
        }

        const contribMap = edgeContributions.get(targetNode.id)!;
        const prevEdgeContrib = contribMap.get(edge.id) ?? 0;
        const nextEdgeContrib = recoveringSet.has(targetNode.id)
          ? dampedSignal * 0.55
          : dampedSignal;

        if (nextEdgeContrib > prevEdgeContrib + 0.01) {
          contribMap.set(edge.id, nextEdgeContrib);
        }

        // Compound exposure using bounded noisy-OR across all incoming active edges
        let survivalProb = 1;
        for (const c of contribMap.values()) {
          survivalProb *= 1 - clamp(c, 0, 0.96);
        }
        const combinedExposure = clamp(1 - survivalProb, 0, 0.98);
        const prevExposure = exposureByNode.get(targetNode.id) ?? 0;

        if (combinedExposure > prevExposure + 0.01) {
          exposureByNode.set(targetNode.id, combinedExposure);
          const sources = triggerSourcesByNode.get(targetNode.id)!;
          if (!sources.includes(sourceNode.id)) {
            sources.push(sourceNode.id);
          }
          if (!levelByNode.has(targetNode.id)) {
            levelByNode.set(targetNode.id, item.level + 1);
          }
          if (!primaryTriggerEdgeByNode.has(targetNode.id)) {
            primaryTriggerEdgeByNode.set(targetNode.id, edge);
            primaryTriggerSourceByNode.set(targetNode.id, sourceNode.id);
          }
          nextWaveSet.add(targetNode.id);
        }
      }
    }

    currentLevel += 1;
    activeWave = Array.from(nextWaveSet)
      .sort()
      .map((nodeId) => ({
        nodeId,
        level: levelByNode.get(nodeId) ?? currentLevel,
      }));
  }

  // Finalize node states
  const nodeStates: Record<string, NodeSimulationState> = {};

  for (const node of nodes) {
    const isInitial = initialIds.includes(node.id);
    const isRestored = restoredSet.has(node.id);
    const isRecovering = recoveringSet.has(node.id);
    const effectiveExposure = exposureByNode.get(node.id) ?? 0;
    const cascadeLevel = levelByNode.has(node.id) ? levelByNode.get(node.id)! : null;
    const triggerSources = triggerSourcesByNode.get(node.id) ?? [];

    let impactScore = 0;
    let status: InfrastructureStatus = 'operational';
    let explanation = 'No significant propagated disruption detected; operating normally.';

    if (isRestored) {
      status = 'restored';
      impactScore = 4;
      explanation =
        'Manually marked restored in the recovery simulation. Downstream propagation through this node is isolated.';
    } else if (isInitial) {
      if (isRecovering) {
        status = 'recovery_in_progress';
        impactScore = 48;
        explanation =
          'Initial outage node is undergoing simulated restoration. Residual downstream load stress persists.';
      } else {
        status = 'simulated_outage';
        impactScore = Math.round(clamp(90 + severityMult * 8, 92, 100));
        explanation = `Primary simulated outage source (${SEVERITY_META[config.severity].label} severity). Initiates Level 1 dependency propagation.`;
      }
    } else if (effectiveExposure > 0) {
      const rawImpact =
        effectiveExposure *
        node.impactWeight *
        (0.58 + node.criticalityScore / 185) *
        100;
      impactScore = Math.round(clamp(rawImpact, 0, 96));

      if (isRecovering) {
        status = 'recovery_in_progress';
        impactScore = Math.max(18, Math.round(impactScore * 0.56));
        explanation = `Simulated recovery teams are stabilizing this asset (${node.metadata.estimatedRecoveryHours}h est.).`;
      } else if (
        impactScore >= 68 ||
        (effectiveExposure >= 0.58 && node.criticalityScore >= 85)
      ) {
        status = 'critical_risk';
        const srcNames = triggerSources
          .map((id) => nodeMap.get(id)?.shortName ?? id)
          .join(', ');
        explanation = `Critical simulated exposure (${Math.round(effectiveExposure * 100)}%) driven by ${srcNames || 'compound upstream stress'}. High criticality (${node.criticalityScore}/100) exceeds local backup margin.`;
      } else if (impactScore >= 28 || effectiveExposure >= 0.24) {
        status = 'potentially_affected';
        const srcNames = triggerSources
          .map((id) => nodeMap.get(id)?.shortName ?? id)
          .join(', ');
        explanation = `Potentially affected via Level ${cascadeLevel ?? 1} dependency from ${srcNames || 'upstream infrastructure'}. Backup (${node.metadata.backupDescription}) partially moderates impact.`;
      } else {
        status = 'operational';
        explanation = `Minor upstream stress detected (${Math.round(effectiveExposure * 100)}%) and absorbed by redundancy/backup capacity.`;
      }
    }

    nodeStates[node.id] = {
      nodeId: node.id,
      status,
      baseStatus: status,
      cascadeLevel: status === 'operational' ? null : cascadeLevel,
      impactScore,
      effectiveExposure: Number(effectiveExposure.toFixed(3)),
      upstreamCount: incoming.get(node.id)?.length ?? 0,
      downstreamCount: outgoing.get(node.id)?.length ?? 0,
      affectedDownstreamCount: 0,
      triggerSources,
      explanation,
    };
  }

  // Compute affected downstream counts per node
  for (const node of nodes) {
    const reachable = getAllDownstreamNodes(node.id, outgoing);
    let affectedCount = 0;
    for (const targetId of reachable) {
      const s = nodeStates[targetId];
      if (
        s.status === 'potentially_affected' ||
        s.status === 'critical_risk' ||
        s.status === 'simulated_outage'
      ) {
        affectedCount += 1;
      }
    }
    nodeStates[node.id].affectedDownstreamCount = affectedCount;
  }

  // Build sorted cascade timeline events for non-level-0 nodes
  const secondaryEvents: CascadeStepRecord[] = [];
  for (const node of nodes) {
    if (initialIds.includes(node.id)) continue;
    const state = nodeStates[node.id];
    if (state.cascadeLevel === null || state.status === 'operational') continue;
    const edge = primaryTriggerEdgeByNode.get(node.id);
    const srcId = primaryTriggerSourceByNode.get(node.id) ?? state.triggerSources[0] ?? null;
    const srcNode = srcId ? nodeMap.get(srcId) : undefined;
    secondaryEvents.push({
      nodeId: node.id,
      nodeName: node.name,
      category: node.category,
      level: state.cascadeLevel,
      status: state.status,
      impactScore: state.impactScore,
      triggerSourceId: srcId,
      triggerSourceName: srcNode?.name ?? null,
      triggerEdgeId: edge?.id ?? null,
      triggerReason: edge
        ? `${edge.label} (strength ${Math.round(edge.dependencyStrength * 100)}%, threshold ${Math.round(edge.propagationThreshold * 100)}%)`
        : 'Compound upstream dependency pressure',
      redundancyBuffered: node.metadata.redundancyLevel >= 0.35,
      backupAbsorbed: false,
    });
  }

  secondaryEvents.sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    if (b.impactScore !== a.impactScore) return b.impactScore - a.impactScore;
    return a.nodeName.localeCompare(b.nodeName);
  });

  const cascadeTimeline = [...cascadeEvents, ...secondaryEvents];

  // Build Level Breakdown
  const levelMap = new Map<number, { count: number; critical: number; impactSum: number }>();
  for (const ev of cascadeTimeline) {
    if (ev.status === 'restored') continue;
    const entry = levelMap.get(ev.level) ?? { count: 0, critical: 0, impactSum: 0 };
    entry.count += 1;
    if (ev.status === 'critical_risk' || ev.status === 'simulated_outage') {
      entry.critical += 1;
    }
    entry.impactSum += ev.impactScore;
    levelMap.set(ev.level, entry);
  }
  const levelLabels: Record<number, string> = {
    0: 'Level 0 — Initial Outage',
    1: 'Level 1 — Direct Dependencies',
    2: 'Level 2 — Secondary Cascade',
    3: 'Level 3 — Tertiary Impact',
    4: 'Level 4 — Extended Cascade',
  };
  const levelBreakdown: LevelImpactBreakdown[] = Array.from(levelMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([level, data]) => ({
      level,
      label: levelLabels[level] ?? `Level ${level} — Further Cascade`,
      count: data.count,
      criticalCount: data.critical,
      avgImpact: data.count ? Math.round(data.impactSum / data.count) : 0,
    }));

  // Recovery prioritization ranking
  const recoveryCandidates = nodes.filter((n) => {
    const s = nodeStates[n.id].status;
    return (
      s === 'simulated_outage' ||
      s === 'critical_risk' ||
      s === 'potentially_affected' ||
      s === 'recovery_in_progress'
    );
  });

  const maxDownstream = Math.max(
    1,
    ...nodes.map((n) => nodeStates[n.id].affectedDownstreamCount),
  );
  const maxDirect = Math.max(1, ...nodes.map((n) => nodeStates[n.id].downstreamCount));

  const recoveryPriorities: RecoveryPriorityItem[] = recoveryCandidates
    .map((node) => {
      const state = nodeStates[node.id];
      const outEdges = outgoing.get(node.id) ?? [];
      const avgStrength = outEdges.length
        ? outEdges.reduce((acc, e) => acc + e.dependencyStrength, 0) / outEdges.length
        : 0;
      const depthBonus =
        state.cascadeLevel === 0
          ? 1.0
          : state.cascadeLevel === 1
            ? 0.78
            : state.cascadeLevel === 2
              ? 0.56
              : 0.36;
      const quickWinBonus = (11 - node.metadata.recoveryComplexity) / 10;

      const rawScore =
        (node.criticalityScore / 100) * 28 +
        (state.affectedDownstreamCount / maxDownstream) * 24 +
        (state.downstreamCount / maxDirect) * 12 +
        (state.impactScore / 100) * 18 +
        depthBonus * 10 +
        (1 - node.metadata.redundancyLevel) * 5 +
        quickWinBonus * 3;

      const priorityScore = Math.round(clamp(rawScore, 10, 99));

      const reasons: string[] = [];
      if (state.cascadeLevel === 0) reasons.push('root outage source');
      if (node.criticalityScore >= 90) reasons.push(`high criticality (${node.criticalityScore}/100)`);
      if (state.affectedDownstreamCount >= 3)
        reasons.push(`${state.affectedDownstreamCount} impacted downstream assets`);
      else if (state.downstreamCount >= 2)
        reasons.push(`${state.downstreamCount} direct dependent services`);
      if (node.metadata.redundancyLevel <= 0.25) reasons.push('limited backup redundancy');
      if (state.status === 'critical_risk') reasons.push('currently at critical risk');

      return {
        rank: 0,
        nodeId: node.id,
        nodeName: node.name,
        category: node.category,
        status: state.status,
        priorityScore,
        criticalityScore: node.criticalityScore,
        impactScore: state.impactScore,
        cascadeLevel: state.cascadeLevel ?? 0,
        dependentCount: state.downstreamCount,
        potentiallyAffectedDownstream: state.affectedDownstreamCount,
        dependencyStrengthAvg: Number(avgStrength.toFixed(2)),
        redundancyLevel: node.metadata.redundancyLevel,
        recoveryComplexity: node.metadata.recoveryComplexity,
        estimatedRecoveryHours: node.metadata.estimatedRecoveryHours,
        reason:
          reasons.length > 0
            ? `Prioritized due to ${reasons.join(', ')}.`
            : 'Moderate dependency impact; schedule after critical hubs stabilize.',
      };
    })
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      return b.criticalityScore - a.criticalityScore;
    })
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  // Aggregate metrics
  let operationalNodes = 0;
  let potentiallyAffectedNodes = 0;
  let criticalRiskNodes = 0;
  let simulatedOutageNodes = 0;
  let recoveryInProgressNodes = 0;
  let restoredNodes = 0;
  let impactSum = 0;
  let weightedPenalty = 0;
  let totalCriticalityWeight = 0;
  let estimatedPopulationAffected = 0;
  let maxCascadeDepth = 0;

  for (const node of nodes) {
    const state = nodeStates[node.id];
    totalCriticalityWeight += node.criticalityScore;
    impactSum += state.impactScore;
    if (state.cascadeLevel !== null && state.status !== 'restored') {
      maxCascadeDepth = Math.max(maxCascadeDepth, state.cascadeLevel);
    }

    switch (state.status) {
      case 'operational':
        operationalNodes += 1;
        break;
      case 'potentially_affected':
        potentiallyAffectedNodes += 1;
        weightedPenalty += node.criticalityScore * 0.42;
        estimatedPopulationAffected = Math.max(
          estimatedPopulationAffected,
          Math.round(node.metadata.estimatedPopulationServed * 0.55),
        );
        break;
      case 'critical_risk':
        criticalRiskNodes += 1;
        weightedPenalty += node.criticalityScore * 0.82;
        estimatedPopulationAffected = Math.max(
          estimatedPopulationAffected,
          Math.round(node.metadata.estimatedPopulationServed * 0.85),
        );
        break;
      case 'simulated_outage':
        simulatedOutageNodes += 1;
        weightedPenalty += node.criticalityScore * 1.0;
        estimatedPopulationAffected = Math.max(
          estimatedPopulationAffected,
          node.metadata.estimatedPopulationServed,
        );
        break;
      case 'recovery_in_progress':
        recoveryInProgressNodes += 1;
        weightedPenalty += node.criticalityScore * 0.35;
        estimatedPopulationAffected = Math.max(
          estimatedPopulationAffected,
          Math.round(node.metadata.estimatedPopulationServed * 0.45),
        );
        break;
      case 'restored':
        restoredNodes += 1;
        break;
    }
  }

  // Add mild additive estimate for cross-service disruption (capped cleanly)
  const totalImpactedNodes =
    potentiallyAffectedNodes + criticalRiskNodes + simulatedOutageNodes + recoveryInProgressNodes;
  const activePropagationRatio =
    Object.values(edgeStates).filter((e) => e.activePropagation).length /
    Math.max(1, edges.length);

  const depthPenalty = maxCascadeDepth * 2.2;
  const normalizedPenalty =
    totalCriticalityWeight > 0 ? (weightedPenalty / totalCriticalityWeight) * 84 : 0;
  const resilienceScore = Math.round(
    clamp(baselineResilience - normalizedPenalty - depthPenalty + restoredNodes * 1.2, 8, 98),
  );

  const dependencyVulnerabilityIndex = Math.round(
    clamp(activePropagationRatio * 68 + (criticalRiskNodes / Math.max(1, nodes.length)) * 55, 8, 99),
  );

  const metrics: SimulationMetrics = {
    totalNodes: nodes.length,
    operationalNodes,
    potentiallyAffectedNodes,
    criticalRiskNodes,
    simulatedOutageNodes,
    recoveryInProgressNodes,
    restoredNodes,
    totalImpactedNodes,
    resilienceScore,
    estimatedPopulationAffected,
    maxCascadeDepth,
    averageImpactScore: nodes.length ? Math.round(impactSum / nodes.length) : 0,
    dependencyVulnerabilityIndex,
  };

  const simId =
    options.simulationId ??
    deterministicSignature(
      config.scenarioId,
      config.initialNodeId,
      config.additionalOutageNodeIds ?? [],
      config.severity,
    );

  return {
    id: simId,
    timestamp: options.timestamp ?? new Date().toISOString(),
    config,
    isDemoScenario: Boolean(scenario?.isDemoFeatured),
    nodeStates,
    edgeStates,
    cascadeTimeline,
    recoveryPriorities,
    categoryBreakdown: buildCategoryBreakdown(nodes, nodeStates),
    levelBreakdown,
    metrics,
    activeRestorations: Array.from(restoredSet),
    recoveringNodes: Array.from(recoveringSet),
    baselineResilienceScore: baselineResilience,
  };
}
