export type InfrastructureCategory =
  | 'electricity'
  | 'water'
  | 'healthcare'
  | 'transport'
  | 'communication'
  | 'emergency'
  | 'fuel'
  | 'municipal';

export type InfrastructureStatus =
  | 'operational'
  | 'simulated_outage'
  | 'potentially_affected'
  | 'critical_risk'
  | 'recovery_in_progress'
  | 'restored';

export type DependencyType =
  | 'power_feed'
  | 'water_supply'
  | 'telecom_link'
  | 'fuel_supply'
  | 'data_control'
  | 'transport_access'
  | 'emergency_dispatch';

export type SeverityLevel = 'low' | 'moderate' | 'high' | 'severe';

export interface InfrastructureMetadata {
  sector: string;
  capacityLabel: string;
  backupDescription: string;
  estimatedPopulationServed: number;
  redundancyLevel: number; // 0 (none) to 0.75 (high dual-redundant)
  recoveryComplexity: number; // 1 (simple) to 10 (complex)
  estimatedRecoveryHours: number;
  lat: number;
  lng: number;
}

export interface InfrastructureNode {
  id: string;
  name: string;
  shortName: string;
  category: InfrastructureCategory;
  description: string;
  criticalityScore: number; // 1..100
  impactWeight: number; // 0.5..1.5
  defaultStatus: InfrastructureStatus;
  layout: { x: number; y: number };
  metadata: InfrastructureMetadata;
}

export interface DependencyEdge {
  id: string;
  source: string;
  target: string;
  dependencyType: DependencyType;
  label: string;
  dependencyStrength: number; // 0..1 — how strongly target relies on source
  propagationThreshold: number; // 0..1 — min incoming impact signal to propagate
  redundancyFactor: number; // 0..0.7 — damping from alternate paths/backup
  isCriticalPath: boolean;
}

export interface DisasterScenario {
  id: string;
  name: string;
  shortLabel: string;
  category:
    | 'urban_flooding'
    | 'severe_storm'
    | 'power_failure'
    | 'comms_disruption'
    | 'water_failure'
    | 'multi_infrastructure';
  description: string;
  defaultInitialNodeId: string;
  secondaryInitialNodeIds?: string[];
  defaultSeverity: SeverityLevel;
  expectedVulnerability: string;
  assumptions: string[];
  isDemoFeatured?: boolean;
  categoryVulnerabilityMultipliers: Partial<Record<InfrastructureCategory, number>>;
}

export interface CascadeStepRecord {
  nodeId: string;
  nodeName: string;
  category: InfrastructureCategory;
  level: number;
  status: InfrastructureStatus;
  impactScore: number; // 0..100
  triggerSourceId: string | null;
  triggerSourceName: string | null;
  triggerEdgeId: string | null;
  triggerReason: string;
  redundancyBuffered: boolean;
  backupAbsorbed: boolean;
}

export interface NodeSimulationState {
  nodeId: string;
  status: InfrastructureStatus;
  baseStatus: InfrastructureStatus;
  cascadeLevel: number | null; // 0 = initial, 1 = direct, 2 = secondary, 3+ = further
  impactScore: number; // 0..100
  effectiveExposure: number; // 0..1
  upstreamCount: number;
  downstreamCount: number;
  affectedDownstreamCount: number;
  triggerSources: string[];
  explanation: string;
}

export interface EdgeSimulationState {
  edgeId: string;
  activePropagation: boolean;
  propagationLevel: number | null;
  propagatedSignal: number; // 0..1
  bufferedByRedundancy: boolean;
}

export interface RecoveryPriorityItem {
  rank: number;
  nodeId: string;
  nodeName: string;
  category: InfrastructureCategory;
  status: InfrastructureStatus;
  priorityScore: number; // 0..100
  criticalityScore: number;
  impactScore: number;
  cascadeLevel: number;
  dependentCount: number;
  potentiallyAffectedDownstream: number;
  dependencyStrengthAvg: number;
  redundancyLevel: number;
  recoveryComplexity: number;
  estimatedRecoveryHours: number;
  reason: string;
}

export interface CategoryImpactBreakdown {
  category: InfrastructureCategory;
  label: string;
  total: number;
  operational: number;
  affected: number;
  critical: number;
  outage: number;
  recovering: number;
  restored: number;
  avgImpact: number;
}

export interface LevelImpactBreakdown {
  level: number;
  label: string;
  count: number;
  criticalCount: number;
  avgImpact: number;
}

export interface SimulationMetrics {
  totalNodes: number;
  operationalNodes: number;
  potentiallyAffectedNodes: number;
  criticalRiskNodes: number;
  simulatedOutageNodes: number;
  recoveryInProgressNodes: number;
  restoredNodes: number;
  totalImpactedNodes: number;
  resilienceScore: number; // 0..100
  estimatedPopulationAffected: number;
  maxCascadeDepth: number;
  averageImpactScore: number;
  dependencyVulnerabilityIndex: number; // 0..100
}

export interface SimulationConfig {
  scenarioId: string;
  scenarioName: string;
  initialNodeId: string;
  additionalOutageNodeIds?: string[];
  severity: SeverityLevel;
}

export interface SimulationResult {
  id: string;
  timestamp: string;
  config: SimulationConfig;
  isDemoScenario: boolean;
  nodeStates: Record<string, NodeSimulationState>;
  edgeStates: Record<string, EdgeSimulationState>;
  cascadeTimeline: CascadeStepRecord[];
  recoveryPriorities: RecoveryPriorityItem[];
  categoryBreakdown: CategoryImpactBreakdown[];
  levelBreakdown: LevelImpactBreakdown[];
  metrics: SimulationMetrics;
  activeRestorations: string[];
  recoveringNodes: string[];
  baselineResilienceScore: number;
}

export interface AnalysisSection {
  title: string;
  body: string;
  bullets?: string[];
}

export interface ImpactAnalysisReport {
  id: string;
  simulationId: string;
  generatedAt: string;
  engineType: 'ai_gemini' | 'ai_openai' | 'deterministic_local';
  engineLabel: string;
  disclaimer: string;
  executiveSummary: string;
  sections: {
    disasterOverview: AnalysisSection;
    infrastructureImpact: AnalysisSection;
    cascadingFailureAnalysis: AnalysisSection;
    criticalInfrastructure: AnalysisSection;
    resilienceAssessment: AnalysisSection;
    recoveryPriorities: AnalysisSection;
    uncertaintyAnalysis: AnalysisSection;
  };
}

export interface SimulationHistoryRecord {
  id: string;
  timestamp: string;
  scenarioId: string;
  scenarioName: string;
  initialNodeId: string;
  initialNodeName: string;
  severity: SeverityLevel;
  affectedCount: number;
  criticalCount: number;
  outageCount: number;
  resilienceScore: number;
  maxCascadeDepth: number;
  recoveryStatus: 'pending' | 'in_progress' | 'stabilized';
  result: SimulationResult;
  report?: ImpactAnalysisReport;
}

export interface VulnerabilityNodeRank {
  nodeId: string;
  nodeName: string;
  category: InfrastructureCategory;
  upstreamCount: number;
  downstreamCount: number;
  criticalityScore: number;
  centralityScore: number; // 0..100
  singlePointOfFailureRisk: 'low' | 'moderate' | 'high' | 'critical';
}
