import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Layers,
  Map as MapIcon,
  Network,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import { CATEGORY_META } from '@/core/dataset';
import type { InfrastructureCategory, InfrastructureStatus } from '@/core/types';
import { useSimulation } from '@/context/SimulationContext';
import { cn, STATUS_STYLE } from '@/lib/utils';
import { GeoInfrastructureMap } from '@/components/graph/GeoInfrastructureMap';
import { InfrastructureGraph } from '@/components/graph/InfrastructureGraph';
import { InfrastructureDetailsPanel } from '@/components/InfrastructureDetailsPanel';
import { Button } from '@/components/ui/button';

export function DigitalTwinPage() {
  const {
    currentSimulation,
    hasActiveSimulation,
    isSimulating,
    simulationProgress,
    visibleCascadeLevel,
    selectedNodeId,
    setSelectedNodeId,
    loadDemoScenario,
    resetSimulation,
  } = useSimulation();

  const [viewMode, setViewMode] = useState<'network' | 'geo'>('network');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<InfrastructureCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<InfrastructureStatus | 'all'>('all');
  const [highlightAffectedOnly, setHighlightAffectedOnly] = useState(false);
  const [highlightCriticalOnly, setHighlightCriticalOnly] = useState(false);
  const [showCriticalityLayer, setShowCriticalityLayer] = useState(true);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const legendItems: InfrastructureStatus[] = [
    'operational',
    'simulated_outage',
    'critical_risk',
    'potentially_affected',
    'recovery_in_progress',
    'restored',
  ];

  const statsSummary = useMemo(() => {
    const m = currentSimulation.metrics;
    return `${m.totalNodes} nodes · ${m.totalImpactedNodes} impacted · ${m.criticalRiskNodes + m.simulatedOutageNodes} high-priority`;
  }, [currentSimulation.metrics]);

  return (
    <div className="flex min-h-[calc(100vh-110px)] flex-col gap-3 p-3 sm:p-4 lg:h-[calc(100vh-100px)] lg:min-h-[640px] lg:p-5">
      {/* Control Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#1F314D] bg-[#111C2E] p-3 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-white sm:text-base">
                Infrastructure Digital Twin
              </h1>
              <p className="truncate text-[11px] text-slate-400">
                Nova City · {statsSummary} · Fictional dependency model
              </p>
            </div>
            {isSimulating && (
              <div className="flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-medium text-amber-300">
                <span className="h-2 w-2 animate-ping rounded-full bg-amber-400" />
                Propagating Wave L{Math.min(visibleCascadeLevel, currentSimulation.metrics.maxCascadeDepth)} ({simulationProgress}%)
              </div>
            )}
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="flex flex-1 rounded-lg border border-[#2B4266] bg-[#0D1526] p-0.5 sm:flex-none">
              <button
                onClick={() => setViewMode('network')}
                aria-pressed={viewMode === 'network'}
                className={cn(
                  'inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition sm:flex-none sm:py-1',
                  viewMode === 'network'
                    ? 'bg-[#00D4FF] text-[#07111F] shadow-sm'
                    : 'text-slate-300 hover:bg-[#1B2B45] hover:text-white',
                )}
              >
                <Network className="h-3.5 w-3.5" />
                Dependency Graph
              </button>
              <button
                onClick={() => setViewMode('geo')}
                aria-pressed={viewMode === 'geo'}
                className={cn(
                  'inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition sm:flex-none sm:py-1',
                  viewMode === 'geo'
                    ? 'bg-[#00D4FF] text-[#07111F] shadow-sm'
                    : 'text-slate-300 hover:bg-[#1B2B45] hover:text-white',
                )}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Geo Map
              </button>
            </div>

            {!hasActiveSimulation ? (
              <Button size="sm" onClick={() => void loadDemoScenario({ navigateTo: 'digital-twin' })}>
                <Play className="h-3.5 w-3.5" />
                Run Demo Cascade
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={resetSimulation}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Status
              </Button>
            )}
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#1F314D] pt-2.5">
          <div className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search infrastructure node…"
              className="h-8 w-full rounded-lg border border-[#1F314D] bg-[#0D1526] pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as InfrastructureCategory | 'all')}
            className="h-8 rounded-lg border border-[#1F314D] bg-[#0D1526] px-2.5 text-xs text-slate-200 focus:border-[#00D4FF] focus:outline-none"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as InfrastructureStatus | 'all')}
            className="h-8 rounded-lg border border-[#1F314D] bg-[#0D1526] px-2.5 text-xs text-slate-200 focus:border-[#00D4FF] focus:outline-none"
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {legendItems.map((st) => (
              <option key={st} value={st}>
                {STATUS_STYLE[st].label}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setHighlightAffectedOnly((v) => !v);
              if (!highlightAffectedOnly) setHighlightCriticalOnly(false);
            }}
            aria-pressed={highlightAffectedOnly}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition',
              highlightAffectedOnly
                ? 'border-amber-500 bg-amber-500 text-[#0B1220] shadow-sm'
                : 'border-[#2B4266] bg-[#0D1526] text-slate-300 hover:border-amber-500/60',
            )}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Affected Only
          </button>

          <button
            onClick={() => {
              setHighlightCriticalOnly((v) => !v);
              if (!highlightCriticalOnly) setHighlightAffectedOnly(false);
            }}
            aria-pressed={highlightCriticalOnly}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition',
              highlightCriticalOnly
                ? 'border-red-500 bg-red-500 text-white shadow-sm'
                : 'border-[#2B4266] bg-[#0D1526] text-slate-300 hover:border-red-500/60',
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Critical Only
          </button>

          <button
            onClick={() => setShowCriticalityLayer((v) => !v)}
            aria-pressed={showCriticalityLayer}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition',
              showCriticalityLayer
                ? 'border-[#00D4FF] bg-[#00D4FF] text-[#07111F] shadow-sm'
                : 'border-[#2B4266] bg-[#0D1526] text-slate-300 hover:border-[#00D4FF]/60',
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Criticality Layer
          </button>

          <button
            onClick={() => setShowEdgeLabels((v) => !v)}
            aria-pressed={showEdgeLabels}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition',
              showEdgeLabels
                ? 'border-[#3B82F6] bg-[#3B82F6] text-white shadow-sm'
                : 'border-[#2B4266] bg-[#0D1526] text-slate-300 hover:border-blue-500/60',
            )}
          >
            <Tag className="h-3.5 w-3.5" />
            Edge Labels
          </button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setStatusFilter('all');
              setHighlightAffectedOnly(false);
              setHighlightCriticalOnly(false);
              setSelectedNodeId(null);
              setResetSignal((s) => s + 1);
            }}
          >
            Reset Layout
          </Button>
        </div>
      </div>

      {/* Main Canvas + Side Details Panel */}
      <div className="relative flex min-h-[460px] flex-1 gap-3 lg:min-h-0">
        <div className="min-h-[460px] min-w-0 flex-1 lg:min-h-0">
          {viewMode === 'network' ? (
            <InfrastructureGraph
              simulation={currentSimulation}
              visibleCascadeLevel={visibleCascadeLevel}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              searchQuery={searchQuery}
              categoryFilter={categoryFilter}
              statusFilter={statusFilter}
              highlightAffectedOnly={highlightAffectedOnly}
              highlightCriticalOnly={highlightCriticalOnly}
              showCriticalityLayer={showCriticalityLayer}
              showEdgeLabels={showEdgeLabels}
              resetSignal={resetSignal}
            />
          ) : (
            <GeoInfrastructureMap
              simulation={currentSimulation}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
            />
          )}
        </div>

        {selectedNodeId && (
          <div className="hidden w-[340px] shrink-0 lg:block">
            <InfrastructureDetailsPanel
              nodeId={selectedNodeId}
              onClose={() => setSelectedNodeId(null)}
              onSelectNode={setSelectedNodeId}
            />
          </div>
        )}

        {/* Mobile/Tablet overlay drawer for selected node */}
        {selectedNodeId && (
          <div className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-[1px] lg:hidden">
            <div className="h-full w-full max-w-[360px] p-2 sm:p-3">
              <InfrastructureDetailsPanel
                nodeId={selectedNodeId}
                onClose={() => setSelectedNodeId(null)}
                onSelectNode={setSelectedNodeId}
              />
            </div>
          </div>
        )}
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1F314D] bg-[#0D1526] px-4 py-2 text-[11px] text-slate-300">
        <div className="flex flex-wrap items-center gap-3">
          {legendItems.map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5">
              <span className={cn('h-2 w-2 rounded-full', STATUS_STYLE[st].dotClass)} />
              {STATUS_STYLE[st].label}
            </span>
          ))}
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          Dashed blue = buffered by redundancy · Animated red/amber = active cascade propagation
        </span>
      </div>
    </div>
  );
}
