import { useState } from 'react';
import {
  ArrowUpRight,
  BrainCircuit,
  Cpu,
  Download,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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

export function ImpactIntelligencePage() {
  const {
    currentSimulation,
    currentReport,
    hasActiveSimulation,
    isGeneratingReport,
    baselineVulnerability,
    refreshReport,
    loadDemoScenario,
    setSelectedNodeId,
    setActivePage,
  } = useSimulation();

  const [nodeQuery, setNodeQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  const handleExportReport = () => {
    if (!currentReport) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer: currentReport.disclaimer,
      simulation: currentSimulation.config,
      metrics: currentSimulation.metrics,
      report: currentReport,
      nodeReasons: currentSimulation.cascadeTimeline,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resqgrid-report-${currentSimulation.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const impactedNodeRows = currentSimulation.cascadeTimeline.filter((row) => {
    if (levelFilter !== 'all' && String(row.level) !== levelFilter) return false;
    if (nodeQuery.trim()) {
      const q = nodeQuery.trim().toLowerCase();
      return (
        row.nodeName.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.triggerReason.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const { metrics } = currentSimulation;

  const categoryImpactChart = currentSimulation.categoryBreakdown.map((c) => ({
    name: c.label.split(' ')[0],
    avgImpact: c.avgImpact,
    color: CATEGORY_META[c.category].color,
    impacted: c.outage + c.critical + c.affected + c.recovering,
  }));

  const levelChart = currentSimulation.levelBreakdown.map((l) => ({
    name: `Level ${l.level}`,
    Total: l.count,
    Critical: l.criticalCount,
    AvgImpact: l.avgImpact,
  }));

  const vulnChart = baselineVulnerability.slice(0, 8).map((v) => ({
    name: v.nodeName.replace('North Grid ', '').replace('Central ', '').slice(0, 18),
    Centrality: v.centralityScore,
    Criticality: v.criticalityScore,
  }));

  const reportSections = currentReport
    ? [
        currentReport.sections.disasterOverview,
        currentReport.sections.infrastructureImpact,
        currentReport.sections.cascadingFailureAnalysis,
        currentReport.sections.criticalInfrastructure,
        currentReport.sections.resilienceAssessment,
        currentReport.sections.recoveryPriorities,
        currentReport.sections.uncertaintyAnalysis,
      ]
    : [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-[#00D4FF]/35 bg-[#00D4FF]/10 font-mono text-[10px] uppercase tracking-wider text-[#00D4FF]">
              Impact Analytics & Structured Report
            </Badge>
            {currentReport && (
              <Badge
                className={cn(
                  'text-[10px]',
                  currentReport.engineType === 'deterministic_local'
                    ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                    : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
                )}
              >
                {currentReport.engineType === 'deterministic_local' ? (
                  <Cpu className="h-3 w-3" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                {currentReport.engineLabel}
              </Badge>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Impact Intelligence
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Quantitative cascade analytics and grounded AI/rule-based explanations derived strictly from active simulation outputs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!hasActiveSimulation ? (
            <Button onClick={() => void loadDemoScenario({ navigateTo: 'impact' })}>
              <Play className="h-4 w-4" />
              LOAD DEMO SCENARIO
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={handleExportReport}
                disabled={!currentReport}
              >
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
              <Button
                variant="outline"
                onClick={() => void refreshReport()}
                disabled={isGeneratingReport}
              >
                <RefreshCw className={cn('h-4 w-4', isGeneratingReport && 'animate-spin')} />
                Regenerate Analysis
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Analytics KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Total Affected Infra
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-400">
            {metrics.totalImpactedNodes}
            <span className="text-xs font-normal text-slate-400">/{metrics.totalNodes}</span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Critical Exposure
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-red-400">
            {metrics.criticalRiskNodes + metrics.simulatedOutageNodes}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Network Resilience
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#00D4FF]">
            {metrics.resilienceScore}
            <span className="text-xs font-normal text-slate-400">/100</span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Vulnerability Index
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-orange-400">
            {metrics.dependencyVulnerabilityIndex}
            <span className="text-xs font-normal text-slate-400">/100</span>
          </p>
        </Card>
      </div>

      {/* Recharts Analytics Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-white">
            Impact by Infrastructure Category
          </h2>
          <p className="text-xs text-slate-400">Average simulated impact score (0–100)</p>
          <div className="mt-4 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryImpactChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F314D" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1526',
                    border: '1px solid #2B4266',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="avgImpact" name="Avg Impact" radius={[6, 6, 0, 0]}>
                  {categoryImpactChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-white">
            Cascading Impact by Dependency Level
          </h2>
          <p className="text-xs text-slate-400">
            Nodes reached per propagation tier (L0 initial → L3+ deep cascade)
          </p>
          <div className="mt-4 h-[250px]">
            {levelChart.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[#1F314D] text-xs text-slate-400">
                No active cascade waves yet. Run a simulation to populate level metrics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={levelChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F314D" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D1526',
                      border: '1px solid #2B4266',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Total" name="Total Nodes" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Critical" name="Outage / Critical" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-white">
            Dependency Vulnerability Ranking (Structural Baseline)
          </h2>
          <p className="text-xs text-slate-400">
            Top single-point-of-failure candidates across Nova City based on graph reach, criticality, and low redundancy
          </p>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vulnChart} layout="vertical" margin={{ top: 4, right: 20, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F314D" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 10 }} />
                <YAxis dataKey="name" type="category" width={145} tick={{ fill: '#CBD5E1', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1526',
                    border: '1px solid #2B4266',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Centrality" name="Vulnerability Score" fill="#F59E0B" radius={[0, 4, 4, 0]} />
                <Bar dataKey="Criticality" name="Criticality Score" fill="#00D4FF" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Structured AI / Deterministic Report */}
      <Card className="p-5 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F314D] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/15 text-[#00D4FF]">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">
                Structured Impact Intelligence Report
              </h2>
              <p className="text-xs text-slate-400">
                {currentReport
                  ? `Generated by: ${currentReport.engineLabel}`
                  : 'Execute a disaster simulation to generate a grounded impact report.'}
              </p>
            </div>
          </div>
        </div>

        {!currentReport ? (
          <div className="my-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1F314D] bg-[#0D1526]/60 p-10 text-center">
            <BrainCircuit className="h-10 w-10 text-[#00D4FF]/70" />
            <p className="mt-3 text-sm font-semibold text-white">
              No impact report available yet
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Run any disaster scenario (or load the Demo Scenario) to generate sections A–G covering overview, cascades, resilience, recovery, and uncertainty.
            </p>
            <Button
              className="mt-4"
              onClick={() => void loadDemoScenario({ navigateTo: 'impact' })}
            >
              <Play className="h-4 w-4" />
              LOAD DEMO SCENARIO
            </Button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="rounded-xl border border-[#00D4FF]/30 bg-[#00D4FF]/8 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                Executive Summary
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                {currentReport.executiveSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {reportSections.map((sec) => (
                <div
                  key={sec.title}
                  className="rounded-xl border border-[#1F314D] bg-[#0D1526] p-4"
                >
                  <h3 className="text-sm font-semibold text-white">{sec.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{sec.body}</p>
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-[#1F314D] pt-2.5 text-[11px] text-slate-300">
                      {sec.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D4FF]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/8 px-3 py-2 text-[11px] text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
              Potential simulated impact — not confirmed real-world outcomes. Report strictly reflects active simulation dataset values.
            </div>
          </div>
        )}
      </Card>

      {/* Node-by-Node Impact Reasoning Breakdown */}
      {hasActiveSimulation && (
        <Card className="p-5 lg:p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-[#1F314D] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-white">
                Node-by-Node Impact Explanations ({impactedNodeRows.length})
              </h2>
              <p className="text-xs text-slate-400">
                Inspect why each infrastructure asset was affected, its cascade tier, upstream trigger, and simulated impact score
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={nodeQuery}
                  onChange={(e) => setNodeQuery(e.target.value)}
                  placeholder="Filter nodes or reasons…"
                  className="h-8 w-48 rounded-lg border border-[#2B4266] bg-[#0D1526] pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#00D4FF] focus:outline-none"
                />
              </div>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="h-8 rounded-lg border border-[#2B4266] bg-[#0D1526] px-2.5 text-xs text-slate-200 focus:border-[#00D4FF] focus:outline-none"
                aria-label="Filter by cascade level"
              >
                <option value="all">All Levels</option>
                <option value="0">Level 0 (Initial)</option>
                <option value="1">Level 1 (Direct)</option>
                <option value="2">Level 2 (Secondary)</option>
                <option value="3">Level 3+ (Tertiary)</option>
              </select>
            </div>
          </div>

          {impactedNodeRows.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No impacted nodes match the current filter.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {impactedNodeRows.map((row) => {
                const cat = CATEGORY_META[row.category];
                const st = STATUS_STYLE[row.status];
                const nodeMeta = NODE_BY_ID[row.nodeId];
                const nodeState = currentSimulation.nodeStates[row.nodeId];
                return (
                  <button
                    key={`${row.nodeId}-${row.level}`}
                    onClick={() => {
                      setSelectedNodeId(row.nodeId);
                      setActivePage('digital-twin');
                    }}
                    className="group flex flex-col gap-2 rounded-xl border border-[#1F314D] bg-[#0D1526] p-3.5 text-left transition hover:border-[#00D4FF]/55 hover:bg-[#162338]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                            cat.bgClass,
                            cat.borderClass,
                            cat.textClass,
                          )}
                        >
                          <CategoryIcon category={row.category} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-xs font-bold text-white group-hover:text-[#00D4FF]">
                              {row.nodeName}
                            </p>
                            <span className="rounded bg-[#1B2B45] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#00D4FF]">
                              L{row.level}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {cat.label} · Impact {row.impactScore}/100 · Crit {nodeMeta?.criticalityScore ?? 0}
                          </p>
                        </div>
                      </div>
                      <Badge className={cn('shrink-0 text-[10px]', st.badgeClass)}>
                        {st.shortLabel}
                      </Badge>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-300">
                      {nodeState?.explanation ?? row.triggerReason}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F314D] pt-2 text-[10px] text-slate-400">
                      <span className="truncate">
                        <strong className="text-slate-300">Trigger:</strong>{' '}
                        {row.triggerSourceName
                          ? `${row.triggerSourceName} — ${row.triggerReason}`
                          : row.triggerReason}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#00D4FF]">
                        Inspect <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
