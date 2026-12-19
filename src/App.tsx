import { SimulationProvider, useSimulation } from './context/SimulationContext';
import { ToastProvider } from './components/ui/ToastProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { DisasterSimulationsPage } from './pages/DisasterSimulationsPage';
import { ImpactIntelligencePage } from './pages/ImpactIntelligencePage';
import { RecoveryPrioritiesPage } from './pages/RecoveryPrioritiesPage';
import { ScenarioHistoryPage } from './pages/ScenarioHistoryPage';
import { AboutPage } from './pages/AboutPage';

function ActiveRoute() {
  const { activePage } = useSimulation();
  switch (activePage) {
    case 'overview':
      return <OverviewDashboard />;
    case 'digital-twin':
      return <DigitalTwinPage />;
    case 'simulations':
      return <DisasterSimulationsPage />;
    case 'impact':
      return <ImpactIntelligencePage />;
    case 'recovery':
      return <RecoveryPrioritiesPage />;
    case 'history':
      return <ScenarioHistoryPage />;
    case 'about':
      return <AboutPage />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <SimulationProvider>
          <AppShell>
            <ActiveRoute />
          </AppShell>
        </SimulationProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
