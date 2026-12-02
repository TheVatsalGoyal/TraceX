import { useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Navbar from './components/Navbar';
import ActiveCaseSidebar from './components/ActiveCaseSidebar';
import SearchModal from './components/SearchModal';

const IntelligenceOverview = lazy(() => import('./pages/IntelligenceOverview'));
const MOPatternMatcher = lazy(() => import('./pages/MOPatternMatcher'));
const InteractiveLinkAnalysis = lazy(() => import('./pages/InteractiveLinkAnalysis'));
const ChronologicalTimeline = lazy(() => import('./pages/ChronologicalTimeline'));
const GeospatialRouteTracker = lazy(() => import('./pages/GeospatialRouteTracker'));
const CommunicationsFinancialLedger = lazy(() => import('./pages/CommunicationsFinancialLedger'));
const AutomatedCaseBrief = lazy(() => import('./pages/AutomatedCaseBrief'));
const ExploreCases = lazy(() => import('./pages/ExploreCases'));
const NavigationMenuDemo = lazy(() => import('./components/ui/navigation-menu-demo'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-[60vh] font-mono text-xs text-[#9CA3AF]">
      Loading TraceX Intelligence Module...
    </div>
  );
}

function App() {
  const [activeCase, setActiveCase] = useState({
    id: 'case_009',
    code: 'CASE #2024-ND-8891-HSI',
    name: 'Metro Armored Depot Heist - Houston / Dallas Corridor',
    severity: 'SEVERITY I',
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-[#0B0C0E] text-[#F3F4F6] font-sans antialiased selection:bg-white/20 selection:text-white">
        <Navbar onOpenSearch={() => setIsSearchOpen(true)} />
        <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

        <div className="pt-16 flex">
          <ActiveCaseSidebar
            activeCase={activeCase}
            setActiveCase={setActiveCase}
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
          />

          <main className={`flex-1 min-h-[calc(100vh-4rem)] transition-all duration-200 ${isSidebarCollapsed ? 'pl-12' : 'pl-72 lg:pl-80'}`}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<IntelligenceOverview activeCase={activeCase} />} />
                <Route path="/overview" element={<Navigate to="/" replace />} />
                <Route path="/mo-matcher" element={<MOPatternMatcher />} />
                <Route path="/link-analysis" element={<InteractiveLinkAnalysis />} />
                <Route path="/syndicate" element={<Navigate to="/link-analysis" replace />} />
                <Route path="/timeline" element={<ChronologicalTimeline activeCase={activeCase} />} />
                <Route path="/geospatial" element={<GeospatialRouteTracker activeCase={activeCase} />} />
                <Route path="/cdrs-ledger" element={<CommunicationsFinancialLedger activeCase={activeCase} />} />
                <Route path="/financial-ledger" element={<Navigate to="/cdrs-ledger" replace />} />
                <Route path="/dossier" element={<AutomatedCaseBrief />} />
                <Route path="/cases" element={<ExploreCases />} />
                <Route path="/explore" element={<Navigate to="/cases" replace />} />
                <Route path="/nav-demo" element={<NavigationMenuDemo />} />
              </Routes>
            </Suspense>
          </main>
        </div>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#141619',
              color: '#F3F4F6',
              border: '1px solid #3B424D',
              borderRadius: '8px',
              fontFamily: 'Inter, sans-serif',
              fontSize: '12px',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
