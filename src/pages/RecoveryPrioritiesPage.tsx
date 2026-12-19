import {
  CheckCircle2,
  ListChecks,
  Play,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORY_META, NODE_BY_ID } from '@/core/dataset';
import { useSimulation } from '@/context/SimulationContext';
import { cn, STATUS_STYLE } from '@/lib/utils';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export function RecoveryPrioritiesPage() {
  const {
    currentSimulation,
    hasActiveSimulation,
    restoredNodeIds,
    recoveringNodeIds,
    markNodeRecovering,
    markNodeRestored,
    undoNodeRecovery,
    restoreNextPriority,
    restoreAllImpacted,
    loadDemoScenario,
    setSelectedNodeId,
    setActivePage,
  } = useSimulation();

  const priorities = currentSimulation.recoveryPriorities;

  const chartData = priorities.slice(0, 10).map((p) => ({
    name: NODE_BY_ID[p.nodeId]?.shortName ?? p.nodeName,
    score: p.priorityScore,
    color:
      p.priorityScore >= 78
        ? '#EF4444'
        : p.priorityScore >= 60
          ? '#F59E0B'
          : '#00D4FF',
  }));

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 lg:p-6">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <Badge className="border-amber-500/35 bg-amber-500/10 font-mono text-[10px] uppercase tracking-wider text-amber-300">
            Simulation-Based Prioritization Only
          </Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Recovery Prioritization Engine
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Ranks affected assets by criticality, downstream blast radius, cascade depth, dependency strength, and redundancy. Toggle recovery states to recalculate network resilience live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-[#1F314D] bg-[#111C2E] px-3 py-1.5 text-xs">
            Resilience:{' '}
            <strong className="font-mono text-[#00D4FF]">
              {currentSimulation.metrics.resilienceScore}/100
            </strong>{' '}
            <span className="text-slate-400">
              ({restoredNodeIds.length} restored · {recoveringNodeIds.length} active)
            </span>
          </div>
          {!hasActiveSimulation ? (
            <Button onClick={() => void loadDemoScenario({ navigateTo: 'recovery' })}>
              <Play className="h-4 w-4" />
              LOAD DEMO SCENARIO
            </Button>
          ) : priorities.length > 0 ? (
            <>
              <Button size="sm" onClick={restoreNextPriority}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Restore #1 Priority
              </Button>
              <Button size="sm" variant="outline" onClick={restoreAllImpacted}>
                Restore All
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-2.5 text-xs text-amber-200">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
        Recovery rankings are fictional, simulation-based prioritization aids — not real operational dispatch instructions.
      </div>

      {priorities.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <ListChecks className="h-10 w-10 text-emerald-400/80" />
          <h2 className="mt-3 text-base font-semibold text-white">
            {hasActiveSimulation
              ? 'All affected infrastructure nodes have been restored!'
              : 'No recovery queue active'}
          </h2>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            {hasActiveSimulation
              ? `Simulated resilience stabilized at ${currentSimulation.metrics.resilienceScore}/100.`
              : 'Run a disaster simulation to calculate prioritized restoration order.'}
          </p>
          {!hasActiveSimulation && (
            <Button
              className="mt-4"
              onClick={() => void loadDemoScenario({ navigateTo: 'recovery' })}
            >
              <Play className="h-4 w-4" />
              LOAD DEMO SCENARIO
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Recovery Priority Chart */}
          <Card className="p-5 xl:col-span-5">
            <h2 className="text-sm font-semibold text-white">
              Priority Score Distribution (Top 10)
            </h2>
            <p className="text-xs text-slate-400">
              Composite score (0–100) from criticality, downstream impact & depth
            </p>
            <div className="mt-4 h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F314D" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={122}
                    tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D1526',
                      border: '1px solid #2B4266',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" name="Priority Score" radius={[0, 6, 6, 0]}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Ranked Queue Table */}
          <Card className="overflow-hidden p-5 xl:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Recommended Simulated Recovery Sequence ({priorities.length})
              </h2>
              <span className="font-mono text-[10px] uppercase text-slate-400">
                Sorted Highest First
              </span>
            </div>

            <div className="space-y-2.5">
              {priorities.map((item) => {
                const cat = CATEGORY_META[item.category];
                const statusMeta = STATUS_STYLE[item.status];
                const isRecovering = recoveringNodeIds.includes(item.nodeId);

                return (
                  <div
                    key={item.nodeId}
                    className={cn(
                      'rounded-xl border bg-[#0D1526] p-3.5 transition',
                      isRecovering ? 'border-[#00D4FF]/55' : 'border-[#1F314D] hover:border-[#2B4266]',
                    )}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2B4266] bg-[#162338] font-mono text-xs font-bold text-[#00D4FF]">
                          #{item.rank}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedNodeId(item.nodeId);
                                setActivePage('digital-twin');
                              }}
                              className="text-sm font-semibold text-white hover:text-[#00D4FF]"
                            >
                              {item.nodeName}
                            </button>
                            <Badge className={cn('text-[10px]', cat.bgClass, cat.borderClass, cat.textClass)}>
                              <CategoryIcon category={item.category} className="h-3 w-3" />
                              {cat.label}
                            </Badge>
                            <Badge className={cn('text-[10px]', statusMeta.badgeClass)}>
                              {statusMeta.shortLabel}
                            </Badge>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                            {item.reason}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10px] text-slate-400">
                            <span>Priority: <strong className="text-white">{item.priorityScore}</strong></span>
                            <span>Crit: <strong className="text-white">{item.criticalityScore}</strong></span>
                            <span>Downstream: <strong className="text-amber-400">{item.potentiallyAffectedDownstream}</strong></span>
                            <span>Level: <strong className="text-[#00D4FF]">L{item.cascadeLevel}</strong></span>
                            <span>Est: <strong className="text-slate-200">~{item.estimatedRecoveryHours}h</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {!isRecovering && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markNodeRecovering(item.nodeId)}
                          >
                            <Wrench className="h-3.5 w-3.5 text-[#00D4FF]" />
                            In Progress
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="primaryBlue"
                          onClick={() => markNodeRestored(item.nodeId)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Restore
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Restored Nodes Strip */}
      {restoredNodeIds.length > 0 && (
        <Card className="p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Restored in Current Simulation ({restoredNodeIds.length})
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {restoredNodeIds.map((id) => (
              <div
                key={id}
                className="flex items-center gap-2 rounded-lg border border-blue-500/35 bg-blue-500/10 px-3 py-1.5 text-xs text-blue-200"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />
                <span>{NODE_BY_ID[id]?.name ?? id}</span>
                <button
                  onClick={() => undoNodeRecovery(id)}
                  className="ml-1 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  title="Undo restoration"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
