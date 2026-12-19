import {
  Cpu,
  Database,
  Layers,
  Network,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CITY_NAME, NOVA_CITY_EDGES, NOVA_CITY_NODES } from '@/core/dataset';
import { Badge, Card } from '@/components/ui/primitives';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[1160px] space-y-6 p-4 lg:p-6">
      <Card className="p-6">
        <Badge className="border-[#00D4FF]/35 bg-[#00D4FF]/10 font-mono text-[10px] uppercase tracking-wider text-[#00D4FF]">
          Official Problem Statement · DIS04
        </Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          ResQ<span className="text-[#00D4FF]">Grid</span>
        </h1>
        <p className="mt-1 text-base font-medium text-[#00D4FF]">
          "Predict. Protect. Prevent Cascading Failures."
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          ResQGrid is a Smart Disaster Infrastructure Dependency Analyzer designed for{' '}
          <strong className="text-white">DIS04</strong>. It transforms complex,
          interconnected urban infrastructure dependencies into interactive simulations,
          cascading failure visualizations, grounded AI/rule-based impact reports, and
          recovery prioritization rankings.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5">
          <Network className="h-5 w-5 text-[#00D4FF]" />
          <h2 className="mt-3 text-sm font-semibold text-white">
            Fictional Digital Twin
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Models <strong className="text-slate-200">{CITY_NAME}</strong> with{' '}
            {NOVA_CITY_NODES.length} interconnected infrastructure nodes and{' '}
            {NOVA_CITY_EDGES.length} directed dependency links across electricity, water,
            healthcare, transport, communication, emergency services, fuel, and municipal ops.
          </p>
        </Card>

        <Card className="p-5">
          <Layers className="h-5 w-5 text-amber-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">
            Deterministic BFS Cascade Engine
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Uses repeatable multi-wave graph propagation with edge strengths, propagation
            thresholds, backup redundancy damping, noisy-OR compound exposure, and
            live restoration recalculation. Zero random fake effects.
          </p>
        </Card>

        <Card className="p-5">
          <Cpu className="h-5 w-5 text-emerald-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">
            Safe AI + Local Fallback
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Supports server-side Gemini or OpenAI analysis via environment variables
            without ever exposing keys in the browser. Automatically falls back to a
            deterministic local analysis engine when no API key is configured.
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-white">Technical Architecture</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-slate-300 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-3">
            <p className="font-semibold text-[#00D4FF]">Frontend</p>
            <p className="mt-1 text-slate-400">React, Vite, TypeScript, Tailwind CSS, Lucide</p>
          </div>
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-3">
            <p className="font-semibold text-blue-400">Visualization</p>
            <p className="mt-1 text-slate-400">React Flow, Recharts, Leaflet (OpenStreetMap)</p>
          </div>
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-3">
            <p className="flex items-center gap-1 font-semibold text-amber-400">
              <Database className="h-3.5 w-3.5" /> Backend & Storage
            </p>
            <p className="mt-1 text-slate-400">Node.js, Express, Zod, localStorage (MongoDB ready)</p>
          </div>
          <div className="rounded-lg border border-[#1F314D] bg-[#0D1526] p-3">
            <p className="flex items-center gap-1 font-semibold text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" /> Intelligence
            </p>
            <p className="mt-1 text-slate-400">Gemini / OpenAI server endpoint + local deterministic engine</p>
          </div>
        </div>
      </Card>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <p className="font-semibold text-amber-200">Prototype Disclaimer</p>
          <p className="mt-1">
            ResQGrid is a disaster preparedness and infrastructure resilience simulation
            prototype developed for official problem statement DIS04. All infrastructure
            data, geographic coordinates, outages, and impact predictions are fictional.
            This application must not be used for actual emergency navigation, live
            evacuation instructions, or real-world operational decision-making.
          </p>
        </div>
      </div>
    </div>
  );
}
