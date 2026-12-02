import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  Calendar,
  MapPin,
  Banknote,
  FolderKanban,
  ChevronDown,
  ChevronUp,
  Plus,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getCases, createCase } from '../services/api';

const categoryFilters = [
  'All',
  'Armored Depot Breach',
  'Digital Arrest',
  'Corporate Fraud',
  'Remote Access Trojan',
  'Task Fraud',
  'Luxury Horology',
];
const statusFilters = ['All', 'Under Investigation', 'Cold Case', 'Linked'];

export default function ExploreCases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedCase, setExpandedCase] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newCase, setNewCase] = useState({
    title: '',
    caseNumber: '',
    jurisdiction: '',
    financial_loss: '',
    status: 'Under Investigation',
    summary: '',
  });

  const loadCases = async () => {
    setLoading(true);
    try {
      const res = await getCases();
      setCases(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const ql = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        c.title.toLowerCase().includes(ql) ||
        c.summary.toLowerCase().includes(ql) ||
        c.caseNumber.toLowerCase().includes(ql) ||
        c.jurisdiction.toLowerCase().includes(ql) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(ql));
      const matchesCategory =
        categoryFilter === 'All' || c.category.toLowerCase().includes(categoryFilter.toLowerCase());
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [cases, searchTerm, categoryFilter, statusFilter]);

  const handleIngestCase = async (e) => {
    e.preventDefault();
    if (!newCase.title.trim() || newCase.summary.trim().length < 20) {
      toast.error('Provide a case title and at least 20 characters of incident narrative');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createCase({
        title: newCase.title.trim(),
        caseNumber: newCase.caseNumber.trim() || undefined,
        jurisdiction: newCase.jurisdiction.trim() || 'Multi-Jurisdiction',
        financial_loss: newCase.financial_loss.trim() || 'TBD',
        status: newCase.status,
        summary: newCase.summary.trim(),
      });
      toast.success(`Ingested & auto-extracted MO for ${res.data.caseNumber}`, { icon: '🗄️' });
      setCreateOpen(false);
      setNewCase({
        title: '',
        caseNumber: '',
        jurisdiction: '',
        financial_loss: '',
        status: 'Under Investigation',
        summary: '',
      });
      await loadCases();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to ingest case into repository');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Cold Case':
        return 'bg-[#232830] text-[#9CA3AF] border-[#3B424D]';
      case 'Under Investigation':
        return 'bg-[#232830] text-[#F59E0B] border-[#F59E0B]/40';
      case 'Linked':
        return 'bg-[#232830] text-[#10B981] border-[#10B981]/40';
      default:
        return 'bg-[#232830] text-[#F3F4F6] border-[#2A2E35]';
    }
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Header */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-white">
              <FolderKanban className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#F3F4F6]">
                  Case Repository &amp; Criminal Intelligence Index
                </h1>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-white border border-[#2A2E35] font-semibold">
                  {cases.length} FILES INDEXED
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                SQLite-backed dossier repository with automatic MO extraction upon ingestion.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCreateOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Ingest New Case / FIR
          </button>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-5">
        {/* Search & Filter Bar */}
        <div className="bg-[#141619] rounded-xl border border-[#2A2E35] p-5 flex flex-col gap-4 shadow-sm">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search criminal repository by title, narrative, FIR number, jurisdiction, or tag..."
              className="w-full pl-12 pr-4 h-12 bg-[#0B0C0E] border border-[#2A2E35] hover:border-[#3B424D] focus:border-white/50 rounded-xl text-sm text-[#F3F4F6] placeholder:text-[#6B7280] outline-none font-mono transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-mono text-[11px] text-[#6B7280] flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" /> Category:
            </span>
            {categoryFilters.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-white text-[#0B0C0E] border-white font-bold'
                    : 'bg-[#1D2024] text-[#9CA3AF] border-[#2A2E35] hover:text-[#F3F4F6]'
                }`}
              >
                {cat}
              </button>
            ))}

            <span className="text-[#3B424D] mx-1">|</span>

            <span className="font-mono text-[11px] text-[#6B7280]">Status:</span>
            {statusFilters.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#0B0C0E] border-white font-bold'
                    : 'bg-[#1D2024] text-[#9CA3AF] border-[#2A2E35] hover:text-[#F3F4F6]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Case Cards Grid */}
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-[#9CA3AF]">
            Loading SQLite Intelligence Index...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCases.map((c) => (
              <div
                key={c.id}
                className={`bg-[#141619] rounded-lg border transition-all p-5 flex flex-col justify-between ${
                  expandedCase === c.id ? 'border-white' : 'border-[#2A2E35] hover:border-[#3B424D]'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-mono text-[11px] font-bold text-white">
                        {c.caseNumber}
                      </span>
                      <h3 className="text-sm font-bold text-[#F3F4F6] mt-0.5">
                        {c.title}
                      </h3>
                    </div>
                    <span className={`font-mono text-[10px] px-2 py-0.5 rounded border font-semibold shrink-0 ${getStatusBadge(c.status)}`}>
                      {c.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#9CA3AF] font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#6B7280]" />
                      {c.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#6B7280]" />
                      {c.jurisdiction}
                    </span>
                    <span className="flex items-center gap-1 text-[#F59E0B]">
                      <Banknote className="w-3 h-3" />
                      {c.financial_loss}
                    </span>
                  </div>

                  <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-3 mt-1">
                    {c.summary}
                  </p>

                  <div className="flex flex-wrap gap-1 mt-1">
                    {(c.tags || []).slice(0, 4).map((tag, i) => (
                      <span key={i} className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[#1D2024] text-[#9CA3AF] border border-[#2A2E35]">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Expanded Modus Operandi Details */}
                  {expandedCase === c.id && c.mo && (
                    <div className="mt-3 pt-3 border-t border-[#2A2E35] flex flex-col gap-2 text-xs">
                      <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-bold">
                        Extracted Modus Operandi Telemetry
                      </span>
                      <div className="p-3 rounded bg-[#0B0C0E] border border-[#2A2E35] flex flex-col gap-1.5 font-mono text-[11px]">
                        <div>
                          <span className="text-[#6B7280]">Pretext:</span>{' '}
                          <span className="text-[#F3F4F6]">{c.mo.pretext}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7280]">Target:</span>{' '}
                          <span className="text-[#9CA3AF]">{c.mo.target_profile}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7280]">Instrument:</span>{' '}
                          <span className="text-[#F59E0B]">{c.mo.financial_instrument}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7280]">Coercion Sequence:</span>
                          <ul className="list-disc list-inside mt-1 space-y-0.5 text-[#9CA3AF]">
                            {(c.mo.coercion_sequence || []).map((step, idx) => (
                              <li key={idx}>{step}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#2A2E35] mt-4">
                  <button
                    onClick={() => setExpandedCase(expandedCase === c.id ? null : c.id)}
                    className="font-mono text-[11px] text-[#9CA3AF] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {expandedCase === c.id ? (
                      <>Hide MO Breakdown <ChevronUp className="w-3.5 h-3.5" /></>
                    ) : (
                      <>Inspect MO Telemetry <ChevronDown className="w-3.5 h-3.5" /></>
                    )}
                  </button>

                  <span className="font-mono text-[10px] text-[#6B7280]">
                    Vector ID: #VEC-{c.id}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Case Ingestion Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#141619] border border-[#3B424D] rounded-xl shadow-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#2A2E35]">
              <h2 className="text-sm font-bold text-[#F3F4F6] uppercase font-mono">
                Ingest New Criminal Dossier (Auto-Extracts MO)
              </h2>
              <button
                onClick={() => setCreateOpen(false)}
                className="text-[#6B7280] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleIngestCase} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Case Title (e.g., CBI Skype Fraud - Kochi)"
                  value={newCase.title}
                  onChange={(e) => setNewCase({ ...newCase, title: e.target.value })}
                  className="bg-[#0B0C0E] border border-[#2A2E35] rounded-lg px-3 py-2 text-xs text-[#F3F4F6] outline-none focus:border-white/40"
                />
                <input
                  type="text"
                  placeholder="FIR / Case # (auto if blank)"
                  value={newCase.caseNumber}
                  onChange={(e) => setNewCase({ ...newCase, caseNumber: e.target.value })}
                  className="bg-[#0B0C0E] border border-[#2A2E35] rounded-lg px-3 py-2 text-xs text-[#F3F4F6] font-mono outline-none focus:border-white/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Jurisdiction"
                  value={newCase.jurisdiction}
                  onChange={(e) => setNewCase({ ...newCase, jurisdiction: e.target.value })}
                  className="bg-[#0B0C0E] border border-[#2A2E35] rounded-lg px-3 py-2 text-xs text-[#F3F4F6] outline-none focus:border-white/40"
                />
                <input
                  type="text"
                  placeholder="Financial Loss (e.g., ₹12,00,000)"
                  value={newCase.financial_loss}
                  onChange={(e) => setNewCase({ ...newCase, financial_loss: e.target.value })}
                  className="bg-[#0B0C0E] border border-[#2A2E35] rounded-lg px-3 py-2 text-xs text-[#F3F4F6] outline-none focus:border-white/40"
                />
                <select
                  value={newCase.status}
                  onChange={(e) => setNewCase({ ...newCase, status: e.target.value })}
                  className="bg-[#0B0C0E] border border-[#2A2E35] rounded-lg px-3 py-2 text-xs text-[#F3F4F6] outline-none focus:border-white/40"
                >
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Linked">Linked</option>
                  <option value="Cold Case">Cold Case</option>
                </select>
              </div>

              <textarea
                rows={4}
                required
                placeholder="Paste raw FIR narrative or incident facts (TraceX will automatically extract the Modus Operandi and index it for matching)..."
                value={newCase.summary}
                onChange={(e) => setNewCase({ ...newCase, summary: e.target.value })}
                className="bg-[#0B0C0E] border border-[#2A2E35] rounded-lg p-3 text-xs text-[#F3F4F6] font-mono outline-none focus:border-white/40 resize-none"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#2A2E35] text-xs text-[#9CA3AF] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold cursor-pointer"
                >
                  {submitting ? 'Indexing Case...' : 'Ingest & Index Case'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
