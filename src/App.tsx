import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ApplicationShell from './components/layout/ApplicationShell';
import Dashboard from './pages/Dashboard';
import ThreatDiscovery from './pages/ThreatDiscovery';
import Investigations from './pages/Investigations';
import InvestigationDetail from './pages/InvestigationDetail';
import BrandMonitoring from './pages/BrandMonitoring';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ApplicationShell />}>
          <Route index element={<Dashboard />} />
          <Route path="threats" element={<ThreatDiscovery />} />
          <Route path="investigations" element={<Investigations />} />
          <Route path="investigations/:id" element={<InvestigationDetail />} />
          <Route path="brands" element={<BrandMonitoring />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
