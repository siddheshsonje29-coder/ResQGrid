import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  Loader2,
  Network,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CATEGORY_META,
  DISASTER_SCENARIOS,
  NODE_BY_ID,
  NOVA_CITY_NODES,
  SEVERITY_META,
} from '@/core/dataset';
import type { SeverityLevel } from '@/core/types';
import { useSimulation } from '@/context/SimulationContext';
import { cn, STATUS_STYLE } from '@/lib/utils';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export function DisasterSimulationsPage() {
  const {
    executeSimulation,
    isSimulating,
    simulationProgress,
    currentSimulation,
    hasActiveSimulation,
    setActivePage,
    setSelectedNodeId,
  } = useSimulation();

  const [selectedScenarioId, setSelectedScenarioId] = useState(
    DISASTER_SCENARIOS[0].id,
  );
  const selectedScenario =
    DISASTER_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? DISASTER_SCENARIOS[0];

  const [initialNodeId, setInitialNodeId] = useState(
    selectedScenario.defaultInitialNodeId,
  );
  const [severity, setSeverity] = useState<SeverityLevel>(
    selectedScenario.defaultSeverity,
  );
  const [includeSecondary, setIncludeSecondary] = useState(true);

  const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    const sc = DISASTER_SCENARIOS.find((s) => s.id === id);
    if (sc) {
      setInitialNodeId(sc.defaultInitialNodeId);
      setSeverity(sc.defaultSeverity);
      setIncludeSecondary(true);
    }
  };

  const handleRun = () => {
    void executeSimulation({
      scenarioId: selectedScenario.id,
      scenarioName: selectedScenario.name,
      initialNodeId,
      additionalOutageNodeIds: includeSecondary
        ? selectedScenario.secondaryInitialNodeIds
        : undefined,
      severity,
    });
  };

  const initialNode = NODE_BY_ID[initialNodeId];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 lg:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge className="border-[#00D4FF]/35 bg-[#00D4FF]/10 font-mono text-[10px] uppercase tracking-wider text-[#00D4FF]">
            Deterministic Propagation Engine
          </Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Disaster Scenario Center
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Select a fictional disaster scenario, customize initial outage parameters, and simulate multi-level cascading impacts.
          </p>
        </div>

        {hasActiveSimulation && (
          <Button variant="outline" onClick={() => setActivePage('digital-twin')}>
            <Network className="h-4 w-4 text-[#00D4FF]" />
            View Result on Digital Twin
          </Button>
        )}
      </div>

      {/* Scenario Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {DISASTER_SCENARIOS.map((sc) => {
          const active = sc.id === selectedScenarioId;
          const defNode = NODE_BY_ID[sc.defaultInitialNodeId];
          return (
            <button
              key={sc.id}
              onClick={() => handleSelectScenario(sc.id)}
              className={cn(
                'flex h-full flex-col justify-between rounded-xl border p-4 text-left transition-all',
                active
                  ? 'border-[#00D4FF] bg-[#162338] shadow-glow-cyan'
                  : 'border-[#1F314D] bg-[#111C2E] hover:border-[#2B4266] hover:bg-[#142034]',
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/35 bg-amber-500/15 text-amber-400">
                      <Flame className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{sc.shortLabel}</p>
                      <p className="font-mono text-[10px] uppercase text-slate-400">
                        Default: {sc.defaultSeverity}
                      </p>
                    </div>
                  </div>
                  {sc.isDemoFeatured && (
                    <Badge className="border-[#00D4FF]/40 bg-[#00D4FF]/15 text-[10px] text-[#00D4FF]">
                      Hackathon Demo
                    </Badge>
                  )}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {sc.description}
                </p>
              </div>
              <div className="mt-3 border-t border-[#1F314D] pt-2.5 text-[11px] text-slate-400">
                <strong className="text-slate-200">Initial node:</strong>{' '}
                {defNode?.name ?? sc.defaultInitialNodeId}
                {sc.secondaryInitialNodeIds?.length
                  ? ` + ${sc.secondaryInitialNodeIds.map((id) => NODE_BY_ID[id]?.shortName).join(', ')}`
                  : ''}
              </div>
            </button>
          );
        })}
      </div>

      {/* Configurator + Assumptions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[#1F314D] pb-3">
            <SlidersHorizontal className="h-4 w-4 text-[#00D4FF]" />
            <h2 className="text-sm font-semibold text-white">
              Scenario Configuration — {selectedScenario.name}
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Initial Outage Node
              </label>
              <select
                value={initialNodeId}
                onChange={(e) => setInitialNodeId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#2B4266] bg-[#0D1526] px-3 text-sm text-slate-100 focus:border-[#00D4FF] focus:outline-none"
              >
                {NOVA_CITY_NODES.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({CATEGORY_META[n.category].label})
                  </option>
                ))}
              </select>
              {initialNode && (
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Criticality {initialNode.criticalityScore}/100 · Redundancy{' '}
                  {Math.round(initialNode.metadata.redundancyLevel * 100)}%
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Disaster Severity
              </label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {(['low', 'moderate', 'high', 'severe'] as SeverityLevel[]).map((lvl) => {
                  const active = severity === lvl;
                  const meta = SEVERITY_META[lvl];
                  const activeTextColor = lvl === 'high' ? '#0B1220' : '#FFFFFF';
                  return (
                    <button
                      key={lvl}
                      onClick={() => setSeverity(lvl)}
                      aria-pressed={active}
                      className={cn(
                        'h-10 rounded-lg border text-xs font-semibold capitalize transition',
                        active
                          ? 'shadow-sm'
                          : 'border-[#2B4266] bg-[#0D1526] text-slate-300 hover:border-[#3B5B8C]',
                      )}
                      style={
                        active
                          ? {
                              borderColor: meta.color,
                              backgroundColor: meta.color,
                              color: activeTextColor,
                            }
                          : undefined
                      }
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {SEVERITY_META[severity].description}
              </p>
            </div>
          </div>

          {selectedScenario.secondaryInitialNodeIds?.length ? (
            <label className="mt-4 flex cursor-pointer items-center gap-2 rounded-lg border border-[#1F314D] bg-[#0D1526] p-3 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={includeSecondary}
                onChange={(e) => setIncludeSecondary(e.target.checked)}
                className="rounded border-[#2B4266] bg-[#111C2E]"
              />
              Include compound outage at{' '}
              <strong className="text-white">
                {selectedScenario.secondaryInitialNodeIds
                  .map((id) => NODE_BY_ID[id]?.name ?? id)
                  .join(', ')}
              </strong>
            </label>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button size="lg" onClick={handleRun} disabled={isSimulating} className="sm:w-auto">
              {isSimulating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  SIMULATING CASCADE ({simulationProgress}%)
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  RUN DISASTER SIMULATION
                </>
              )}
            </Button>

            {hasActiveSimulation && !isSimulating && (
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Completed: {currentSimulation.metrics.totalImpactedNodes} impacted nodes
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {(isSimulating || simulationProgress > 0) && (
            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0D1526]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00D4FF] via-[#F59E0B] to-[#EF4444] transition-all duration-300"
                  style={{ width: `${simulationProgress}%` }}
                />
              </div>
            </div>
          )}
        </Card>

        {/* Expected Vulnerability & Assumptions */}
        <Card className="p-5 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Vulnerability & Simulation Assumptions
          </h2>
          <p className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-100">
            <strong>Expected Vulnerability:</strong>{' '}
            {selectedScenario.expectedVulnerability}
          </p>
          <ul className="mt-4 space-y-2 text-xs text-slate-300">
            {selectedScenario.assumptions.map((a, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5"
              >
                <span className="mt-0.5 font-mono text-[10px] text-[#00D4FF]">
                  0{idx + 1}
                </span>
                <span className="leading-relaxed">{a}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Live Cascade Timeline Output */}
      {hasActiveSimulation && (
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Propagation Sequence — {currentSimulation.config.scenarioName}
              </h2>
              <p className="text-xs text-slate-400">
                Deterministic BFS order from Level 0 initial outage through Level{' '}
                {currentSimulation.metrics.maxCascadeDepth}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setActivePage('impact')}>
                Open Impact Report
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => setActivePage('recovery')}>
                Recovery Queue
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {currentSimulation.cascadeTimeline.map((step) => {
              const cat = CATEGORY_META[step.category];
              const st = STATUS_STYLE[step.status];
              return (
                <button
                  key={`${step.nodeId}-${step.level}`}
                  onClick={() => {
                    setSelectedNodeId(step.nodeId);
                    setActivePage('digital-twin');
                  }}
                  className="flex items-start gap-3 rounded-lg border border-[#1F314D] bg-[#0D1526] p-3 text-left transition hover:border-[#2B4266] hover:bg-[#162338]"
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="rounded bg-[#1B2B45] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#00D4FF]">
                      L{step.level}
                    </span>
                    <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg border', cat.bgClass, cat.borderClass, cat.textClass)}>
                      <CategoryIcon category={step.category} className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-white">
                        {step.nodeName}
                      </p>
                      <span className={cn('shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-medium', st.badgeClass)}>
                        {st.shortLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">
                      {step.triggerSourceName
                        ? `Via ${step.triggerSourceName}: ${step.triggerReason}`
                        : step.triggerReason}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-300">
                      Simulated impact: {step.impactScore}/100
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
