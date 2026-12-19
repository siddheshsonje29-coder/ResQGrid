import { useState } from 'react';
import {
  Clock,
  Eye,
  GitCompareArrows,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SEVERITY_META } from '@/core/dataset';
import { useSimulation } from '@/context/SimulationContext';
import { cn, formatTimestamp } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export function ScenarioHistoryPage() {
  const {
    history,
    loadHistoryRecord,
    deleteHistoryRecord,
    clearHistory,
    resetSimulation,
    loadDemoScenario,
  } = useSimulation();

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const compared = compareIds
    .map((id) => history.find((h) => h.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const comparisonData =
    compared.length === 2
      ? [
          {
            metric: 'Impacted Nodes',
            A: compared[0].affectedCount,
            B: compared[1].affectedCount,
          },
          {
            metric: 'Critical Risk',
            A: compared[0].criticalCount,
            B: compared[1].criticalCount,
          },
          {
            metric: 'Resilience Score',
            A: compared[0].resilienceScore,
            B: compared[1].resilienceScore,
          },
          {
            metric: 'Cascade Depth',
            A: compared[0].maxCascadeDepth,
            B: compared[1].maxCascadeDepth,
          },
        ]
      : [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 lg:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Scenario History
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Persisted in browser localStorage. Reopen past reports or select two scenarios to compare outcomes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={resetSimulation}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Current Run
          </Button>
          {history.length > 0 && !confirmClear && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-400" />
              Clear Demo History
            </Button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-1.5 rounded-lg border border-red-500/45 bg-red-500/10 px-2 py-1">
              <span className="text-xs text-red-200">Delete all?</span>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  clearHistory();
                  setCompareIds([]);
                  setConfirmClear(false);
                }}
              >
                Confirm
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Scenario Comparison Panel */}
      {compared.length === 2 && (
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="h-4 w-4 text-[#00D4FF]" />
              <h2 className="text-sm font-semibold text-white">
                Scenario Comparison
              </h2>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setCompareIds([])}>
              Clear Selection
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="h-[240px] lg:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F314D" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fill: '#CBD5E1', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D1526',
                      border: '1px solid #2B4266',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="A" name={`A: ${compared[0].scenarioName.slice(0, 22)}`} fill="#00D4FF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="B" name={`B: ${compared[1].scenarioName.slice(0, 22)}`} fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 lg:col-span-5">
              {compared.map((c, idx) => (
                <div
                  key={c.id}
                  className={cn(
                    'rounded-lg border bg-[#0D1526] p-3 text-xs',
                    idx === 0 ? 'border-[#00D4FF]/45' : 'border-amber-500/45',
                  )}
                >
                  <p className="font-semibold text-white">
                    {idx === 0 ? 'A' : 'B'}. {c.scenarioName}
                  </p>
                  <p className="mt-1 text-slate-400">
                    {c.initialNodeName} · {c.severity.toUpperCase()}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
                    <span>Impacted: <strong className="text-white">{c.affectedCount}</strong></span>
                    <span>Critical: <strong className="text-red-400">{c.criticalCount}</strong></span>
                    <span>Resil: <strong className="text-[#00D4FF]">{c.resilienceScore}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* History List */}
      {history.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <Clock className="h-10 w-10 text-slate-500" />
          <h2 className="mt-3 text-base font-semibold text-white">
            No simulation records yet
          </h2>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Run a disaster simulation to save snapshots automatically for inspection and side-by-side comparison.
          </p>
          <Button
            className="mt-4"
            onClick={() => void loadDemoScenario({ navigateTo: 'history' })}
          >
            <Play className="h-4 w-4" />
            LOAD DEMO SCENARIO
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-[#1F314D] bg-[#0D1526] font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Compare</th>
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3">Initial Node</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Impacted</th>
                  <th className="px-4 py-3">Critical</th>
                  <th className="px-4 py-3">Resilience</th>
                  <th className="px-4 py-3">Recovery</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F314D]">
                {history.map((item) => {
                  const isSelected = compareIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={cn(
                        'transition hover:bg-[#162338]/70',
                        isSelected && 'bg-[#00D4FF]/6',
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleCompare(item.id)}
                          className="rounded border-[#2B4266] bg-[#0D1526]"
                          aria-label={`Select ${item.scenarioName} to compare`}
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold text-white">
                        {item.scenarioName}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{item.initialNodeName}</td>
                      <td className="px-4 py-3">
                        <span
                          className="font-mono text-[10px] font-semibold uppercase"
                          style={{ color: SEVERITY_META[item.severity].color }}
                        >
                          {item.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-amber-400">
                        {item.affectedCount}
                      </td>
                      <td className="px-4 py-3 font-mono text-red-400">
                        {item.criticalCount}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#00D4FF]">
                        {item.resilienceScore}/100
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={cn(
                            'text-[10px] capitalize',
                            item.recoveryStatus === 'stabilized'
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : item.recoveryStatus === 'in_progress'
                                ? 'border-cyan-400/40 bg-cyan-500/15 text-[#00D4FF]'
                                : 'border-slate-600 bg-slate-800 text-slate-300',
                          )}
                        >
                          {item.recoveryStatus.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                        {formatTimestamp(item.timestamp)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => loadHistoryRecord(item, 'impact')}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Open
                          </Button>
                          <button
                            onClick={() => deleteHistoryRecord(item.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                            aria-label="Delete record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
