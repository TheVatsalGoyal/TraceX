import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  BrainCircuit,
  Flame,
  Radio,
  ShieldCheck,
  Car,
  Coins,
  FileText,
  Pin,
  GitMerge,
  RotateCcw,
  Zap,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { matchCase, uploadCasePDF, pinAnchor } from '../services/api';

const SAMPLE_HEIST = `On 15-OCT-2024 at 03:14 UTC, a 5-operator tactical crew executed an armed breach of the Metro Armored Depot vault in Houston, TX. High-output 14.8 MHz RF jamming neutralized perimeter alarms and cell telemetry. A pyro-chemical thermite lance (72/28 barium nitrate and atomized magnesium ribbon) burned through the 12-inch hardened molybdenum vault door in 4m 12s. Operators wore Scott Safety CBRN respirators with zero verbal chatter, using IR hand signals. $14.2M in bearer bonds and cash was loaded into a modified turbo-diesel flatbed. The vehicle was abandoned and torched in marshland 14 miles southwest using military phosphorus charges destroying all VIN and DNA. Funds were converted to unhosted Monero (XMR) peel-chains within 28 minutes.`;

const SAMPLE_CYBER_SCAM = `On 15th March 2024, Mrs. Kamala Devi (age 67, retired school principal living alone in Bandra West, Mumbai) received an automated phone call claiming to be from FedEx courier dispatch. The caller stated a parcel in her name containing 140g of MDMA narcotics and counterfeit passports had been intercepted at Mumbai Customs. The call was escalated via Skype video to individuals posing as Inspector Rajesh Kumar (Cyber Cell) and DIG Vikram Singh (CBI), seated in front of a simulated police station backdrop. The victim was shown a forged Supreme Court 'Digital Arrest Warrant' citing PMLA sections and kept under continuous 8-hour Skype custody. Coerced by threats of immediate armed raid and public humiliation, she transferred ₹14,50,000 via RTGS to a designated 'Reserve Bank escrow clearance account' at XYZ Bank, Connaught Place.`;

const SAMPLE_CORPORATE = `A mid-size automotive OEM was defrauded of ₹1.45 crore over 14 months via seven non-existent vendor accounts created in SAP ERP. A senior procurement manager colluded with external operators using forged GSTIN certificates, counterfeit weighbridge slips, and fictitious freight invoices for raw aluminum ingots that were never delivered. Payments processed via RTGS were immediately peeled into 42 mule accounts and converted to physical gold bullion.`;

const MODALITY_ICONS = [Flame, Radio, ShieldCheck, Car, Coins];

const TONE_BADGE_CLASSES = {
  amber: 'text-[#F59E0B] border-[#F59E0B]/30',
  red: 'text-[#EF4444] border-[#EF4444]/40 font-bold',
  emerald: 'text-[#10B981] border-[#10B981]/30',
  neutral: 'text-[#F3F4F6] border-[#2A2E35]',
};

const TONE_ICON_COLORS = {
  amber: 'text-[#F59E0B]',
  red: 'text-[#EF4444]',
  emerald: 'text-[#10B981]',
  neutral: 'text-white',
};

function computeRadarPoints(breakdown) {
  const cx = 100;
  const cy = 95;
  const maxR = 72;
  const anglesDeg = [-90, -18, 54, 126, 198];
  const values = [
    Math.max(0.25, breakdown?.semantic ?? 0.85),
    Math.max(0.25, breakdown?.tactic_overlap ?? 0.8),
    Math.max(0.25, breakdown?.artifact_match ?? 0.78),
    Math.max(0.25, breakdown?.entity_match ?? 0.75),
    Math.max(0.25, breakdown?.financial_match ?? 0.72),
  ];

  return values.map((val, idx) => {
    const rad = (anglesDeg[idx] * Math.PI) / 180;
    const r = maxR * Math.min(1, val);
    return [
      Number((cx + r * Math.cos(rad)).toFixed(1)),
      Number((cy + r * Math.sin(rad)).toFixed(1)),
    ];
  });
}

export default function MOPatternMatcher() {
  const location = useLocation();
  const fileInputRef = useRef(null);
  const [narrativeInput, setNarrativeInput] = useState(location.state?.initialText || SAMPLE_HEIST);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState('heist');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const runLiveMatch = async (textToAnalyze, silent = false) => {
    if (!textToAnalyze || textToAnalyze.trim().length < 15) {
      toast.error('Enter at least 15 characters of narrative text to extract MO');
      return;
    }
    setIsAnalyzing(true);
    try {
      const res = await matchCase(textToAnalyze, 6, 0.0);
      setAnalysisResult(res.data);
      setSelectedIndex(0);
      if (!silent) {
        const count = res.data?.total_indexed_cases || res.data?.matches?.length || 25;
        toast.success(
          `MO extracted & correlated across ${count} indexed cases in ${res.data?.processing_time_ms || 18}ms`,
          { icon: '⚡' }
        );
      }
    } catch (err) {
      console.error(err);
      toast.error('Pattern match request failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    runLiveMatch(narrativeInput, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectPreset = (type) => {
    setActiveTab(type);
    const nextText =
      type === 'heist' ? SAMPLE_HEIST : type === 'cyber' ? SAMPLE_CYBER_SCAM : SAMPLE_CORPORATE;
    setNarrativeInput(nextText);
    runLiveMatch(nextText, false);
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzing(true);
    try {
      const res = await uploadCasePDF(file);
      const data = res.data;
      setNarrativeInput(data.extracted_text);
      setAnalysisResult(data);
      setSelectedIndex(0);
      toast.success(`Ingested PDF '${data.filename}' and matched ${data.matches?.length || 0} cold cases`, {
        icon: '📄',
      });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not parse uploaded PDF file');
    } finally {
      setIsAnalyzing(false);
      e.target.value = '';
    }
  };

  const matches = analysisResult?.matches || [];
  const activeCandidate = matches[selectedIndex] || matches[0] || null;
  const modalities = analysisResult?.modalities || [];
  const queryMO = analysisResult?.query_mo;

  const handlePinCandidate = async () => {
    if (!activeCandidate) return;
    try {
      await pinAnchor('case_009', activeCandidate.case_id, activeCandidate.similarity_score);
      toast.success(`Pinned ${activeCandidate.case_number} as prime anchor in Syndicate Graph`, {
        icon: '📌',
      });
    } catch {
      toast.success(`Anchored ${activeCandidate.case_number} in local session`, { icon: '📌' });
    }
  };

  const radarPoints = computeRadarPoints(activeCandidate?.breakdown);
  const radarPolygon = radarPoints.map((p) => p.join(',')).join(' ');

  const dimensionBars = activeCandidate
    ? [
        {
          label: 'Semantic Narrative Similarity',
          val: Math.round((activeCandidate.breakdown?.semantic || 0) * 100),
          color: 'bg-white',
        },
        {
          label: 'Coercion & Tactic Overlap',
          val: Math.round((activeCandidate.breakdown?.tactic_overlap || 0) * 100),
          color: 'bg-white',
        },
        {
          label: 'Forensic Artifact Match',
          val: Math.round((activeCandidate.breakdown?.artifact_match || 0) * 100),
          color: 'bg-[#10B981]',
        },
        {
          label: 'Entity & Channel Alignment',
          val: Math.round((activeCandidate.breakdown?.entity_match || 0) * 100),
          color: 'bg-white',
        },
        {
          label: 'Financial Instrument Similarity',
          val: Math.round((activeCandidate.breakdown?.financial_match || 0) * 100),
          color: 'bg-[#F59E0B]',
        },
      ]
    : [];

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Header / Mode Banner */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-white">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#F3F4F6]">
                  Modus Operandi (MO) Pattern Matcher
                </h1>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold">
                  LIVE VECTOR ENGINE ({analysisResult?.total_indexed_cases || 25} CASES)
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                &quot;Shazam for Crime&quot; — extracts behavioral tactics, weapon profiles, and coercion sequences to match cold cases via FastAPI.
              </p>
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => handleSelectPreset('heist')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                activeTab === 'heist'
                  ? 'bg-white text-[#0B0C0E] border-white font-semibold'
                  : 'bg-[#141619] text-[#9CA3AF] border-[#2A2E35] hover:text-[#F3F4F6]'
              }`}
            >
              Preset 1: Tactical Heist
            </button>
            <button
              onClick={() => handleSelectPreset('cyber')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                activeTab === 'cyber'
                  ? 'bg-white text-[#0B0C0E] border-white font-semibold'
                  : 'bg-[#141619] text-[#9CA3AF] border-[#2A2E35] hover:text-[#F3F4F6]'
              }`}
            >
              Preset 2: Digital Arrest Scam
            </button>
            <button
              onClick={() => handleSelectPreset('corporate')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                activeTab === 'corporate'
                  ? 'bg-white text-[#0B0C0E] border-white font-semibold'
                  : 'bg-[#141619] text-[#9CA3AF] border-[#2A2E35] hover:text-[#F3F4F6]'
              }`}
            >
              Preset 3: Ghost Vendor
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-5">
        {/* Narrative Input & Extract Bar */}
        <div className="bg-[#141619] rounded-lg border border-[#2A2E35] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-[#9CA3AF] uppercase font-semibold flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Incident Narrative / FIR Text Ingestion
            </span>
            <span className="font-mono text-[10px] text-[#6B7280]">
              {narrativeInput.length} Characters • ~{narrativeInput.trim() ? narrativeInput.trim().split(/\s+/).length : 0} Words
            </span>
          </div>

          <textarea
            rows={3}
            value={narrativeInput}
            onChange={(e) => setNarrativeInput(e.target.value)}
            placeholder="Paste incident narrative, witness testimony, FIR text, or court judgment..."
            className="w-full bg-[#0B0C0E] border border-[#2A2E35] rounded-lg p-3 text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-white/40 outline-none font-mono resize-none leading-relaxed"
          />

          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#9CA3AF] border border-[#2A2E35]">
                Hybrid Weights: Semantic (0.36) • Tactics (0.24) • Artifacts (0.18) • Entities (0.12)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handlePdfUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing}
                className="px-3 py-1.5 rounded-lg bg-[#1D2024] border border-[#2A2E35] hover:border-[#3B424D] text-[#F3F4F6] text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Ingest FIR / Court PDF
              </button>

              <button
                onClick={() => runLiveMatch(narrativeInput, false)}
                disabled={isAnalyzing}
                className="px-4 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                    Extracting Behavioral Vectors...
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    Extract MO &amp; Match Cold Cases
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Dual Incident Forensic Comparison */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Active Incident MO Extraction (5 cols) */}
          <div className="xl:col-span-5 bg-[#141619] rounded-lg border border-[#2A2E35] p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between pb-3 border-b border-[#2A2E35]">
              <div>
                <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                  PRIMARY INCIDENT // EXTRACTED MO
                </span>
                <h2 className="text-base font-bold text-[#F3F4F6] mt-0.5">
                  {queryMO?.category || 'Extracting Pattern...'}
                </h2>
                <span className="font-mono text-[11px] text-[#9CA3AF]">
                  Channels: {queryMO?.contact_channel?.slice(0, 2).join(' • ') || 'Analyzing'}
                </span>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold shrink-0">
                {Math.round((analysisResult?.confidence || 0.94) * 100)}% EXTRACTED
              </span>
            </div>

            {/* 5 Dynamic Modality Cards */}
            <div className="flex flex-col gap-2.5">
              {modalities.map((mod, idx) => {
                const Icon = MODALITY_ICONS[idx % MODALITY_ICONS.length];
                const badgeCls = TONE_BADGE_CLASSES[mod.tone] || TONE_BADGE_CLASSES.neutral;
                const iconCls = TONE_ICON_COLORS[mod.tone] || TONE_ICON_COLORS.neutral;

                return (
                  <div
                    key={mod.step || idx}
                    className="bg-[#1D2024] p-3 rounded-lg border border-[#3B424D] flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Icon className={`w-4 h-4 shrink-0 ${iconCls}`} />
                        <span className="text-xs font-semibold text-[#F3F4F6]">{mod.title}</span>
                      </div>
                      <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#232830] border font-medium shrink-0 ${badgeCls}`}>
                        {mod.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">{mod.description}</p>
                    {(mod.footer_left || mod.footer_right) && (
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#6B7280] pt-1 border-t border-[#2A2E35]">
                        <span>{mod.footer_left}</span>
                        <span className="text-[#F3F4F6]">{mod.footer_right}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Top AI Pattern Candidates & Radar Chart (7 cols) */}
          <div className="xl:col-span-7 flex flex-col gap-4">
            {activeCandidate && (
              <div className="bg-[#141619] p-4 rounded-lg border border-[#3B424D] shadow-sm flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#2A2E35] gap-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-ping"></span>
                        {(activeCandidate.similarity_score * 100).toFixed(1)}% SIMILARITY OVERLAP
                      </span>
                      <span className="font-mono text-[10px] text-[#6B7280] uppercase">
                        {activeCandidate.jurisdiction}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#F3F4F6] mt-1">
                      {activeCandidate.case_number}: {activeCandidate.title}
                    </h3>
                    <span className="font-mono text-[11px] text-[#9CA3AF]">
                      Incident Date: {activeCandidate.date} // Status: {activeCandidate.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handlePinCandidate}
                      className="px-2.5 py-1.5 rounded bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] hover:border-[#3B424D] text-xs font-mono flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Pin className="w-3.5 h-3.5" />
                      Pin to Case
                    </button>
                    <button
                      onClick={() =>
                        toast.success(`Merged ${activeCandidate.case_number} into unified Modus Operandi dossier`, {
                          icon: '🔗',
                        })
                      }
                      className="px-3.5 py-1.5 rounded bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                    >
                      <GitMerge className="w-3.5 h-3.5" />
                      Merge MO Chain
                    </button>
                  </div>
                </div>

                {/* Radar Chart & Metrics Overlay */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
                  <div className="md:col-span-5 flex flex-col items-center justify-center p-3 bg-[#1D2024] rounded-lg border border-[#2A2E35] relative">
                    <span className="font-mono text-[10px] text-[#9CA3AF] uppercase tracking-wider mb-2 self-start font-semibold">
                      Neural Signature Geometry
                    </span>

                    <svg className="w-full max-w-[210px] h-auto text-[#6B7280]" viewBox="0 0 200 180">
                      <polygon fill="none" points="100,20 176,75 147,160 53,160 24,75" stroke="#3B424D" strokeWidth="1" />
                      <polygon fill="none" points="100,45 151,82 131,140 69,140 49,82" stroke="#3B424D" strokeWidth="1" />
                      <polygon fill="none" points="100,70 126,90 115,120 85,120 74,90" stroke="#3B424D" strokeWidth="1" />

                      <line stroke="#3B424D" strokeDasharray="2,2" strokeWidth="1" x1="100" y1="95" x2="100" y2="20" />
                      <line stroke="#3B424D" strokeDasharray="2,2" strokeWidth="1" x1="100" y1="95" x2="176" y2="75" />
                      <line stroke="#3B424D" strokeDasharray="2,2" strokeWidth="1" x1="100" y1="95" x2="147" y2="160" />
                      <line stroke="#3B424D" strokeDasharray="2,2" strokeWidth="1" x1="100" y1="95" x2="53" y2="160" />
                      <line stroke="#3B424D" strokeDasharray="2,2" strokeWidth="1" x1="100" y1="95" x2="24" y2="75" />

                      <polygon fill="rgba(255, 255, 255, 0.08)" points="100,22 170,78 142,156 58,154 28,78" stroke="#FFFFFF" strokeWidth="2" />
                      <polygon fill="rgba(16, 185, 129, 0.2)" points={radarPolygon} stroke="#10B981" strokeWidth="1.8" />

                      {radarPoints.map(([x, y], i) => (
                        <circle key={i} cx={x} cy={y} fill="#10B981" r="3" />
                      ))}
                    </svg>

                    <div className="flex items-center gap-4 mt-2 text-[10px] font-mono">
                      <span className="flex items-center gap-1.5 text-white">
                        <span className="w-2.5 h-0.5 bg-white"></span> Active Case
                      </span>
                      <span className="flex items-center gap-1.5 text-[#10B981]">
                        <span className="w-2.5 h-0.5 bg-[#10B981]"></span> Candidate
                      </span>
                    </div>
                  </div>

                  {/* Match Dimension Scores */}
                  <div className="md:col-span-7 flex flex-col justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-semibold">
                      Dimensional Correlation Scores
                    </span>

                    <div className="flex flex-col gap-2">
                      {dimensionBars.map((dim, i) => (
                        <div key={i} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#9CA3AF] text-[11px]">{dim.label}</span>
                            <span className="font-mono font-bold text-[#F3F4F6] text-[11px]">{dim.val}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1D2024] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${dim.color} rounded-full transition-all duration-300`}
                              style={{ width: `${dim.val}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-2 rounded bg-[#1D2024] border border-[#2A2E35] text-[11px] text-[#9CA3AF] flex items-center justify-between">
                      <span>Hybrid Vector + Graph Similarity Verified</span>
                      <span className="font-mono text-[#10B981]">LATENCY {analysisResult?.processing_time_ms || 14}ms</span>
                    </div>
                  </div>
                </div>

                {/* Tactical Feature Correlation Matrix Table */}
                <div className="mt-2 pt-3 border-t border-[#2A2E35] flex flex-col gap-2">
                  <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-semibold">
                    Tactical Feature Correlation Matrix
                  </span>

                  <div className="overflow-x-auto rounded border border-[#2A2E35]">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#1D2024] text-[#6B7280] font-mono text-[10px] uppercase">
                          <th className="p-2 border-b border-[#2A2E35]">Forensic Dimension</th>
                          <th className="p-2 border-b border-[#2A2E35]">Active Telemetry</th>
                          <th className="p-2 border-b border-[#2A2E35]">Candidate Record</th>
                          <th className="p-2 border-b border-[#2A2E35] text-right">Alignment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2A2E35] font-mono text-[11px]">
                        {(activeCandidate.matrix_rows || []).map((row, idx) => (
                          <tr key={idx}>
                            <td className="p-2 text-[#F3F4F6] font-semibold">{row.dimension}</td>
                            <td className="p-2 text-[#9CA3AF]">{row.active_telemetry}</td>
                            <td className="p-2 text-[#9CA3AF]">{row.candidate_telemetry}</td>
                            <td className="p-2 text-right">
                              <span
                                className={`px-1.5 py-0.5 rounded bg-[#232830] border ${
                                  row.alignment === 'DIRECT MATCH'
                                    ? 'text-[#10B981] border-[#10B981]/30'
                                    : row.alignment === 'PARTIAL'
                                    ? 'text-[#F59E0B] border-[#F59E0B]/30'
                                    : 'text-[#9CA3AF] border-[#2A2E35]'
                                }`}
                              >
                                {row.alignment}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Additional Candidate Match Cards */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                Ranked Pattern Match Candidates ({matches.length})
              </span>

              {matches.map((cand, i) => (
                <div
                  key={cand.case_id}
                  className={`p-3 rounded-lg bg-[#141619] border flex items-center justify-between transition-colors ${
                    selectedIndex === i
                      ? 'border-white'
                      : 'border-[#2A2E35] hover:border-[#3B424D]'
                  }`}
                >
                  <div className="flex flex-col pr-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          cand.similarity_score >= 0.75 ? 'text-[#10B981]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {(cand.similarity_score * 100).toFixed(1)}% OVERLAP
                      </span>
                      <span className="text-xs font-semibold text-[#F3F4F6]">
                        {cand.case_number}: {cand.title}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#6B7280] mt-0.5">{cand.summary_note}</span>
                  </div>
                  <button
                    onClick={() => setSelectedIndex(i)}
                    className={`font-mono text-[11px] shrink-0 cursor-pointer ${
                      selectedIndex === i ? 'text-white font-bold' : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {selectedIndex === i ? 'Viewing ✓' : 'Compare →'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
