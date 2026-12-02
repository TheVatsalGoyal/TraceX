import { useState, useEffect } from 'react';
import { Search, X, ShieldAlert, ArrowRight, Hash, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCases } from '../services/api';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [cases, setCases] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(false);
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const timer = setTimeout(() => {
      getCases(query.trim() ? { q: query.trim() } : {})
        .then((res) => {
          if (active) setCases(res.data || []);
        })
        .catch(() => {});
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  if (!isOpen) return null;

  const filtered = query.trim() === '' ? [] : cases;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 px-4 animate-in fade-in duration-150">
      <div className="w-full max-w-3xl bg-[#141619] border border-[#3B424D] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center gap-3.5 px-5 py-4 border-b border-[#2A2E35] bg-[#0E1013]">
          <Search className="w-5 h-5 text-[#9CA3AF] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search multi-entity topologies, aliases, crypto addresses, or FIR IDs..."
            className="w-full bg-transparent text-base text-[#F3F4F6] placeholder:text-[#6B7280] outline-none font-sans"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-[#6B7280] hover:text-[#F3F4F6] p-1 rounded hover:bg-[#1D2024]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#232830] text-[#9CA3AF] border border-[#3B424D] shrink-0">
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="max-h-[440px] overflow-y-auto p-3">
          {query.trim() === '' ? (
            <div className="p-5 flex flex-col gap-4">
              <span className="font-mono text-[11px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
                Quick Suggested Searches
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Thermite', code: 'CASE #2024-ND-8891-HSI', desc: 'Armored Vault Breach & RF Jamming' },
                  { label: 'Dallas Reserve Vault', code: 'COLD CASE #2021-TX-4102', desc: 'Unsolved Thermite Lance Robbery' },
                  { label: 'Digital Arrest', code: 'FIR/2024/0412', desc: 'MDMA Narcotics Courier Pretext' },
                  { label: 'Ghost Vendor', code: 'FIR/2024/0288', desc: 'Procurement Embezzlement & Bullion' },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(item.label)}
                    className="flex flex-col p-3 rounded-xl bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-left transition-all hover:border-[#3B424D] group cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#F3F4F6] font-semibold group-hover:text-white">{item.label}</span>
                      <span className="font-mono text-[10px] text-[#10B981]">{item.code}</span>
                    </div>
                    <span className="text-[11px] text-[#9CA3AF] mt-1">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <ShieldAlert className="w-10 h-10 text-[#6B7280] mb-2" />
              <p className="text-sm font-semibold text-[#F3F4F6]">No matching criminal files found</p>
              <p className="text-xs text-[#6B7280] mt-1">Try searching by keyword, MO tag, or FIR number</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    navigate('/cases');
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] hover:border-[#3B424D] flex items-center justify-between cursor-pointer transition-all"
                >
                  <div className="flex flex-col gap-1 pr-3">
                    <div className="flex items-center gap-2">
                      <Hash className="w-3.5 h-3.5 text-[#10B981]" />
                      <span className="font-mono text-xs text-white font-semibold">{c.caseNumber}</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[#232830] text-[#9CA3AF] border border-[#2A2E35]">
                        {c.status}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#F3F4F6]">{c.title}</span>
                    <span className="text-xs text-[#9CA3AF] line-clamp-1">{c.summary}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
