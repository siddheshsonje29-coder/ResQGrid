import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Info,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  Network,
  Play,
  RotateCcw,
  ShieldAlert,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useSimulation, type PageId } from '@/context/SimulationContext';
import { SIMULATION_DISCLAIMER } from '@/core/reportGenerator';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { HowToUseModal } from '@/components/HowToUseModal';
import { WalkthroughBar } from './WalkthroughBar';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ElementType; badge?: string }> = [
  { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'digital-twin', label: 'Infrastructure Digital Twin', icon: Network, badge: 'Core' },
  { id: 'simulations', label: 'Disaster Simulations', icon: Flame },
  { id: 'impact', label: 'Impact Intelligence', icon: BarChart3 },
  { id: 'recovery', label: 'Recovery Priorities', icon: ListChecks },
  { id: 'history', label: 'Scenario History', icon: Clock },
  { id: 'about', label: 'About ResQGrid', icon: Info },
];

function ResQGridLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00D4FF]/40 bg-gradient-to-br from-[#00D4FF]/20 to-[#3B82F6]/20 shadow-glow-cyan">
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
          <circle cx="14" cy="6" r="2.6" stroke="#00D4FF" strokeWidth="1.8" />
          <circle cx="6" cy="20" r="2.6" stroke="#3B82F6" strokeWidth="1.8" />
          <circle cx="22" cy="20" r="2.6" stroke="#F59E0B" strokeWidth="1.8" />
          <path d="M12.4 8.2L7.4 17.6M15.6 8.2L20.6 17.6M8.8 20H19.2" stroke="#00D4FF" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="14" cy="15.5" r="2" fill="#00D4FF" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-bold tracking-tight text-white">
              ResQ<span className="text-[#00D4FF]">Grid</span>
            </span>
            <span className="rounded border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-1.5 py-px font-mono text-[9px] font-semibold uppercase tracking-wider text-[#00D4FF]">
              DIS04
            </span>
          </div>
          <p className="truncate text-[10px] font-medium tracking-wide text-slate-400">
            Resilience Intelligence
          </p>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activePage,
    setActivePage,
    hasActiveSimulation,
    isSimulating,
    currentSimulation,
    loadDemoScenario,
    resetSimulation,
    darkMode,
    toggleTheme,
    howToUseOpen,
    setHowToUseOpen,
    backendHealth,
  } = useSimulation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const criticalAlerts = currentSimulation.cascadeTimeline
    .filter((e) => e.status === 'critical_risk' || e.status === 'simulated_outage')
    .slice(0, 5);

  const handleNav = (id: PageId) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0B1220] text-slate-100">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-[#1F314D] bg-[#0D1526] transition-all duration-200 lg:flex',
          collapsed ? 'w-[72px]' : 'w-[252px]',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#1F314D] px-4">
          <ResQGridLogo collapsed={collapsed} />
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1 text-slate-400 transition hover:bg-[#1B2B45] hover:text-white lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-all',
                  active
                    ? 'border border-[#00D4FF]/60 bg-[#00D4FF]/15 text-[#00D4FF] shadow-[inset_0_0_12px_rgba(0,212,255,0.12)]'
                    : 'border border-transparent text-slate-300 hover:bg-[#162338] hover:text-white',
                  collapsed && 'justify-center px-0',
                )}
              >
                <Icon className={cn('h-[18px] w-[18px] shrink-0', active && 'text-[#00D4FF]')} />
                {!collapsed && (
                  <>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="rounded bg-[#00D4FF]/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#00D4FF]">
                        {item.badge}
                      </span>
                    )}
                    {item.id === 'recovery' && currentSimulation.recoveryPriorities.length > 0 && (
                      <span className="rounded-full bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-400">
                        {currentSimulation.recoveryPriorities.length}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="space-y-2.5 border-t border-[#1F314D] p-3">
            <Button
              size="sm"
              className="w-full justify-center"
              onClick={() => void loadDemoScenario({ navigateTo: 'digital-twin' })}
              disabled={isSimulating}
            >
              <Play className="h-3.5 w-3.5" />
              LOAD DEMO SCENARIO
            </Button>
            {hasActiveSimulation && (
              <Button
                size="sm"
                variant="outline"
                className="w-full justify-center"
                onClick={resetSimulation}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Simulation
              </Button>
            )}
            <div className="rounded-lg border border-[#1F314D] bg-[#111C2E] px-2.5 py-2 text-[10px] text-slate-400">
              <div className="flex items-center justify-between">
                <span className="font-mono uppercase tracking-wider text-slate-300">
                  Analysis Engine
                </span>
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    backendHealth?.aiProvider && backendHealth.aiProvider !== 'deterministic_local'
                      ? 'bg-emerald-400'
                      : 'bg-[#00D4FF]',
                  )}
                />
              </div>
              <p className="mt-1 truncate text-slate-400">
                {backendHealth?.aiProvider === 'gemini'
                  ? 'Gemini API connected'
                  : backendHealth?.aiProvider === 'openai'
                    ? 'OpenAI API connected'
                    : 'Local deterministic mode'}
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-[#1F314D] bg-[#0D1526]">
            <div className="flex h-16 items-center justify-between border-b border-[#1F314D] px-4">
              <ResQGridLogo collapsed={false} />
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
                      active
                        ? 'border border-[#00D4FF]/35 bg-[#00D4FF]/12 text-[#00D4FF]'
                        : 'text-slate-300 hover:bg-[#162338]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-[#1F314D] p-3">
              <Button
                size="sm"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  void loadDemoScenario({ navigateTo: 'digital-twin' });
                }}
              >
                <Play className="h-3.5 w-3.5" />
                LOAD DEMO SCENARIO
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#1F314D] bg-[#0D1526]/95 px-3 backdrop-blur sm:h-16 sm:gap-3 sm:px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2B4266] bg-[#111C2E] text-slate-200 transition hover:border-[#00D4FF] hover:text-[#00D4FF] lg:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold tracking-tight text-white lg:hidden">
              ResQ<span className="text-[#00D4FF]">Grid</span>
            </span>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/40 bg-[#00D4FF]/12 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00D4FF]" />
                Demo Mode · Nova City
              </span>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-[#1F314D] bg-[#111C2E] px-3 py-1 text-xs md:flex">
              <Activity
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  isSimulating
                    ? 'animate-pulse text-amber-400'
                    : hasActiveSimulation
                      ? 'text-red-400'
                      : 'text-emerald-400',
                )}
              />
              <span className="max-w-[200px] truncate text-slate-300 xl:max-w-[280px]">
                {isSimulating
                  ? 'Propagating cascade waves…'
                  : hasActiveSimulation
                    ? currentSimulation.config.scenarioName
                    : 'Baseline — All systems operational'}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-2.5 text-xs"
              onClick={() => setHowToUseOpen(true)}
              title="Open step-by-step How to Use guide"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#00D4FF]" />
              <span className="hidden md:inline">How to Use</span>
            </Button>

            {/* Compact Demo Start Button on Mobile/Tablet */}
            <Button
              size="sm"
              className="h-9 px-2.5 text-xs lg:hidden"
              onClick={() => void loadDemoScenario({ navigateTo: 'digital-twin' })}
              disabled={isSimulating}
            >
              <Play className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Demo</span>
            </Button>

            {/* High-Contrast Theme Toggle Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              role="switch"
              aria-checked={darkMode}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              title={darkMode ? 'Dark mode active — click for Light mode' : 'Light mode active — click for Dark mode'}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full border px-2 text-xs font-semibold transition-all duration-150 sm:px-2.5',
                darkMode
                  ? 'border-[#00D4FF]/60 bg-[#00D4FF]/15 text-[#00D4FF] shadow-[0_0_12px_rgba(0,212,255,0.18)] hover:bg-[#00D4FF]/25'
                  : 'border-[#0284C7] bg-[#0284C7] text-white shadow-sm hover:bg-[#0369A1]',
              )}
            >
              <span
                className={cn(
                  'relative flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors',
                  darkMode
                    ? 'border-[#00D4FF]/50 bg-[#0B1220]'
                    : 'border-white/40 bg-white/25',
                )}
              >
                <span
                  className={cn(
                    'flex h-3.5 w-3.5 items-center justify-center rounded-full shadow transition-transform duration-150',
                    darkMode
                      ? 'translate-x-[17px] bg-[#00D4FF] text-[#07111F]'
                      : 'translate-x-[2px] bg-white text-[#0284C7]',
                  )}
                >
                  {darkMode ? <Moon className="h-2.5 w-2.5" /> : <Sun className="h-2.5 w-2.5" />}
                </span>
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider sm:inline">
                {darkMode ? 'Dark' : 'Light'}
              </span>
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                aria-expanded={notifOpen}
                className={cn(
                  'relative flex h-9 w-9 items-center justify-center rounded-lg border transition',
                  notifOpen
                    ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-[#00D4FF]'
                    : 'border-[#1F314D] bg-[#111C2E] text-slate-300 hover:border-[#2B4266] hover:text-white',
                )}
                aria-label="Simulated alerts"
              >
                <Bell className="h-4 w-4" />
                {criticalAlerts.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 font-mono text-[9px] font-bold text-white">
                    {criticalAlerts.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="fixed right-3 top-16 z-40 w-[calc(100vw-1.5rem)] max-w-80 rounded-xl border border-[#2B4266] bg-[#111C2E] p-3 shadow-2xl sm:absolute sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Simulated Alerts
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {criticalAlerts.length} active
                      </span>
                    </div>
                    {criticalAlerts.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">
                        No simulated critical alerts. Run a scenario to inspect cascade risks.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {criticalAlerts.map((alert) => (
                          <button
                            key={alert.nodeId}
                            onClick={() => {
                              setNotifOpen(false);
                              setActivePage('digital-twin');
                            }}
                            className="flex w-full items-start gap-2 rounded-lg border border-[#1F314D] bg-[#0D1526] p-2 text-left hover:border-red-500/40"
                          >
                            <span
                              className={cn(
                                'mt-1 h-2 w-2 shrink-0 rounded-full',
                                alert.status === 'simulated_outage' ? 'bg-red-500' : 'bg-orange-400',
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-slate-100">
                                {alert.nodeName}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                Level {alert.level} · Impact {alert.impactScore}/100
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="hidden items-center gap-2 rounded-lg border border-[#1F314D] bg-[#111C2E] px-2.5 py-1.5 sm:flex">
              <UserCircle2 className="h-4 w-4 text-[#00D4FF]" />
              <div className="leading-none">
                <p className="text-xs font-medium text-slate-200">Demo Admin</p>
                <p className="mt-0.5 text-[10px] text-slate-400">Operator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Persistent Simulation Disclaimer */}
        <div className="flex shrink-0 items-center gap-2 border-b border-amber-500/25 bg-amber-500/8 px-4 py-1.5 text-[11px] text-amber-200/90 lg:px-6">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <p className="truncate sm:whitespace-normal">{SIMULATION_DISCLAIMER}</p>
        </div>

        {/* Scrollable Main View */}
        <main className="relative flex-1 overflow-y-auto bg-[#0B1220] bg-tactical-grid">
          {children}
        </main>

        {/* Optional Hackathon Guided Walkthrough Bar */}
        <WalkthroughBar />
      </div>

      {/* In-App How to Use ResQGrid Guide Modal */}
      <HowToUseModal open={howToUseOpen} onClose={() => setHowToUseOpen(false)} />
    </div>
  );
}
