import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  HeartPulse,
  Network,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DISASTER_SCENARIOS, NODE_BY_ID, SEVERITY_META } from '@/core/dataset';
import { useSimulation } from '@/context/SimulationContext';
import { cn, formatRelativeTime, STATUS_STYLE } from '@/lib/utils';
import { InfrastructureGraph } from '@/components/graph/InfrastructureGraph';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export function OverviewDashboard() {
  const {
    currentSimulation,
    hasActiveSimulation,
    history,
    setActivePage,
    setSelectedNodeId,
    loadDemoScenario,
    startWalkthrough,
    setHowToUseOpen,
    executeSimulation,
    isSimulating,
  } = useSimulation();

  const { metrics } = currentSimulation;

  const kpis = [
    {
      label: 'Total Infrastructure Nodes',
      value: metrics.totalNodes,
      sub: 'Nova City fictional dataset',
      icon: Network,
      accent: 'text-[#00D4FF]',
      ring: 'border-[#00D4FF]/30 bg-[#00D4FF]/10',
    },
    {
      label: 'Operational Nodes',
      value: metrics.operationalNodes + metrics.restoredNodes,
      sub: `${metrics.restoredNodes} restored`,
      icon: ShieldCheck,
      accent: 'text-emerald-400',
      ring: 'border-emerald-500/30 bg-emerald-500/10',
    },
    {
      label: 'Potentially Affected',
      value: metrics.potentiallyAffectedNodes,
      sub: `Max depth Level ${metrics.maxCascadeDepth}`,
      icon: AlertTriangle,
      accent: 'text-amber-400',
      ring: 'border-amber-500/30 bg-amber-500/10',
    },
    {
      label: 'Critical Infra at Risk',
      value: metrics.criticalRiskNodes + metrics.simulatedOutageNodes,
      sub: `${metrics.simulatedOutageNodes} initial outage`,
      icon: HeartPulse,
      accent: 'text-red-400',
      ring: 'border-red-500/35 bg-red-500/10',
    },
    {
      label: 'Active Simulations',
      value: isSimulating ? 1 : hasActiveSimulation ? 1 : 0,
      sub: `${history.length} saved run(s)`,
      icon: Activity,
      accent: 'text-blue-400',
      ring: 'border-blue-500/30 bg-blue-500/10',
    },
    {
      label: 'Resilience Score',
      value: `${metrics.resilienceScore}`,
      sub: `Baseline ${currentSimulation.baselineResilienceScore}/100`,
      icon: Zap,
      accent:
        metrics.resilienceScore >= 70
          ? 'text-emerald-400'
          : metrics.resilienceScore >= 48
            ? 'text-amber-400'
            : 'text-red-400',
      ring:
        metrics.resilienceScore >= 70
          ? 'border-emerald-500/30 bg-emerald-500/10'
          : metrics.resilienceScore >= 48
            ? 'border-amber-500/30 bg-amber-500/10'
            : 'border-red-500/35 bg-red-500/10',
    },
  ];

  const healthPieData = [
    { name: 'Operational', value: metrics.operationalNodes, color: '#22C55E' },
    { name: 'Potentially Affected', value: metrics.potentiallyAffectedNodes, color: '#F59E0B' },
    { name: 'Critical Risk', value: metrics.criticalRiskNodes, color: '#F97316' },
    { name: 'Simulated Outage', value: metrics.simulatedOutageNodes, color: '#EF4444' },
    { name: 'Recovering', value: metrics.recoveryInProgressNodes, color: '#00D4FF' },
    { name: 'Restored', value: metrics.restoredNodes, color: '#3B82F6' },
  ].filter((d) => d.value > 0);

  const sectorBarData = currentSimulation.categoryBreakdown.map((c) => ({
    name: c.label.split(' ')[0],
    Operational: c.operational + c.restored,
    Affected: c.affected + c.recovering,
    Critical: c.critical + c.outage,
  }));

  const criticalAlerts = Object.values(currentSimulation.nodeStates)
    .filter(
      (s) =>
        s.status === 'simulated_outage' ||
        s.status === 'critical_risk' ||
        s.status === 'potentially_affected',
    )
    .sort((a, b) => b.impactScore - a.impactScore)
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 lg:p-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1F314D] bg-[#111C2E]/95 p-5 shadow-panel lg:flex-row lg:items-center lg:p-6">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-[#00D4FF]/35 bg-[#00D4FF]/10 font-mono text-[10px] uppercase tracking-wider text-[#00D4FF]">
              Official Problem Statement · DIS04
            </Badge>
            <Badge className="border-[#1F314D] bg-[#0D1526] text-[10px] text-slate-300">
              Nova City · Fictional Infrastructure Dataset
            </Badge>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white lg:text-3xl">
            Disaster Resilience Intelligence
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Understand infrastructure dependencies. Simulate cascading failures. Prioritize resilience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="lg"
            onClick={() => void loadDemoScenario({ navigateTo: 'digital-twin' })}
            disabled={isSimulating}
          >
            <Play className="h-4 w-4" />
            LOAD DEMO SCENARIO
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={startWalkthrough}
            disabled={isSimulating}
          >
            <Compass className="h-4 w-4 text-[#00D4FF]" />
            Guided Walkthrough
          </Button>
          <Button
            size="lg"
            variant="ghost"
            onClick={() => setHowToUseOpen(true)}
          >
            <BookOpen className="h-4 w-4 text-[#00D4FF]" />
            How to Use
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="p-4 transition hover:border-[#2B4266]">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-medium leading-snug text-slate-400">
                  {kpi.label}
                </p>
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border',
                    kpi.ring,
                    kpi.accent,
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className={cn('mt-3 font-mono text-2xl font-bold tracking-tight', kpi.accent)}>
                {kpi.value}
                {kpi.label === 'Resilience Score' && (
                  <span className="text-xs font-normal text-slate-400">/100</span>
                )}
              </p>
              <p className="mt-1 truncate text-[11px] text-slate-400">{kpi.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Main Middle Row: Health Chart + Dependency Network Preview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* A. Infrastructure Health Overview */}
        <Card className="flex flex-col p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Infrastructure Health Overview
              </h2>
              <p className="text-xs text-slate-400">
                Live node distribution across {metrics.totalNodes} fictional assets
              </p>
            </div>
            <Badge className="font-mono text-[10px] text-slate-300">
              {hasActiveSimulation ? 'Active Run' : 'Baseline'}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={3}
                    stroke="#0B1220"
                    strokeWidth={2}
                  >
                    {healthPieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D1526',
                      border: '1px solid #2B4266',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#E2E8F0',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {healthPieData.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between rounded-lg border border-[#1F314D] bg-[#0D1526] px-3 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.name}
                  </span>
                  <span className="font-mono font-semibold text-white">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 h-[175px] w-full border-t border-[#1F314D] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectorBarData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F314D" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1526',
                    border: '1px solid #2B4266',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Operational" stackId="a" fill="#22C55E" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Affected" stackId="a" fill="#F59E0B" />
                <Bar dataKey="Critical" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* B. Dependency Network Preview */}
        <Card className="flex flex-col p-5 xl:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Dependency Network Preview
              </h2>
              <p className="text-xs text-slate-400">
                Interactive preview — click any node to inspect in Digital Twin
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setActivePage('digital-twin')}
            >
              Open Full Twin
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="h-[280px] w-full sm:h-[340px] lg:h-[365px]">
            <InfrastructureGraph
              simulation={currentSimulation}
              compact
              onSelectNode={(id) => {
                if (id) {
                  setSelectedNodeId(id);
                  setActivePage('digital-twin');
                }
              }}
            />
          </div>
        </Card>
      </div>

      {/* Bottom Row: Critical Alerts + Recent Activity + Scenario Launcher */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* D. Critical Infrastructure Alerts */}
        <Card className="flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Critical Infrastructure Alerts
            </h2>
            <span className="font-mono text-[10px] uppercase text-slate-400">
              Simulated
            </span>
          </div>
          {criticalAlerts.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#1F314D] bg-[#0D1526]/60 p-6 text-center">
              <ShieldCheck className="h-8 w-8 text-emerald-400/80" />
              <p className="mt-2 text-xs font-medium text-slate-200">
                All Nova City systems operating normally
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Load the Demo Scenario or launch a disaster simulation to detect cascade alerts.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {criticalAlerts.map((state) => {
                const node = NODE_BY_ID[state.nodeId];
                const meta = STATUS_STYLE[state.status];
                return (
                  <button
                    key={state.nodeId}
                    onClick={() => {
                      setSelectedNodeId(state.nodeId);
                      setActivePage('digital-twin');
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5 text-left transition hover:border-[#2B4266] hover:bg-[#162338]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-100">
                        {node?.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Level {state.cascadeLevel ?? 0} · {state.affectedDownstreamCount} downstream at risk
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-medium',
                          meta.badgeClass,
                        )}
                      >
                        {meta.shortLabel}
                      </span>
                      <span className="font-mono text-[10px] text-slate-300">
                        Impact {state.impactScore}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* C. Recent Simulation Activity */}
        <Card className="flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Recent Simulation Activity
            </h2>
            <button
              onClick={() => setActivePage('history')}
              className="text-xs font-medium text-[#00D4FF] hover:underline"
            >
              View all
            </button>
          </div>
          {history.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#1F314D] bg-[#0D1526]/60 p-6 text-center">
              <Sparkles className="h-8 w-8 text-[#00D4FF]/70" />
              <p className="mt-2 text-xs font-medium text-slate-200">
                No simulations recorded yet
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Executed runs automatically persist in Scenario History for comparison.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#1F314D] bg-[#0D1526] p-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-100">
                      {item.scenarioName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {item.initialNodeName} · {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end">
                    <span
                      className="font-mono text-[10px] font-semibold uppercase"
                      style={{ color: SEVERITY_META[item.severity].color }}
                    >
                      {item.severity}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {item.affectedCount} impacted
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* E. Quick Scenario Launcher */}
        <Card className="flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Scenario Launcher</h2>
            <button
              onClick={() => setActivePage('simulations')}
              className="text-xs font-medium text-[#00D4FF] hover:underline"
            >
              Customize
            </button>
          </div>
          <div className="space-y-2">
            {DISASTER_SCENARIOS.slice(0, 4).map((scenario) => (
              <button
                key={scenario.id}
                onClick={() =>
                  void executeSimulation(
                    {
                      scenarioId: scenario.id,
                      scenarioName: scenario.name,
                      initialNodeId: scenario.defaultInitialNodeId,
                      additionalOutageNodeIds: scenario.secondaryInitialNodeIds,
                      severity: scenario.defaultSeverity,
                    },
                    { navigateTo: 'digital-twin' },
                  )
                }
                disabled={isSimulating}
                className="group flex w-full items-center justify-between gap-3 rounded-lg border border-[#1F314D] bg-[#0D1526] p-3 text-left transition hover:border-[#00D4FF]/45 hover:bg-[#162338]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <p className="truncate text-xs font-semibold text-white">
                      {scenario.shortLabel}
                    </p>
                    {scenario.isDemoFeatured && (
                      <span className="rounded bg-[#00D4FF]/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#00D4FF]">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-[11px] text-slate-400">
                    Starts at {NODE_BY_ID[scenario.defaultInitialNodeId]?.shortName}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-[#00D4FF]" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
