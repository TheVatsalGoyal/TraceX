import { useState } from 'react';
import { Search, FileText, Zap, Database, Link2, Activity, Clock, ChevronRight, Shield, AlertTriangle, Phone, Brain, Target, Banknote, Fingerprint, MessageSquare, Users, Loader2, Crosshair } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { matchCase, extractMO } from '../services/api';

const SAMPLE_NARRATIVE = `On 15th March 2024, victim Mrs. Kamala Devi (age 67, retired school principal from Vasant Kunj, New Delhi) received a phone call at 10:30 AM from an unknown number (+91-11-4025-XXXX) claiming to be from FedEx courier service. The caller informed her that a parcel in her name had been intercepted at Mumbai Customs containing 500 grams of MDMA narcotics, 3 fake passports, and a cloned credit card. The caller stated an FIR had already been registered against her Aadhaar number.

The call was then transferred to a person impersonating a Mumbai Cyber Crime Cell officer who identified himself as 'Inspector Rajesh Kumar, Badge #MCP-4521.' This person further transferred the call to another individual posing as 'DIG Vikram Singh Rathore, CBI' via Skype video call. The fake CBI officer appeared in a room decorated to resemble a police station with an Indian flag, CBI logo, and stacks of case files.

The victim was shown a forged 'Supreme Court Digital Arrest Warrant' bearing number SC/ARR/2024/4471, with her name, photograph, and Aadhaar number. She was told that under PMLA Section 12, her bank accounts would be frozen and she would face 7 years imprisonment unless she cooperated with a 'verification process.'

Under extreme psychological duress, the victim was instructed to transfer ₹14,50,000 to a 'Reserve Bank Escrow Account' via RTGS to Current Account No. XXXX-XXXX-7891 at XYZ Bank, Connaught Place branch. The victim was kept on continuous Skype video surveillance for 8 hours and was forbidden from contacting family or leaving her house.`;

const statsData = [
  { label: 'Cases in Database', value: '25', icon: Database, color: 'cyan' },
  { label: 'Linked Syndicates', value: '3', icon: Link2, color: 'emerald' },
  { label: 'Active Patterns', value: '7', icon: Activity, color: 'amber' },
  { label: 'Avg Match Time', value: '1.8s', icon: Clock, color: 'purple' },
];

function ScoreGauge({ score, size = 80 }) {
  const percentage = Math.round(score * 100);
  const color = percentage >= 80 ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444';
  const circumference = 2 * Math.PI * 32;
  const filled = (percentage / 100) * circumference;

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 80 80" className="-rotate-90">
        <circle cx="40" cy="40" r="32" fill="none" stroke="#1e293b" strokeWidth="6" />
        <circle
          cx="40" cy="40" r="32" fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - filled}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-bold" style={{ color }}>{percentage}%</span>
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color }) {
  const percentage = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-400 w-16 text-right">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-mono text-slate-300 w-8">{percentage}%</span>
    </div>
  );
}

export default function Dashboard() {
  const [narrative, setNarrative] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedMO, setExtractedMO] = useState(null);
  const [matchResults, setMatchResults] = useState(null);
  const [selectedMatch, setSelectedMatch] = useState(null);

  const handleLoadSample = () => {
    setNarrative(SAMPLE_NARRATIVE);
    setExtractedMO(null);
    setMatchResults(null);
  };

  const handleAnalyze = async () => {
    if (!narrative.trim()) return;
    setIsAnalyzing(true);
    setExtractedMO(null);
    setMatchResults(null);
    await new Promise(r => setTimeout(r, 1500));
    const extraction = await extractMO(narrative);
    setExtractedMO(extraction.data);
    await new Promise(r => setTimeout(r, 1000));
    const matches = await matchCase(narrative);
    setMatchResults(matches.data);
    setIsAnalyzing(false);
  };

  const getSignatureColor = (type) => {
    const colors = {
      pretext: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      artifact: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      channel: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      phrase: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      tactic: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      entity: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      financial: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      target: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      category: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    };
    return colors[type] || colors.category;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statsData.map((stat) => (
          <div key={stat.label} className="glass-card rounded-xl p-4 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-slate-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Case Input Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-8 mb-8 glow-cyan"
      >
        <div className="flex items-center gap-3 mb-2">
          <Crosshair className="w-6 h-6 text-cyan-400" />
          <h2 className="text-2xl font-bold text-white">Analyze Crime Pattern</h2>
        </div>
        <p className="text-slate-400 mb-6 text-sm">
          Paste an incident narrative, FIR text, or court judgment below. TraceX will extract the Modus Operandi and find matching cold cases.
        </p>

        <textarea
          value={narrative}
          onChange={(e) => setNarrative(e.target.value)}
          rows={8}
          className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-slate-200 text-sm leading-relaxed placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/25 resize-none transition-all font-mono"
          placeholder="Paste incident narrative here... e.g., 'On 15th March 2024, the victim received a call from an unknown number claiming to be from FedEx courier service...'"
        />

        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={handleAnalyze}
            disabled={!narrative.trim() || isAnalyzing}
            className="flex items-center gap-2 px-6 py-2.5 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold rounded-lg transition-all text-sm"
          >
            {isAnalyzing ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Pattern...</>
            ) : (
              <><Search className="w-4 h-4" /> Analyze Pattern</>
            )}
          </button>
          <button
            onClick={handleLoadSample}
            className="flex items-center gap-2 px-6 py-2.5 border border-slate-600 text-slate-300 hover:bg-slate-800 hover:border-slate-500 rounded-lg transition-all text-sm"
          >
            <FileText className="w-4 h-4" /> Load Sample Narrative
          </button>
          {narrative && (
            <span className="text-xs text-slate-500 ml-auto">
              {narrative.length} characters · ~{narrative.split(/\s+/).length} words
            </span>
          )}
        </div>
      </motion.div>

      {/* Loading State */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-card rounded-2xl p-12 mb-8 flex flex-col items-center justify-center"
          >
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
              <div className="absolute inset-0 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin"></div>
              <Crosshair className="absolute inset-0 m-auto w-8 h-8 text-cyan-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Scanning Criminal Pattern Database</h3>
            <p className="text-sm text-slate-400">Extracting behavioral signatures and matching against 25 indexed cases...</p>
            <div className="flex gap-6 mt-6 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Brain className="w-3 h-3" /> Extracting MO</span>
              <span className="flex items-center gap-1"><Fingerprint className="w-3 h-3" /> Hashing Signatures</span>
              <span className="flex items-center gap-1"><Target className="w-3 h-3" /> Matching Patterns</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Extracted MO Section */}
      <AnimatePresence>
        {extractedMO && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-8 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Brain className="w-6 h-6 text-cyan-400" />
                <h2 className="text-xl font-bold text-white">Extracted Modus Operandi</h2>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30">
                <span className="text-xs text-cyan-400">Confidence: {Math.round(extractedMO.confidence * 100)}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><Shield className="w-4 h-4 text-cyan-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</span></div>
                <p className="text-sm text-white font-medium">{extractedMO.extracted_mo.category}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-amber-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pretext / Cover Story</span></div>
                <p className="text-sm text-white">{extractedMO.extracted_mo.pretext}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><Target className="w-4 h-4 text-red-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Profile</span></div>
                <p className="text-sm text-white">{extractedMO.extracted_mo.target_profile}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><Phone className="w-4 h-4 text-blue-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Contact Channels</span></div>
                <div className="flex flex-wrap gap-1.5">{extractedMO.extracted_mo.contact_channel.map((ch, i) => (<span key={i} className="text-xs px-2 py-1 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/20">{ch}</span>))}</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><Brain className="w-4 h-4 text-purple-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Psychological Lever</span></div>
                <p className="text-sm text-white">{extractedMO.extracted_mo.psychological_lever}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><Banknote className="w-4 h-4 text-emerald-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Financial Instrument</span></div>
                <p className="text-sm text-white">{extractedMO.extracted_mo.financial_instrument}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-2"><Users className="w-4 h-4 text-orange-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Impersonated Entities</span></div>
                <div className="flex flex-wrap gap-1.5">{extractedMO.extracted_mo.impersonated_entities.map((e, i) => (<span key={i} className="text-xs px-2 py-1 rounded-md bg-orange-500/10 text-orange-300 border border-orange-500/20">{e}</span>))}</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 col-span-1 md:col-span-2">
                <div className="flex items-center gap-2 mb-3"><Zap className="w-4 h-4 text-yellow-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Coercion Sequence (Attack Timeline)</span></div>
                <div className="space-y-2">
                  {extractedMO.extracted_mo.coercion_sequence.map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center"><span className="text-xs text-cyan-400 font-bold">{i + 1}</span></div>
                      <p className="text-sm text-slate-300 pt-0.5">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 col-span-1 md:col-span-2 lg:col-span-3">
                <div className="flex items-center gap-2 mb-3"><Fingerprint className="w-4 h-4 text-red-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Key Artifacts & Evidence</span></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">{extractedMO.extracted_mo.key_artifacts.map((a, i) => (<div key={i} className="flex items-center gap-2 text-sm text-slate-300 bg-red-500/5 rounded-lg px-3 py-2 border border-red-500/10"><div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0"></div>{a}</div>))}</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 col-span-1 md:col-span-2 lg:col-span-3">
                <div className="flex items-center gap-2 mb-3"><MessageSquare className="w-4 h-4 text-emerald-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Signature Phrases (Script Analysis)</span></div>
                <div className="space-y-2">{extractedMO.extracted_mo.signature_phrases.map((p, i) => (<div key={i} className="text-sm text-emerald-200 bg-emerald-500/5 rounded-lg px-4 py-2.5 border border-emerald-500/10 italic">"{p}"</div>))}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Match Results Section */}
      <AnimatePresence>
        {matchResults && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold text-white">Pattern Matches Found</h2>
              <span className="text-sm text-slate-400">({matchResults.matches.length} cases linked)</span>
            </div>
            <div className="space-y-4">
              {matchResults.matches.map((match, index) => (
                <motion.div
                  key={match.case_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.15 }}
                  className="glass-card rounded-xl p-6 hover:border-cyan-500/30 transition-all cursor-pointer"
                  onClick={() => setSelectedMatch(selectedMatch === match.case_id ? null : match.case_id)}
                >
                  <div className="flex items-start gap-6">
                    <ScoreGauge score={match.similarity_score} />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">{match.case_number}</span>
                        <span className={`text-xs px-2 py-0.5 rounded ${match.similarity_score >= 0.8 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : match.similarity_score >= 0.5 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                          {match.similarity_score >= 0.8 ? 'HIGH MATCH' : match.similarity_score >= 0.5 ? 'MODERATE' : 'LOW MATCH'}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-3">{match.title}</h3>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-4 max-w-lg">
                        <ScoreBar label="Semantic" value={match.breakdown.semantic} color="#06b6d4" />
                        <ScoreBar label="Tactics" value={match.breakdown.tactic_overlap} color="#10b981" />
                        <ScoreBar label="Artifacts" value={match.breakdown.artifact_match} color="#a855f7" />
                        <ScoreBar label="Entities" value={match.breakdown.entity_match} color="#f59e0b" />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {match.matched_signatures.map((sig, i) => (
                          <span key={i} className={`text-xs px-2.5 py-1 rounded-md border ${getSignatureColor(sig.type)}`}>{sig.value} ({Math.round(sig.confidence * 100)}%)</span>
                        ))}
                      </div>
                    </div>
                    <ChevronRight className={`w-5 h-5 text-slate-500 transition-transform ${selectedMatch === match.case_id ? 'rotate-90' : ''}`} />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
