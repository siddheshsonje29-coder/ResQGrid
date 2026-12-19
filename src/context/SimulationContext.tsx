import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DISASTER_SCENARIOS,
  NODE_BY_ID,
  NOVA_CITY_EDGES,
  NOVA_CITY_NODES,
} from '@/core/dataset';
import { generateDeterministicReport } from '@/core/reportGenerator';
import {
  createBaselineSimulation,
  getBaselineVulnerabilityRanking,
  runDisasterSimulation,
} from '@/core/simulationEngine';
import type {
  ImpactAnalysisReport,
  SeverityLevel,
  SimulationConfig,
  SimulationHistoryRecord,
  SimulationResult,
  VulnerabilityNodeRank,
} from '@/core/types';
import {
  checkBackendHealth,
  clearBackendHistory,
  requestImpactAnalysis,
  syncHistoryToBackend,
  type BackendHealth,
} from '@/lib/api';
import { useToast } from '@/components/ui/ToastProvider';

export type PageId =
  | 'overview'
  | 'digital-twin'
  | 'simulations'
  | 'impact'
  | 'recovery'
  | 'history'
  | 'about';

const HISTORY_STORAGE_KEY = 'resqgrid_history_v1';
const THEME_STORAGE_KEY = 'resqgrid_theme_v1';

export interface WalkthroughState {
  active: boolean;
  step: number; // 0..5
}

interface SimulationContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedNodeId: string | null;
  setSelectedNodeId: (nodeId: string | null) => void;

  currentSimulation: SimulationResult;
  currentReport: ImpactAnalysisReport | null;
  hasActiveSimulation: boolean;
  isSimulating: boolean;
  isGeneratingReport: boolean;
  simulationProgress: number; // 0..100
  visibleCascadeLevel: number; // Controls progressive graph propagation animation

  restoredNodeIds: string[];
  recoveringNodeIds: string[];

  history: SimulationHistoryRecord[];
  baselineVulnerability: VulnerabilityNodeRank[];
  backendHealth: BackendHealth | null;

  darkMode: boolean;
  toggleTheme: () => void;

  howToUseOpen: boolean;
  setHowToUseOpen: (open: boolean) => void;

  walkthrough: WalkthroughState;
  startWalkthrough: () => void;
  setWalkthroughStep: (step: number) => void;
  stopWalkthrough: () => void;

  executeSimulation: (
    config: SimulationConfig,
    options?: { navigateTo?: PageId; silent?: boolean },
  ) => Promise<void>;
  loadDemoScenario: (options?: { navigateTo?: PageId; startTour?: boolean }) => Promise<void>;
  resetSimulation: () => void;

  markNodeRecovering: (nodeId: string) => void;
  markNodeRestored: (nodeId: string) => void;
  undoNodeRecovery: (nodeId: string) => void;
  restoreNextPriority: () => void;
  restoreAllImpacted: () => void;

  loadHistoryRecord: (record: SimulationHistoryRecord, navigateTo?: PageId) => void;
  deleteHistoryRecord: (id: string) => void;
  clearHistory: () => void;

  refreshReport: () => Promise<void>;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

function loadStoredHistory(): SimulationHistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SimulationHistoryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const { notify } = useToast();
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const baseline = useMemo(() => createBaselineSimulation(), []);
  const baselineVulnerability = useMemo(
    () => getBaselineVulnerabilityRanking(NOVA_CITY_NODES, NOVA_CITY_EDGES),
    [],
  );

  const [currentSimulation, setCurrentSimulation] = useState<SimulationResult>(baseline);
  const [currentReport, setCurrentReport] = useState<ImpactAnalysisReport | null>(null);
  const [hasActiveSimulation, setHasActiveSimulation] = useState(false);

  const [isSimulating, setIsSimulating] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [visibleCascadeLevel, setVisibleCascadeLevel] = useState(10);

  const [restoredNodeIds, setRestoredNodeIds] = useState<string[]>([]);
  const [recoveringNodeIds, setRecoveringNodeIds] = useState<string[]>([]);

  const [history, setHistory] = useState<SimulationHistoryRecord[]>(() =>
    loadStoredHistory(),
  );
  const [backendHealth, setBackendHealth] = useState<BackendHealth | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      return stored ? stored === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [howToUseOpen, setHowToUseOpen] = useState(false);

  const [walkthrough, setWalkthrough] = useState<WalkthroughState>({
    active: false,
    step: 0,
  });

  const animTimersRef = useRef<number[]>([]);

  const clearAnimTimers = useCallback(() => {
    for (const id of animTimersRef.current) {
      window.clearTimeout(id);
    }
    animTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAnimTimers();
  }, [clearAnimTimers]);

  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) html.classList.add('dark');
    else html.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 30)));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    checkBackendHealth().then(setBackendHealth);
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const saveResultToHistory = useCallback(
    (result: SimulationResult, report?: ImpactAnalysisReport) => {
      const record: SimulationHistoryRecord = {
        id: `${result.id}-${Date.now()}`,
        timestamp: result.timestamp,
        scenarioId: result.config.scenarioId,
        scenarioName: result.config.scenarioName,
        initialNodeId: result.config.initialNodeId,
        initialNodeName:
          NODE_BY_ID[result.config.initialNodeId]?.name ?? result.config.initialNodeId,
        severity: result.config.severity,
        affectedCount: result.metrics.totalImpactedNodes,
        criticalCount: result.metrics.criticalRiskNodes,
        outageCount: result.metrics.simulatedOutageNodes,
        resilienceScore: result.metrics.resilienceScore,
        maxCascadeDepth: result.metrics.maxCascadeDepth,
        recoveryStatus:
          result.metrics.totalImpactedNodes === 0
            ? 'stabilized'
            : result.recoveringNodes.length > 0 || result.activeRestorations.length > 0
              ? 'in_progress'
              : 'pending',
        result,
        report,
      };
      setHistory((prev) => [record, ...prev].slice(0, 30));
      void syncHistoryToBackend(record);
    },
    [],
  );

  const generateAndAttachReport = useCallback(async (result: SimulationResult) => {
    setIsGeneratingReport(true);
    try {
      const report = await requestImpactAnalysis(result);
      setCurrentReport(report);
      // Attach report to latest matching history record
      setHistory((prev) =>
        prev.map((h, idx) =>
          idx === 0 && h.result.id === result.id ? { ...h, report } : h,
        ),
      );
      return report;
    } catch {
      const fallback = generateDeterministicReport(result);
      setCurrentReport(fallback);
      return fallback;
    } finally {
      setIsGeneratingReport(false);
    }
  }, []);

  const executeSimulation = useCallback(
    async (
      config: SimulationConfig,
      options?: { navigateTo?: PageId; silent?: boolean },
    ) => {
      clearAnimTimers();
      setIsSimulating(true);
      setSimulationProgress(12);
      setRestoredNodeIds([]);
      setRecoveringNodeIds([]);
      setVisibleCascadeLevel(0);

      if (options?.navigateTo) {
        setActivePage(options.navigateTo);
      }

      const result = runDisasterSimulation(config, {
        timestamp: new Date().toISOString(),
      });

      setCurrentSimulation(result);
      setHasActiveSimulation(true);
      setSelectedNodeId(config.initialNodeId);

      // Animate deterministic cascade waves across the Digital Twin
      const maxDepth = Math.max(1, result.metrics.maxCascadeDepth);
      const stepDelay = 580;

      for (let lvl = 1; lvl <= maxDepth; lvl += 1) {
        const timer = window.setTimeout(() => {
          setVisibleCascadeLevel(lvl);
          setSimulationProgress(Math.min(92, Math.round(15 + (lvl / maxDepth) * 75)));
        }, lvl * stepDelay);
        animTimersRef.current.push(timer);
      }

      const finishTimer = window.setTimeout(async () => {
        setVisibleCascadeLevel(10);
        setSimulationProgress(100);
        setIsSimulating(false);

        const quickReport = generateDeterministicReport(result);
        setCurrentReport(quickReport);
        saveResultToHistory(result, quickReport);

        if (!options?.silent) {
          notify(
            'Disaster simulation completed',
            `${result.metrics.totalImpactedNodes} fictional assets impacted across ${result.metrics.maxCascadeDepth} cascade level(s).`,
            'warning',
          );
        }

        // If backend AI key is configured, upgrade report seamlessly
        if (backendHealth?.aiProvider && backendHealth.aiProvider !== 'deterministic_local') {
          await generateAndAttachReport(result);
        }
      }, maxDepth * stepDelay + 360);

      animTimersRef.current.push(finishTimer);
    },
    [backendHealth, clearAnimTimers, generateAndAttachReport, notify, saveResultToHistory],
  );

  const loadDemoScenario = useCallback(
    async (options?: { navigateTo?: PageId; startTour?: boolean }) => {
      const demo =
        DISASTER_SCENARIOS.find((s) => s.isDemoFeatured) ?? DISASTER_SCENARIOS[0];
      if (options?.startTour) {
        setWalkthrough({ active: true, step: 0 });
      }
      await executeSimulation(
        {
          scenarioId: demo.id,
          scenarioName: demo.name,
          initialNodeId: demo.defaultInitialNodeId,
          additionalOutageNodeIds: demo.secondaryInitialNodeIds,
          severity: demo.defaultSeverity as SeverityLevel,
        },
        { navigateTo: options?.navigateTo ?? 'digital-twin' },
      );
      notify(
        'Demo scenario loaded',
        'Major Power Substation Failure — Smart City is active on Nova City.',
        'info',
      );
    },
    [executeSimulation, notify],
  );

  const resetSimulation = useCallback(() => {
    clearAnimTimers();
    const fresh = createBaselineSimulation();
    setCurrentSimulation(fresh);
    setCurrentReport(null);
    setHasActiveSimulation(false);
    setIsSimulating(false);
    setSimulationProgress(0);
    setVisibleCascadeLevel(10);
    setRestoredNodeIds([]);
    setRecoveringNodeIds([]);
    setSelectedNodeId(null);
    setWalkthrough({ active: false, step: 0 });
    notify('Simulation reset', 'Nova City returned to baseline operational status.', 'success');
  }, [clearAnimTimers, notify]);

  const recalcWithRecovery = useCallback(
    (nextRestored: string[], nextRecovering: string[]) => {
      if (!hasActiveSimulation) return;
      const updated = runDisasterSimulation(currentSimulation.config, {
        restoredNodeIds: nextRestored,
        recoveringNodeIds: nextRecovering,
        simulationId: currentSimulation.id,
        timestamp: new Date().toISOString(),
      });
      setCurrentSimulation(updated);
      setCurrentReport(generateDeterministicReport(updated));
      setVisibleCascadeLevel(10);

      // Update latest history entry recovery status
      setHistory((prev) => {
        if (prev.length === 0) return prev;
        const first = prev[0];
        if (first.result.id !== updated.id) return prev;
        const status =
          updated.metrics.totalImpactedNodes === 0
            ? 'stabilized'
            : nextRestored.length > 0 || nextRecovering.length > 0
              ? 'in_progress'
              : 'pending';
        return [
          {
            ...first,
            affectedCount: updated.metrics.totalImpactedNodes,
            criticalCount: updated.metrics.criticalRiskNodes,
            outageCount: updated.metrics.simulatedOutageNodes,
            resilienceScore: updated.metrics.resilienceScore,
            recoveryStatus: status,
            result: updated,
          },
          ...prev.slice(1),
        ];
      });
    },
    [currentSimulation.config, currentSimulation.id, hasActiveSimulation],
  );

  const markNodeRecovering = useCallback(
    (nodeId: string) => {
      const nextRestored = restoredNodeIds.filter((id) => id !== nodeId);
      const nextRecovering = Array.from(new Set([...recoveringNodeIds, nodeId]));
      setRestoredNodeIds(nextRestored);
      setRecoveringNodeIds(nextRecovering);
      recalcWithRecovery(nextRestored, nextRecovering);
      notify(
        'Recovery team dispatched (simulated)',
        `${NODE_BY_ID[nodeId]?.name ?? nodeId} marked Recovery In Progress.`,
        'info',
      );
    },
    [notify, recalcWithRecovery, recoveringNodeIds, restoredNodeIds],
  );

  const markNodeRestored = useCallback(
    (nodeId: string) => {
      const nextRecovering = recoveringNodeIds.filter((id) => id !== nodeId);
      const nextRestored = Array.from(new Set([...restoredNodeIds, nodeId]));
      setRecoveringNodeIds(nextRecovering);
      setRestoredNodeIds(nextRestored);
      recalcWithRecovery(nextRestored, nextRecovering);
      notify(
        'Node restored in simulation',
        `${NODE_BY_ID[nodeId]?.name ?? nodeId} restored. Downstream cascade recalculated.`,
        'success',
      );
    },
    [notify, recalcWithRecovery, recoveringNodeIds, restoredNodeIds],
  );

  const undoNodeRecovery = useCallback(
    (nodeId: string) => {
      const nextRestored = restoredNodeIds.filter((id) => id !== nodeId);
      const nextRecovering = recoveringNodeIds.filter((id) => id !== nodeId);
      setRestoredNodeIds(nextRestored);
      setRecoveringNodeIds(nextRecovering);
      recalcWithRecovery(nextRestored, nextRecovering);
    },
    [recalcWithRecovery, recoveringNodeIds, restoredNodeIds],
  );

  const restoreNextPriority = useCallback(() => {
    const nextItem = currentSimulation.recoveryPriorities[0];
    if (!nextItem) return;
    markNodeRestored(nextItem.nodeId);
  }, [currentSimulation.recoveryPriorities, markNodeRestored]);

  const restoreAllImpacted = useCallback(() => {
    const allIds = currentSimulation.recoveryPriorities.map((p) => p.nodeId);
    if (allIds.length === 0) return;
    const nextRestored = Array.from(new Set([...restoredNodeIds, ...allIds]));
    setRecoveringNodeIds([]);
    setRestoredNodeIds(nextRestored);
    recalcWithRecovery(nextRestored, []);
    notify(
      'All impacted nodes restored',
      'Simulated network returned to stabilized operational state.',
      'success',
    );
  }, [currentSimulation.recoveryPriorities, notify, recalcWithRecovery, restoredNodeIds]);

  const loadHistoryRecord = useCallback(
    (record: SimulationHistoryRecord, navigateTo?: PageId) => {
      clearAnimTimers();
      setCurrentSimulation(record.result);
      setCurrentReport(record.report ?? generateDeterministicReport(record.result));
      setHasActiveSimulation(true);
      setRestoredNodeIds(record.result.activeRestorations);
      setRecoveringNodeIds(record.result.recoveringNodes);
      setVisibleCascadeLevel(10);
      setSelectedNodeId(record.initialNodeId);
      if (navigateTo) setActivePage(navigateTo);
      notify('Loaded scenario record', record.scenarioName, 'info');
    },
    [clearAnimTimers, notify],
  );

  const deleteHistoryRecord = useCallback(
    (id: string) => {
      setHistory((prev) => prev.filter((r) => r.id !== id));
      notify('History entry removed', undefined, 'info');
    },
    [notify],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    void clearBackendHistory();
    notify('Demo history cleared', 'All stored simulation records were deleted.', 'info');
  }, [notify]);

  const refreshReport = useCallback(async () => {
    if (!hasActiveSimulation) return;
    await generateAndAttachReport(currentSimulation);
    notify('Impact analysis refreshed', 'Report updated from active simulation state.', 'success');
  }, [currentSimulation, generateAndAttachReport, hasActiveSimulation, notify]);

  const startWalkthrough = useCallback(() => {
    setWalkthrough({ active: true, step: 0 });
    if (!hasActiveSimulation) {
      void loadDemoScenario({ navigateTo: 'digital-twin', startTour: true });
    } else {
      setActivePage('digital-twin');
    }
  }, [hasActiveSimulation, loadDemoScenario]);

  const setWalkthroughStep = useCallback(
    (step: number) => {
      const clamped = Math.max(0, Math.min(5, step));
      setWalkthrough({ active: true, step: clamped });
      if (clamped === 0) {
        setVisibleCascadeLevel(0);
        setActivePage('digital-twin');
        setSelectedNodeId(currentSimulation.config.initialNodeId || 'pwr-sub-north');
      } else if (clamped === 1) {
        setVisibleCascadeLevel(1);
        setActivePage('digital-twin');
      } else if (clamped === 2) {
        setVisibleCascadeLevel(10);
        setActivePage('digital-twin');
      } else if (clamped === 3) {
        setVisibleCascadeLevel(10);
        setActivePage('impact');
      } else if (clamped === 4) {
        setActivePage('recovery');
      } else if (clamped === 5) {
        setActivePage('recovery');
      }
    },
    [currentSimulation.config.initialNodeId],
  );

  const stopWalkthrough = useCallback(() => {
    setWalkthrough({ active: false, step: 0 });
    setVisibleCascadeLevel(10);
  }, []);

  const value: SimulationContextValue = {
    activePage,
    setActivePage,
    selectedNodeId,
    setSelectedNodeId,
    currentSimulation,
    currentReport,
    hasActiveSimulation,
    isSimulating,
    isGeneratingReport,
    simulationProgress,
    visibleCascadeLevel,
    restoredNodeIds,
    recoveringNodeIds,
    history,
    baselineVulnerability,
    backendHealth,
    darkMode,
    toggleTheme,
    howToUseOpen,
    setHowToUseOpen,
    walkthrough,
    startWalkthrough,
    setWalkthroughStep,
    stopWalkthrough,
    executeSimulation,
    loadDemoScenario,
    resetSimulation,
    markNodeRecovering,
    markNodeRestored,
    undoNodeRecovery,
    restoreNextPriority,
    restoreAllImpacted,
    loadHistoryRecord,
    deleteHistoryRecord,
    clearHistory,
    refreshReport,
  };

  return (
    <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
