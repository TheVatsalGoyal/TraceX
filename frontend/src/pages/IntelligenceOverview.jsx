import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOverview } from '../services/api';
import { 
  FileText, 
  Share2, 
  Plus, 
  SlidersHorizontal, 
  Eye, 
  GitMerge, 
  Radio, 
  Car, 
  Globe2, 
  ArrowRight, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  UserCheck,
  Building,
  Key,
  Layers,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function IntelligenceOverview({ activeCase }) {
  const navigate = useNavigate();
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [evidenceText, setEvidenceText] = useState('');
  const [overviewData, setOverviewData] = useState(null);

  useEffect(() => {
    const cid = activeCase?.id || 'case_009';
    getOverview(cid)
      .then((res) => setOverviewData(res.data))
      .catch(() => {});
  }, [activeCase?.id]);

  const topMatch = overviewData?.top_matches?.[0];

  const handleLogEvidence = (e) => {
    e.preventDefault();
    if (!evidenceText.trim()) return;
    toast.success('Evidence payload ingested and queued for MO extraction', {
      icon: '🛡️',
    });
    setEvidenceModalOpen(false);
    navigate('/mo-matcher', { state: { initialText: evidenceText } });
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Case Operational Banner Header */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-lg font-bold text-[#F3F4F6] tracking-tight">
                {activeCase?.name || 'OP BLACK SKY'} // Case Workspace
              </h1>
              <span className="px-2.5 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#232830] text-[#F59E0B] border border-[#F59E0B]/40">
                ACTIVE INVESTIGATION
              </span>
              <span className="font-mono text-[11px] text-[#9CA3AF]">
                {activeCase?.code || '#2024-ND-8891-HSI'}
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-1">
              Cross-jurisdiction wire fraud, automated armored robbery syndicate, and illicit crypto peeling chains.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button 
              onClick={() => navigate('/cases')}
              className="px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#9CA3AF]" />
              Filter Cases
            </button>
            <button 
              onClick={() => navigate('/dossier')}
              className="px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5 text-[#9CA3AF]" />
              Export Dossier
            </button>
            <button 
              onClick={() => setEvidenceModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Log New Evidence
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-4">
        {/* KPI Operational Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="p-4 rounded-lg bg-[#141619] border border-[#2A2E35] flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#6B7280]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                Active Leads
              </span>
              <FileText className="w-4 h-4 text-[#9CA3AF]" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl text-[#F3F4F6] font-bold">
                {overviewData?.metrics?.active_leads ?? 18}
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#232830] text-[#F3F4F6] border border-[#2A2E35] font-medium">
                {overviewData?.metrics?.total_indexed_cases ?? 25} indexed
              </span>
            </div>
            <span className="text-[11px] text-[#6B7280]">Cross-correlated against 6 state repos</span>
          </div>

          <div className="p-4 rounded-lg bg-[#141619] border border-[#2A2E35] flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#6B7280]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                High Confidence Overlaps
              </span>
              <Layers className="w-4 h-4 text-[#9CA3AF]" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl text-[#F3F4F6] font-bold">
                {overviewData?.metrics?.high_confidence_overlaps ?? 7}
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-semibold">
                {overviewData?.metrics?.linked_syndicates ?? 6} syndicates
              </span>
            </div>
            <span className="text-[11px] text-[#6B7280]">Matching forensic & vehicle profiles</span>
          </div>

          <div className="p-4 rounded-lg bg-[#141619] border border-[#2A2E35] flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#6B7280]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                Persons Under Watch
              </span>
              <UserCheck className="w-4 h-4 text-[#9CA3AF]" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl text-[#F3F4F6] font-bold">5</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#232830] text-[#EF4444] border border-[#EF4444]/40 font-semibold">
                2 Active Warrants
              </span>
            </div>
            <span className="text-[11px] text-[#6B7280]">Austin, DFW & Belgrade corridors</span>
          </div>

          <div className="p-4 rounded-lg bg-[#141619] border border-[#2A2E35] flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#6B7280]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                Flagged Financials
              </span>
              <Key className="w-4 h-4 text-[#9CA3AF]" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl text-[#F3F4F6] font-bold">$420k</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#232830] text-[#F59E0B] border border-[#F59E0B]/40 font-semibold">
                USDT In Transit
              </span>
            </div>
            <span className="text-[11px] text-[#6B7280]">FinCEN & DEA cross-alert active</span>
          </div>
        </div>

        {/* Executive Case Overlap Banner ("Shazam for Crime" instant hit!) */}
        <div className="rounded-lg bg-[#141619] border border-[#3B424D] p-5 flex flex-col gap-3 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-mono text-[10px] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping"></span>
                PRIMARY MATCH // {topMatch ? `${(topMatch.similarity_score * 100).toFixed(1)}%` : '94.2%'} CONFIDENCE
              </span>
              <span className="font-mono text-[10px] text-[#6B7280]">
                {topMatch ? `Correlated: ${topMatch.case_number}` : 'Lead ID #LEAD-8891-TX'}
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#6B7280]">
              Latency {overviewData?.metrics?.avg_match_latency_ms ?? 18}ms // Live SQLite Index
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="text-base font-bold text-[#F3F4F6]">
              {topMatch
                ? `Case Overlap: ${activeCase?.name || 'Active Case'} ↔ ${topMatch.title}`
                : 'Case Overlap: Metro Armored Heist & 2021 Dallas Depot Vault'}
            </h2>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              {topMatch
                ? `${topMatch.summary_note} Jurisdictional span: ${topMatch.jurisdiction} (${topMatch.date}).`
                : 'Automated behavioral pattern matching identified near-identical physical breach signatures (Mg-ribbon thermite cutter), 14.8 MHz localized RF jamming, and co-located getaway vehicle (Ford F-450 SuperDuty, Black) across both incidents.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-lg bg-[#1D2024] border border-[#2A2E35] text-xs">
            <div className="flex flex-col">
              <span className="font-mono text-[9px] text-[#6B7280] uppercase">Jurisdictions</span>
              <span className="text-xs text-[#F3F4F6] font-medium mt-0.5">FBI Dallas / HSI New York</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-[9px] text-[#6B7280] uppercase">Corroborating Evidence</span>
              <span className="text-xs text-[#F3F4F6] font-medium mt-0.5">RF Jammer (14.8 MHz) + Thermite Lance</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-[9px] text-[#6B7280] uppercase">Key Suspect Link</span>
              <span className="text-xs text-[#F3F4F6] font-medium mt-0.5">Klaus Mercer (The Architect)</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#2A2E35] flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigate('/mo-matcher')}
                className="px-3.5 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Eye className="w-3.5 h-3.5" />
                Review Match Details
              </button>
              <button 
                onClick={() => {
                  toast.success('Case files linked under Syndicate Cluster #KM-2024', { icon: '🔗' });
                }}
                className="px-3.5 py-1.5 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <GitMerge className="w-3.5 h-3.5 text-[#9CA3AF]" />
                Merge Case Files
              </button>
            </div>
            <button 
              onClick={() => toast('Lead acknowledged and marked reviewed', { icon: '✓' })}
              className="text-[#6B7280] hover:text-[#F3F4F6] text-xs transition-colors"
            >
              Dismiss Lead
            </button>
          </div>
        </div>

        {/* Two-Column Intelligence Feeds */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left Column: Active Case Leads Feed (7 cols) */}
          <div className="xl:col-span-7 flex flex-col gap-3">
            <div className="rounded-lg bg-[#141619] border border-[#2A2E35] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[#9CA3AF]" />
                  <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                    Active Case Leads & Evidence Intercepts
                  </h3>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#9CA3AF] border border-[#2A2E35] font-medium">
                  Showing 3 of 18 items
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {/* Lead 1 */}
                <div className="p-3.5 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex flex-col gap-2 hover:border-[#3B424D] transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#232830] text-[#F59E0B] border border-[#F59E0B]/40 font-mono text-[10px] font-semibold">
                        FINANCIAL
                      </span>
                      <span className="text-xs font-semibold text-[#F3F4F6]">
                        Rapid $420,000 USDT Peel Chain Dispersion
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#6B7280]">35m ago</span>
                  </div>
                  <p className="text-xs text-[#9CA3AF]">
                    Funds originated from known extortion pool and fragmented into 6 unhosted wallets within 4 minutes. Central hub correlates with alias <span className="font-mono text-[#F3F4F6] font-semibold">Viper_9</span>.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#2A2E35]">
                    <span className="font-mono text-[10px] text-[#6B7280]">
                      HUB: 0x44F9...A39E // Tornado.Cash Trace Active
                    </span>
                    <button 
                      onClick={() => navigate('/link-analysis')}
                      className="text-[#F3F4F6] hover:underline font-mono text-[11px] flex items-center gap-0.5"
                    >
                      Inspect Ledger <ArrowRight className="w-3 h-3 ml-0.5" />
                    </button>
                  </div>
                </div>

                {/* Lead 2 */}
                <div className="p-3.5 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex flex-col gap-2 hover:border-[#3B424D] transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#232830] text-[#F3F4F6] border border-[#2A2E35] font-mono text-[10px] font-semibold">
                        ANPR CAM
                      </span>
                      <span className="text-xs font-semibold text-[#F3F4F6]">
                        Gantry Hit: 2022 Dodge Charger // Tag TX-882-JQK
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#6B7280]">1h ago</span>
                  </div>
                  <p className="text-xs text-[#9CA3AF]">
                    Camera #TX-DOT-810 logged suspect vehicle traveling northbound at I-35 Mile Marker 248.4 (Austin Corridor). Correlates with associate Devon Starks.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#2A2E35]">
                    <span className="font-mono text-[10px] text-[#6B7280]">
                      Direction: Northbound // Speed: 74 MPH
                    </span>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => navigate('/timeline')}
                        className="text-[#F3F4F6] hover:underline font-mono text-[11px] flex items-center gap-0.5"
                      >
                        Timeline Hit <ArrowRight className="w-3 h-3 ml-0.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Lead 3 */}
                <div className="p-3.5 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex flex-col gap-2 hover:border-[#3B424D] transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#232830] text-[#EF4444] border border-[#EF4444]/40 font-mono text-[10px] font-semibold">
                        BORDER NOTICE
                      </span>
                      <span className="text-xs font-semibold text-[#F3F4F6]">
                        Europol Red Notice: Kiril Voronov Co-Traveler Alert
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#6B7280]">3h ago</span>
                  </div>
                  <p className="text-xs text-[#9CA3AF]">
                    Boarding manifest match on flight LH-1190 from Zurich to Belgrade. Passenger booked with second passport alias 'Konstantin V.'.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#2A2E35]">
                    <span className="font-mono text-[10px] text-[#6B7280]">
                      Target Status: In Transit // Intercept Alert Lodged
                    </span>
                    <button 
                      onClick={() => navigate('/dossier')}
                      className="text-[#F3F4F6] hover:underline font-mono text-[11px] flex items-center gap-0.5"
                    >
                      View in Dossier <ArrowRight className="w-3 h-3 ml-0.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Persons of Interest & Audit Log (5 cols) */}
          <div className="xl:col-span-5 flex flex-col gap-3">
            {/* Persons of Interest Watchlist */}
            <div className="rounded-lg bg-[#141619] border border-[#2A2E35] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#9CA3AF]" />
                  <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                    Persons of Interest
                  </h3>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#9CA3AF] border border-[#2A2E35] font-medium">
                  4 Active Targets
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {[
                  { initials: 'KM', name: 'Klaus Mercer', role: 'The Architect • DFW Metroplex', status: 'WARRANT', statusColor: 'text-[#EF4444] border-[#EF4444]/40', firs: '6 FIRs', time: '28m ago' },
                  { initials: 'KV', name: 'Kiril Voronov', role: 'Breach Specialist • Belgrade (BEG)', status: 'RED NOTICE', statusColor: 'text-[#EF4444] border-[#EF4444]/40', firs: '4 FIRs', time: '3h ago' },
                  { initials: 'ER', name: 'Elena Ramos', role: 'Viper_9 • Austin, TX', status: 'MONITORED', statusColor: 'text-[#F59E0B] border-[#F59E0B]/40', firs: '3 FIRs', time: '4h ago' },
                  { initials: 'DS', name: 'Devon Starks', role: 'Straw Purchaser • San Antonio, TX', status: 'ASSOCIATE', statusColor: 'text-[#F3F4F6] border-[#2A2E35]', firs: '2 FIRs', time: '1d ago' },
                ].map((person, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-between hover:border-[#3B424D] transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#232830] border border-[#2A2E35] flex items-center justify-center font-bold text-[#F3F4F6] text-xs">
                        {person.initials}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#F3F4F6]">{person.name}</span>
                          <span className={`px-1.5 py-0.2 rounded bg-[#232830] font-mono text-[9px] font-semibold border ${person.statusColor}`}>
                            {person.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#6B7280]">{person.role}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#232830] border border-[#2A2E35] text-[#F3F4F6] font-bold">
                        {person.firs}
                      </span>
                      <span className="font-mono text-[10px] text-[#6B7280]">{person.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Synchronized Investigation Log */}
            <div className="rounded-lg bg-[#141619] border border-[#2A2E35] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#9CA3AF]" />
                  <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                    Investigation Log
                  </h3>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#9CA3AF] border border-[#2A2E35] font-medium">
                  UTC Synchronized
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {(overviewData?.audit_logs?.length
                  ? overviewData.audit_logs.slice(0, 4).map((log) => ({
                      title: log.action.replace(/_/g, ' '),
                      time: (log.timestamp || '').slice(11, 16) + ' UTC',
                      desc: log.details,
                      footer: `Actor: ${log.actor} // SQLite Chain Verified`,
                    }))
                  : [
                      {
                        title: 'CDR Ingest & Cell Tower Correlation',
                        time: '14:02 UTC',
                        desc: '1,842 call records parsed. Burner IMEI-8831 matched cell site tower 902 in Dallas.',
                        footer: 'Verified by SA Vance // SHA256: d41d8cd98f00b204...',
                      },
                      {
                        title: 'Monero Sub-Ledger Cross-Check',
                        time: '13:48 UTC',
                        desc: 'Cryptographic cross-correlation confirmed between Tx 0x41f..89a and cartel shell entity.',
                        footer: 'Cross-agency flag affirmed by Analyst #408',
                      },
                    ]
                ).map((entry, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#F3F4F6]">{entry.title}</span>
                      <span className="font-mono text-[10px] text-[#6B7280]">{entry.time}</span>
                    </div>
                    <p className="text-xs text-[#9CA3AF]">{entry.desc}</p>
                    <span className="font-mono text-[9px] text-[#6B7280] pt-1 border-t border-[#2A2E35]">
                      {entry.footer}
                    </span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => navigate('/timeline')}
                className="w-full py-2 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#9CA3AF] hover:text-[#F3F4F6] font-mono text-[11px] transition-colors text-center mt-1"
              >
                View Full Telemetry & Chain-of-Custody Log
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Log Evidence Modal */}
      {evidenceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#141619] border border-[#3B424D] rounded-xl p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#2A2E35] pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-white" />
                <h3 className="text-sm font-bold text-[#F3F4F6]">Log Incident Narrative / FIR</h3>
              </div>
              <button 
                onClick={() => setEvidenceModalOpen(false)}
                className="text-[#6B7280] hover:text-[#F3F4F6] text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#9CA3AF]">
              Paste new witness testimony, police dispatch log, or FIR narrative. TraceX will immediately extract its behavioral fingerprint (Modus Operandi) and find linked cold cases.
            </p>

            <textarea
              rows={6}
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="Paste incident narrative, FIR text, or court deposition here..."
              className="w-full bg-[#0B0C0E] border border-[#2A2E35] rounded-lg p-3 text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-white/50 outline-none font-mono"
            />

            <div className="flex items-center justify-between pt-2 border-t border-[#2A2E35]">
              <span className="font-mono text-[10px] text-[#6B7280]">
                Cryptographic hashing active
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEvidenceModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#2A2E35] text-xs text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleLogEvidence}
                  className="px-4 py-1.5 rounded-lg bg-white text-[#0B0C0E] font-semibold text-xs hover:bg-neutral-200 transition-colors"
                >
                  Analyze & Match
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
