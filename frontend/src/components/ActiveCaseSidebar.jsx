import { useState, useEffect } from 'react';
import {
  ChevronDown,
  Sparkles,
  RefreshCw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCases, getGraph, getOverview, pinAnchor } from '../services/api';
import toast from 'react-hot-toast';

export default function ActiveCaseSidebar({ activeCase, setActiveCase, isCollapsed, setIsCollapsed }) {
  const navigate = useNavigate();
  const [confidenceThreshold, setConfidenceThreshold] = useState(50);
  const [caseMenuOpen, setCaseMenuOpen] = useState(false);
  const [availableCases, setAvailableCases] = useState([]);
  const [matches, setMatches] = useState([]);
  const [graphStats, setGraphStats] = useState({ total_nodes: 22, total_edges: 48 });

  const refreshSidebar = async (caseId) => {
    try {
      const [casesRes, ovRes, graphRes] = await Promise.all([
        getCases(),
        getOverview(caseId || 'case_009'),
        getGraph('all'),
      ]);
      if (casesRes.data?.length) {
        setAvailableCases(
          casesRes.data.slice(0, 10).map((c) => ({
            id: c.id,
            code: c.caseNumber,
            name: c.title,
            severity: c.severity || 'SEVERITY II',
          }))
        );
      }
      if (ovRes.data?.top_matches) {
        setMatches(ovRes.data.top_matches);
      }
      if (graphRes.data?.metrics) {
        setGraphStats(graphRes.data.metrics);
      }
    } catch {
      // keep existing state on transient errors
    }
  };

  useEffect(() => {
    refreshSidebar(activeCase?.id || 'case_009');
  }, [activeCase?.id]);

  const filteredMatches = matches.filter(
    (m) => Math.round((m.similarity_score || 0) * 100) >= confidenceThreshold
  );

  if (isCollapsed) {
    return (
      <aside className="fixed left-0 top-16 bottom-0 w-12 bg-[#0B0C0E] border-r border-[#2A2E35] z-40 flex flex-col items-center py-4 justify-between">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 rounded-lg bg-[#141619] border border-[#2A2E35] text-[#9CA3AF] hover:text-[#F3F4F6] hover:border-[#3B424D] transition-colors cursor-pointer"
          title="Expand Case Drawer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="flex flex-col items-center gap-4">
          <span className="font-mono text-[10px] text-[#6B7280] [writing-mode:vertical-lr] rotate-180 uppercase tracking-widest">
            ACTIVE CASE
          </span>
          <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></div>
        </div>
        <div className="h-6"></div>
      </aside>
    );
  }

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-72 lg:w-80 bg-[#0B0C0E] border-r border-[#2A2E35] z-40 flex flex-col justify-between overflow-y-auto select-none">
      <div className="flex flex-col">
        {/* Active Case Header & Switcher */}
        <div className="p-3.5 border-b border-[#2A2E35] bg-[#141619]/60">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
              Active Case File
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#F59E0B] font-semibold border border-[#F59E0B]/30">
                {activeCase?.severity || 'SEVERITY I'}
              </span>
              <button
                onClick={() => setIsCollapsed(true)}
                className="p-1 rounded hover:bg-[#232830] text-[#6B7280] hover:text-[#F3F4F6] cursor-pointer"
                title="Collapse Drawer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative">
            <div
              onClick={() => setCaseMenuOpen(!caseMenuOpen)}
              className="flex items-center justify-between p-2.5 rounded-lg bg-[#141619] border border-[#2A2E35] cursor-pointer hover:border-[#3B424D] transition-all"
            >
              <div className="flex flex-col truncate pr-2">
                <span className="text-xs font-semibold text-[#F3F4F6] truncate">
                  {activeCase?.name || 'OP BLACK SKY'}
                </span>
                <span className="font-mono text-[11px] text-[#9CA3AF]">
                  {activeCase?.code || '#2024-ND-8891-HSI'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-[#9CA3AF] shrink-0" />
            </div>

            {caseMenuOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#1D2024] border border-[#3B424D] rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
                <div className="p-1.5 flex flex-col gap-1">
                  {availableCases.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setActiveCase(c);
                        setCaseMenuOpen(false);
                      }}
                      className={`p-2 rounded text-left flex flex-col transition-colors cursor-pointer ${
                        activeCase?.id === c.id
                          ? 'bg-white text-[#0B0C0E] font-medium'
                          : 'hover:bg-[#232830] text-[#F3F4F6]'
                      }`}
                    >
                      <span className="text-xs font-semibold truncate">{c.name}</span>
                      <span className={`font-mono text-[10px] ${activeCase?.id === c.id ? 'text-[#0B0C0E]/70' : 'text-[#9CA3AF]'}`}>
                        {c.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Cross-Case Matches Stream */}
        <div className="p-3.5 border-b border-[#2A2E35]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="font-mono text-[10px] text-[#F3F4F6] uppercase font-bold tracking-wider">
                AI Cross-Case Matches
              </span>
              <span className="flex h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
            </div>
            <span className="font-mono text-[10px] text-[#6B7280]">{filteredMatches.length} live</span>
          </div>

          <div className="flex flex-col gap-2">
            {filteredMatches.slice(0, 3).map((m) => {
              const pct = (m.similarity_score * 100).toFixed(1);
              return (
                <div
                  key={m.case_id}
                  className="p-2.5 rounded-lg bg-[#141619] border border-[#2A2E35] hover:border-[#3B424D] transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-mono text-[11px] font-bold ${m.similarity_score >= 0.75 ? 'text-[#EF4444]' : 'text-[#F3F4F6]'}`}>
                      MATCH {pct}%
                    </span>
                    <span className="font-mono text-[10px] text-[#6B7280] truncate max-w-[125px]">
                      {m.case_number}
                    </span>
                  </div>
                  <p className="text-xs text-[#9CA3AF] line-clamp-2">{m.title}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#2A2E35]">
                    <span className="font-mono text-[10px] text-[#10B981] font-medium truncate max-w-[115px]">
                      {m.status.toUpperCase()}
                    </span>
                    <button
                      onClick={async () => {
                        try {
                          await pinAnchor(activeCase?.id || 'case_009', m.case_id, m.similarity_score);
                          toast.success(`Pinned ${m.case_number} to Link Graph`, { icon: '📌' });
                        } catch {
                          // fallback navigate
                        }
                        navigate('/link-analysis');
                      }}
                      className="font-mono text-[11px] text-[#F3F4F6] hover:text-white flex items-center gap-0.5 cursor-pointer"
                    >
                      Pin to Graph <ArrowRight className="w-3 h-3 ml-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredMatches.length === 0 && (
              <div className="p-3 rounded-lg bg-[#141619] border border-[#2A2E35] text-[11px] font-mono text-[#6B7280] text-center">
                No matches above {confidenceThreshold}% threshold. Lower slider to inspect weaker links.
              </div>
            )}
          </div>
        </div>

        {/* Evidence & Modality Filters */}
        <div className="p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-wider">
              Evidence Filters
            </span>
            <button
              onClick={() => setConfidenceThreshold(50)}
              className="font-mono text-[10px] text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] text-[#9CA3AF]">Confidence Threshold</label>
                <span className="font-mono text-xs text-[#F3F4F6] font-bold">{confidenceThreshold}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="95"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className="w-full accent-white h-1 bg-[#1D2024] rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-[#9CA3AF]">Indexed Modalities</label>
              <div className="grid grid-cols-2 gap-1.5">
                <div onClick={() => navigate('/link-analysis')} className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#141619] border border-[#2A2E35] cursor-pointer hover:border-[#3B424D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F3F4F6]"></span>
                  <span className="font-mono text-[11px] text-[#9CA3AF] font-medium">Suspects (4+)</span>
                </div>
                <div onClick={() => navigate('/geospatial')} className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#141619] border border-[#2A2E35] cursor-pointer hover:border-[#3B424D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]"></span>
                  <span className="font-mono text-[11px] text-[#9CA3AF] font-medium">Routes (4)</span>
                </div>
                <div onClick={() => navigate('/cdrs-ledger')} className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#141619] border border-[#2A2E35] cursor-pointer hover:border-[#3B424D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6B7280]"></span>
                  <span className="font-mono text-[11px] text-[#9CA3AF] font-medium">Ledger Hops</span>
                </div>
                <div onClick={() => navigate('/cases')} className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#141619] border border-[#2A2E35] cursor-pointer hover:border-[#3B424D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]"></span>
                  <span className="font-mono text-[11px] text-[#9CA3AF] font-medium">Cases ({availableCases.length}+)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Cache Status */}
      <div className="p-3.5 border-t border-[#2A2E35] bg-[#141619]/60 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-mono text-[9px] text-[#6B7280] uppercase">NetworkX Graph Cache</span>
          <span className="font-mono text-xs text-[#F3F4F6] font-medium">
            {graphStats.total_nodes} Nodes // {graphStats.total_edges} Edges
          </span>
        </div>
        <button
          onClick={() => {
            refreshSidebar(activeCase?.id);
            toast.success('Synced sidebar & graph cache', { icon: '🔄' });
          }}
          className="p-1 rounded hover:bg-[#232830] text-[#6B7280] hover:text-[#F3F4F6] transition-colors cursor-pointer"
          title="Refresh Cache"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
