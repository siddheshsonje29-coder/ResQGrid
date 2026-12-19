import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { useSimulation } from '@/context/SimulationContext';
import { Button } from '@/components/ui/button';

const TOUR_STEPS = [
  {
    title: '1. Initial Infrastructure Outage',
    body: 'Level 0 shows the primary outage at North Grid Power Substation. Click the node to inspect its criticality and outgoing dependencies.',
  },
  {
    title: '2. Direct Dependency Impact (Level 1)',
    body: 'Power loss propagates along weighted edges to Electricity Distribution, Water Treatment, Central Comms Tower, Rail, and Nova General Hospital.',
  },
  {
    title: '3. Secondary Cascading Failures',
    body: 'Multi-tier traversal reaches Level 2+ assets including Water Pumping, Emergency Response Center, Traffic Control, and Fire & Rescue HQ.',
  },
  {
    title: '4. AI / Rule-Based Impact Intelligence',
    body: 'Review the grounded structured report covering disaster overview, critical exposure, resilience assessment, and uncertainty assumptions.',
  },
  {
    title: '5. Recovery Prioritization Engine',
    body: 'Rank affected assets using criticality, downstream blast radius, dependency strength, and redundancy to sequence simulated recovery.',
  },
  {
    title: '6. Simulated Network Restoration',
    body: 'Click "Restore" on a top-priority node (like North Grid Power Substation) to watch the graph and resilience score recalculate live.',
  },
];

export function WalkthroughBar() {
  const { walkthrough, setWalkthroughStep, stopWalkthrough } = useSimulation();
  if (!walkthrough.active) return null;

  const current = TOUR_STEPS[walkthrough.step];

  return (
    <div className="z-30 shrink-0 border-t border-[#00D4FF]/40 bg-[#0D1628]/95 px-4 py-3 shadow-[0_-10px_30px_rgba(0,0,0,0.45)] backdrop-blur lg:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#00D4FF]/40 bg-[#00D4FF]/15 text-[#00D4FF]">
            <Compass className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                Guided Demo · Step {walkthrough.step + 1} of {TOUR_STEPS.length}
              </span>
              <span className="text-xs font-semibold text-white">{current.title}</span>
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{current.body}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setWalkthroughStep(walkthrough.step - 1)}
            disabled={walkthrough.step === 0}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Prev
          </Button>
          {walkthrough.step < TOUR_STEPS.length - 1 ? (
            <Button size="sm" onClick={() => setWalkthroughStep(walkthrough.step + 1)}>
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button size="sm" onClick={stopWalkthrough}>
              Finish Tour
            </Button>
          )}
          <button
            onClick={stopWalkthrough}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1B2B45] hover:text-white"
            aria-label="Close guided walkthrough"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
