import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpLeft,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Shield,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORY_META, NODE_BY_ID, NOVA_CITY_EDGES } from '@/core/dataset';
import { useSimulation } from '@/context/SimulationContext';
import { cn, STATUS_STYLE } from '@/lib/utils';
import { CategoryIcon } from './CategoryIcon';
import { Button } from './ui/button';
import { Badge } from './ui/primitives';

export function InfrastructureDetailsPanel({
  nodeId,
  onClose,
  onSelectNode,
}: {
  nodeId: string;
  onClose: () => void;
  onSelectNode?: (id: string) => void;
}) {
  const {
    currentSimulation,
    hasActiveSimulation,
    executeSimulation,
    markNodeRecovering,
    markNodeRestored,
    undoNodeRecovery,
    restoredNodeIds,
    recoveringNodeIds,
  } = useSimulation();

  const node = NODE_BY_ID[nodeId];
  if (!node) return null;

  const state = currentSimulation.nodeStates[node.id];
  const cat = CATEGORY_META[node.category];
  const statusMeta = STATUS_STYLE[state.status];

  const upstreamEdges = NOVA_CITY_EDGES.filter((e) => e.target === node.id);
  const downstreamEdges = NOVA_CITY_EDGES.filter((e) => e.source === node.id);
  const isRestored = restoredNodeIds.includes(node.id);
  const isRecovering = recoveringNodeIds.includes(node.id);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#2B4266] bg-[#111C2E] shadow-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#1F314D] bg-[#0F192B] p-4">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
              cat.bgClass,
              cat.borderClass,
              cat.textClass,
            )}
          >
            <CategoryIcon category={node.category} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold leading-snug text-white">{node.name}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge className={cn('text-[10px]', cat.bgClass, cat.borderClass, cat.textClass)}>
                {cat.label}
              </Badge>
              <Badge className={cn('text-[10px]', statusMeta.badgeClass)}>
                <span className={cn('h-1.5 w-1.5 rounded-full', statusMeta.dotClass)} />
                {statusMeta.label}
              </Badge>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-[#1B2B45] hover:text-white"
          aria-label="Close details panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
        <p className="leading-relaxed text-slate-300">{node.description}</p>

        {/* Key Numeric Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Criticality Score
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-white">
              {node.criticalityScore}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </p>
          </div>
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Simulated Impact
            </span>
            <p
              className="mt-1 font-mono text-lg font-bold"
              style={{ color: state.impactScore >= 65 ? '#EF4444' : state.impactScore >= 30 ? '#F59E0B' : '#22C55E' }}
            >
              {state.impactScore}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </p>
          </div>
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Cascade Level
            </span>
            <p className="mt-1 font-mono text-sm font-semibold text-[#00D4FF]">
              {state.cascadeLevel !== null ? `Level ${state.cascadeLevel}` : 'Unaffected'}
            </p>
          </div>
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Redundancy Buffer
            </span>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-200">
              {Math.round(node.metadata.redundancyLevel * 100)}%
            </p>
          </div>
        </div>

        {/* Status Explanation */}
        <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-3">
          <div className="flex items-center gap-1.5 font-semibold text-slate-200">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            <span>Simulation Assessment</span>
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-300">{state.explanation}</p>
        </div>

        {/* Facility Metadata */}
        <div className="space-y-2 rounded-lg border border-[#1F314D] bg-[#0D1526] p-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Shield className="h-3.5 w-3.5 text-[#00D4FF]" />
              Sector / Capacity
            </span>
            <span className="font-mono text-slate-200">{node.metadata.capacityLabel}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Users className="h-3.5 w-3.5 text-blue-400" />
              Est. Pop. Served
            </span>
            <span className="font-mono text-slate-200">
              ~{node.metadata.estimatedPopulationServed.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Est. Recovery Window
            </span>
            <span className="font-mono text-slate-200">
              ~{node.metadata.estimatedRecoveryHours}h (complexity {node.metadata.recoveryComplexity}/10)
            </span>
          </div>
          <p className="border-t border-[#1F314D] pt-2 text-[11px] text-slate-400">
            <strong className="text-slate-300">Backup:</strong> {node.metadata.backupDescription}
          </p>
        </div>

        {/* Upstream Dependencies */}
        <div>
          <h4 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            <ArrowUpLeft className="h-3.5 w-3.5 text-[#00D4FF]" />
            Upstream Dependencies ({upstreamEdges.length})
          </h4>
          {upstreamEdges.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#1F314D] p-2.5 text-[11px] text-slate-400">
              Root primary infrastructure source (no modeled upstream links).
            </p>
          ) : (
            <div className="space-y-1.5">
              {upstreamEdges.map((e) => {
                const src = NODE_BY_ID[e.source];
                const edgeState = currentSimulation.edgeStates[e.id];
                const srcState = currentSimulation.nodeStates[e.source];
                return (
                  <button
                    key={e.id}
                    onClick={() => onSelectNode?.(e.source)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg border bg-[#0D1526] p-2 text-left transition hover:bg-[#162338]',
                      edgeState?.activePropagation ? 'border-red-500/45' : 'border-[#1F314D]',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">{src?.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {e.label} · Strength {Math.round(e.dependencyStrength * 100)}%
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase',
                        STATUS_STYLE[srcState.status].badgeClass,
                      )}
                    >
                      {STATUS_STYLE[srcState.status].shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Downstream Dependents */}
        <div>
          <h4 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            <ArrowDownRight className="h-3.5 w-3.5 text-amber-400" />
            Downstream Services ({downstreamEdges.length})
          </h4>
          {downstreamEdges.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#1F314D] p-2.5 text-[11px] text-slate-400">
              End-service leaf node (no modeled downstream dependencies).
            </p>
          ) : (
            <div className="space-y-1.5">
              {downstreamEdges.map((e) => {
                const tgt = NODE_BY_ID[e.target];
                const edgeState = currentSimulation.edgeStates[e.id];
                const tgtState = currentSimulation.nodeStates[e.target];
                return (
                  <button
                    key={e.id}
                    onClick={() => onSelectNode?.(e.target)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg border bg-[#0D1526] p-2 text-left transition hover:bg-[#162338]',
                      edgeState?.activePropagation ? 'border-amber-500/45' : 'border-[#1F314D]',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">{tgt?.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {e.label} · Threshold {Math.round(e.propagationThreshold * 100)}%
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase',
                        STATUS_STYLE[tgtState.status].badgeClass,
                      )}
                    >
                      {STATUS_STYLE[tgtState.status].shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="space-y-2 border-t border-[#1F314D] bg-[#0F192B] p-3">
        <Button
          size="sm"
          variant="danger"
          className="w-full"
          onClick={() =>
            void executeSimulation({
              scenarioId: 'custom-node-outage',
              scenarioName: `Targeted Outage — ${node.shortName}`,
              initialNodeId: node.id,
              severity: 'high',
            })
          }
        >
          <Flame className="h-3.5 w-3.5" />
          Simulate Outage From This Node
        </Button>

        {hasActiveSimulation && state.status !== 'operational' && (
          <div className="grid grid-cols-2 gap-2">
            {!isRestored && !isRecovering && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => markNodeRecovering(node.id)}
              >
                <Wrench className="h-3.5 w-3.5 text-[#00D4FF]" />
                Start Recovery
              </Button>
            )}
            {!isRestored && (
              <Button
                size="sm"
                variant="primaryBlue"
                className={isRecovering ? 'col-span-2' : ''}
                onClick={() => markNodeRestored(node.id)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark Restored
              </Button>
            )}
            {(isRestored || isRecovering) && (
              <Button
                size="sm"
                variant="ghost"
                className="col-span-2"
                onClick={() => undoNodeRecovery(node.id)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Revert Recovery Status
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
