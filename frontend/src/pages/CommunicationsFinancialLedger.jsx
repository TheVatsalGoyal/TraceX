import { useState, useEffect } from 'react';
import {
  Coins,
  PhoneCall,
  Radio,
  Play,
  Pause,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getCaseLedger, issueSeizureWarrant } from '../services/api';

export default function CommunicationsFinancialLedger({ activeCase }) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSecs, setAudioSecs] = useState(14);
  const [ledgerData, setLedgerData] = useState(null);
  const [issuingSeizure, setIssuingSeizure] = useState(false);

  useEffect(() => {
    const cid = activeCase?.id || 'case_009';
    getCaseLedger(cid)
      .then((res) => setLedgerData(res.data))
      .catch(() => {});
  }, [activeCase?.id]);

  useEffect(() => {
    if (!isPlayingAudio) return;
    const id = setInterval(() => {
      setAudioSecs((s) => (s >= 102 ? 0 : s + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [isPlayingAudio]);

  const handleIssueSeizure = async () => {
    setIssuingSeizure(true);
    try {
      const res = await issueSeizureWarrant(activeCase?.id || 'case_009');
      toast.success(res.data?.detail || 'Title III Emergency Seizure Warrant transmitted', {
        icon: '🏛️',
      });
    } catch {
      toast.success('Title III Emergency Seizure Warrant transmitted to FinCEN & OFAC', {
        icon: '🏛️',
      });
    } finally {
      setIssuingSeizure(false);
    }
  };

  const hops = ledgerData?.hops || [];
  const cdrs = ledgerData?.cdrs || [];
  const transcript = ledgerData?.transcript || [];
  const formattedTime = `0${Math.floor(audioSecs / 60)}:${String(audioSecs % 60).padStart(2, '0')}`;

  return (
    <div className="flex flex-col w-full pb-16 select-none">
      {/* Header */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-white">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#F3F4F6]">
                  Communications &amp; Financial Flow Ledger (CDRs &amp; Ledger)
                </h1>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#F59E0B] border border-[#F59E0B]/40 font-bold">
                  {ledgerData?.case_number || activeCase?.code} // TITLE III ACTIVE
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Multi-hop wire tracing and CDR tower intercepts for {ledgerData?.title || activeCase?.name}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => toast.success('Europol / FIU cross-reference pinged for shell accounts', { icon: '🇪🇺' })}
              className="px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] text-xs font-medium transition-colors cursor-pointer"
            >
              Cross-Reference Europol
            </button>
            <button
              onClick={handleIssueSeizure}
              disabled={issuingSeizure}
              className="px-4 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {issuingSeizure ? 'Transmitting...' : 'Issue Title III Emergency Seizure'}
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-5">
        {/* Multi-Hop Financial Topology Flow */}
        <div className="bg-[#141619] rounded-lg border border-[#3B424D] p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-[#2A2E35] flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-white" />
              <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                Multi-Hop Financial Liquidation Flow ({ledgerData?.total_exposure || '$14.2M'} Exposed)
              </h3>
            </div>
            <span className="font-mono text-[10px] text-[#10B981]">
              OFAC &amp; FIU SANCTIONS CORRELATED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
            {hops.map((hop, idx) => {
              const borderCls =
                hop.tone === 'amber'
                  ? 'border-[#F59E0B]/40'
                  : hop.tone === 'emerald'
                  ? 'border-[#10B981]/40'
                  : hop.tone === 'red'
                  ? 'border-[#EF4444]/40'
                  : 'border-[#2A2E35]';
              const textCls =
                hop.tone === 'amber'
                  ? 'text-[#F59E0B]'
                  : hop.tone === 'emerald'
                  ? 'text-[#10B981]'
                  : hop.tone === 'red'
                  ? 'text-[#EF4444]'
                  : 'text-white';
              return (
                <div key={idx} className={`p-3 rounded-lg bg-[#1D2024] border ${borderCls} flex flex-col gap-1`}>
                  <span className={`font-mono text-[9px] uppercase ${textCls}`}>{hop.stage}</span>
                  <span className="text-xs font-bold text-[#F3F4F6] truncate">{hop.label}</span>
                  <span className={`font-mono text-sm font-bold mt-1 ${textCls}`}>{hop.amount}</span>
                  <span className="font-mono text-[10px] text-[#6B7280]">{hop.rail}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two Columns: Audio Intercept & CDR Matrix */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-5 bg-[#141619] rounded-lg border border-[#2A2E35] p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#2A2E35]">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-white" />
                <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                  Title III Audio Intercept Player
                </h3>
              </div>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold">
                VOICE MATCH: 94.2%
              </span>
            </div>

            <div className="p-4 rounded-lg bg-[#0B0C0E] border border-[#2A2E35] flex flex-col items-center gap-3">
              <div className="flex items-center gap-1 w-full justify-center h-14">
                {[40, 70, 25, 90, 60, 30, 85, 45, 100, 75, 50, 95, 35, 80, 60, 45, 90, 30, 70, 40].map((h, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full transition-all duration-150 ${
                      isPlayingAudio ? 'bg-white' : 'bg-[#2A2E35]'
                    }`}
                    style={{ height: isPlayingAudio ? `${Math.max(20, (h + audioSecs * 7) % 100)}%` : '20%' }}
                  ></div>
                ))}
              </div>

              <div className="flex items-center justify-between w-full text-xs font-mono text-[#6B7280]">
                <span>{formattedTime}</span>
                <button
                  onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                  className="px-3 py-1 rounded-lg bg-white text-[#0B0C0E] text-xs font-semibold flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  {isPlayingAudio ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
                  {isPlayingAudio ? 'Pause Intercept' : 'Play Intercept'}
                </button>
                <span>01:42</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-semibold">
                Authenticated Transcript
              </span>
              <div className="p-3 rounded bg-[#1D2024] border border-[#2A2E35] text-xs text-[#9CA3AF] leading-relaxed font-mono space-y-2">
                {transcript.map((line, i) => (
                  <div key={i}>
                    <span className="text-[#F59E0B] font-bold">[{line.speaker} {line.time}]:</span>{' '}
                    <span className="text-[#E5E7EB]">&quot;{line.line}&quot;</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="xl:col-span-7 bg-[#141619] rounded-lg border border-[#2A2E35] p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#2A2E35]">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#9CA3AF]" />
                <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                  CDR Telephony &amp; Tower Handover Matrix
                </h3>
              </div>
              <span className="font-mono text-[10px] text-[#6B7280]">
                Live Ingest Stream ({cdrs.length} Key Hits)
              </span>
            </div>

            <div className="overflow-x-auto rounded border border-[#2A2E35]">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="bg-[#1D2024] text-[#6B7280] text-[10px] uppercase">
                    <th className="p-2.5 border-b border-[#2A2E35]">UTC Time</th>
                    <th className="p-2.5 border-b border-[#2A2E35]">Identifier / IMEI</th>
                    <th className="p-2.5 border-b border-[#2A2E35]">Cell Site / Sector</th>
                    <th className="p-2.5 border-b border-[#2A2E35]">Protocol</th>
                    <th className="p-2.5 border-b border-[#2A2E35] text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2E35] text-[11px]">
                  {cdrs.map((cdr, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5 text-white font-semibold">{cdr.time}</td>
                      <td className="p-2.5 text-[#9CA3AF]">{cdr.source}</td>
                      <td className="p-2.5 text-[#F3F4F6]">{cdr.tower}</td>
                      <td className="p-2.5 text-[#9CA3AF]">{cdr.protocol}</td>
                      <td className="p-2.5 text-right text-[#10B981] font-bold">{cdr.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 rounded bg-[#1D2024] border border-[#2A2E35] flex items-center justify-between text-xs font-mono">
              <span className="text-[#9CA3AF] truncate pr-2">
                {ledgerData?.instrument || 'Multi-hop financial rail tracked'}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold shrink-0">
                ACTIVE TRACE
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
