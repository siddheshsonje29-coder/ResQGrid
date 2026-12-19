import { useEffect } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Flame,
  ListChecks,
  Network,
  Play,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useSimulation, type PageId } from '@/context/SimulationContext';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Badge } from './ui/primitives';

const GUIDE_STEPS: Array<{
  num: string;
  title: string;
  desc: string;
  actionLabel: string;
  page: PageId;
  icon: React.ElementType;
}> = [
  {
    num: '01',
    title: 'Inspect Baseline on Overview Dashboard',
    desc: 'Review Nova City’s 22 fictional infrastructure nodes (electricity, water, healthcare, transport, communications, fuel, emergency, and municipal ops) operating at baseline resilience.',
    actionLabel: 'Go to Dashboard',
    page: 'overview',
    icon: Compass,
  },
  {
    num: '02',
    title: 'Load Demo Mode or Customize a Scenario',
    desc: 'Click "LOAD DEMO SCENARIO" for the preconfigured Power Substation Failure, or open Disaster Simulations to choose Urban Flooding, Severe Storm, Comms Disruption, Water Failure, or Multi-Infrastructure outages.',
    actionLabel: 'Open Simulations',
    page: 'simulations',
    icon: Flame,
  },
  {
    num: '03',
    title: 'Watch Cascading Propagation on the Digital Twin',
    desc: 'Observe wave-by-wave failure propagation (L0 → L1 → L2 → L3). Zoom, pan, search, filter by category/status, toggle Dependency Graph vs. Geo Map, and click any node to inspect upstream and downstream links.',
    actionLabel: 'Open Digital Twin',
    page: 'digital-twin',
    icon: Network,
  },
  {
    num: '04',
    title: 'Analyze Impact & Why Each Node Is Affected',
    desc: 'Open Impact Intelligence to inspect category/level charts, structural vulnerability rankings, the grounded 7-section AI/local report, and the Node-by-Node Impact Reasoning table.',
    actionLabel: 'Open Impact Analysis',
    page: 'impact',
    icon: BarChart3,
  },
  {
    num: '05',
    title: 'Prioritize Recovery & Simulate Restoration',
    desc: 'Use Recovery Priorities to see ranked assets based on criticality, blast radius, and redundancy. Click "Restore Next Priority" or individual "Restore" buttons to recalculate network resilience live.',
    actionLabel: 'Open Recovery Queue',
    page: 'recovery',
    icon: ListChecks,
  },
  {
    num: '06',
    title: 'Compare Runs in Scenario History',
    desc: 'Every executed simulation saves automatically to browser storage. Run a second scenario, select both checkboxes in Scenario History, and compare affected counts, critical risks, and resilience side by side.',
    actionLabel: 'Open History',
    page: 'history',
    icon: Clock,
  },
];

export function HowToUseModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    hasActiveSimulation,
    selectedNodeId,
    currentReport,
    restoredNodeIds,
    history,
    setActivePage,
    loadDemoScenario,
    startWalkthrough,
  } = useSimulation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const progressChecks = [
    { label: 'Run a simulation or Load Demo Scenario', done: hasActiveSimulation },
    { label: 'Inspect a node on the Digital Twin', done: Boolean(selectedNodeId) },
    { label: 'Generate Impact Intelligence report', done: Boolean(currentReport) },
    { label: 'Restore at least 1 asset in Recovery Priorities', done: restoredNodeIds.length > 0 },
    { label: 'Run 2+ scenarios to compare in History', done: history.length >= 2 },
  ];
  const completedCount = progressChecks.filter((p) => p.done).length;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-use-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#2B4266] bg-[#111C2E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#1F314D] bg-[#0D1526] px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/15 text-[#00D4FF]">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="how-to-use-title" className="text-lg font-bold text-white">
                  How to Use ResQGrid
                </h2>
                <Badge className="border-[#00D4FF]/40 bg-[#00D4FF]/15 font-mono text-[10px] text-[#00D4FF]">
                  DIS04 · 2-Min Quick Start
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Step-by-step guide for first-time users and hackathon judges
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#1B2B45] hover:text-white"
            aria-label="Close How to Use guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Interactive Progress Checklist */}
          <div className="rounded-xl border border-[#1F314D] bg-[#0D1526] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00D4FF]">
                Your Live Demo Progress ({completedCount}/{progressChecks.length})
              </p>
              <span className="font-mono text-[11px] text-slate-400">
                {completedCount === progressChecks.length ? 'Demo flow complete!' : 'Keep exploring'}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1F314D]">
              <div
                className="h-full rounded-full bg-[#00D4FF] transition-all duration-300"
                style={{ width: `${(completedCount / progressChecks.length) * 100}%` }}
              />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {progressChecks.map((item) => (
                <div
                  key={item.label}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px]',
                    item.done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-[#1F314D] bg-[#111C2E] text-slate-400',
                  )}
                >
                  {item.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  )}
                  <span className="leading-snug">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Steps */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {GUIDE_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="flex flex-col justify-between rounded-xl border border-[#1F314D] bg-[#0D1526] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#00D4FF]/35 bg-[#00D4FF]/12 text-[#00D4FF]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#00D4FF]">
                          STEP {step.num}
                        </span>
                      </div>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {step.desc}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActivePage(step.page);
                      onClose();
                    }}
                    className="mt-3 inline-flex items-center gap-1 self-start text-xs font-semibold text-[#00D4FF] hover:underline"
                  >
                    {step.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p className="leading-relaxed">
              <strong>Fictional Simulation Only:</strong> All Nova City infrastructure nodes,
              coordinates, outages, impact explanations, and recovery rankings are simulated
              preparedness data. ResQGrid does not provide real-world emergency navigation or
              confirmed live impact predictions.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F314D] bg-[#0D1526] px-5 py-3">
          <Button size="sm" variant="outline" onClick={onClose}>
            Close Guide
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onClose();
                startWalkthrough();
              }}
            >
              <Compass className="h-3.5 w-3.5 text-[#00D4FF]" />
              Start Interactive Tour
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onClose();
                void loadDemoScenario({ navigateTo: 'digital-twin' });
              }}
            >
              <Play className="h-3.5 w-3.5" />
              Launch Demo Scenario
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
