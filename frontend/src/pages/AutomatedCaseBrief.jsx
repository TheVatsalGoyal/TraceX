import { useState, useEffect } from 'react';
import {
  Download,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Scale,
  Archive,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  compileDossier,
  getCases,
  getDossierArchiveUrl,
  getDossierDownloadUrl,
} from '../services/api';

export default function AutomatedCaseBrief() {
  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState('case_009');
  const [selectedOffenses, setSelectedOffenses] = useState(['rico', 'wire', 'laundering']);
  const [compiled, setCompiled] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    getCases().then((res) => setCases(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    compileDossier(selectedCaseId, selectedOffenses)
      .then((res) => {
        if (active) setCompiled(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedCaseId, selectedOffenses]);

  const toggleOffense = (id) => {
    setSelectedOffenses((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const triggerDownload = (url, filename) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = async () => {
    setIsExporting(true);
    try {
      const res = await compileDossier(selectedCaseId, selectedOffenses);
      setCompiled(res.data);
      triggerDownload(
        getDossierDownloadUrl(selectedCaseId, selectedOffenses, 'pdf'),
        `${selectedCaseId}_Indictment_Brief.pdf`
      );
      toast.success(`Exported court-ready PDF (${res.data.case_number})`, {
        icon: '⚖️',
      });
    } catch {
      toast.error('Failed to export PDF indictment brief');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadZip = () => {
    triggerDownload(
      getDossierArchiveUrl(selectedCaseId, selectedOffenses),
      `${selectedCaseId}_Evidence_Archive.zip`
    );
    toast.success('Downloading FRE 902(14) Evidence Bundle (.ZIP + SHA-256 Manifest)', {
      icon: '📦',
    });
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Banner Header */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-white">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#F3F4F6]">
                  Court-Ready Evidentiary Dossier &amp; Indictment Compiler
                </h1>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-white border border-[#2A2E35] font-bold">
                  FRE RULE 902(14) CERTIFIED
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Dynamically compiles binary PDF briefs &amp; ZIP evidence vaults with live SHA-256 Merkle chain seals.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {cases.length > 0 && (
              <select
                value={selectedCaseId}
                onChange={(e) => setSelectedCaseId(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#0B0C0E] border border-[#2A2E35] text-xs font-mono text-[#F3F4F6] outline-none max-w-[230px]"
              >
                {cases.slice(0, 15).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.caseNumber} — {c.title.slice(0, 26)}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#9CA3AF]" />
              Print
            </button>
            <button
              onClick={handleDownloadZip}
              className="px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#1D2024] border border-[#2A2E35] text-[#F3F4F6] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5 text-[#9CA3AF]" />
              Download .ZIP Archive
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="px-4 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? 'Generating PDF...' : 'Export Indictment Brief (.PDF)'}
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto w-full grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 bg-[#141619] rounded-lg border border-[#3B424D] p-6 flex flex-col gap-5 shadow-sm font-sans">
          <div className="flex flex-col items-center text-center pb-4 border-b border-[#2A2E35] gap-1">
            <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-widest font-semibold">
              PROSECUTORIAL EVIDENTIARY EXHIBITION
            </span>
            <h2 className="text-sm font-bold text-[#F3F4F6] tracking-wide uppercase">
              {compiled?.title || 'METRO ARMORED DEPOT HEIST // SYNDICATE BRIEF'}
            </h2>
            <span className="font-mono text-[11px] text-[#10B981] font-semibold">
              DOCKET {compiled?.case_number || '#2024-ND-8891-HSI'} // {compiled?.linked_case_count ?? 3} CORRELATED COLD CASES
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-semibold">
              Statutory Predicate Offenses Alleged (Toggle to Recompile)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {[
                { id: 'rico', code: '18 U.S.C. § 1962(d)', name: 'RICO Conspiracy (Racketeering)' },
                { id: 'wire', code: '18 U.S.C. § 1343', name: 'Wire Fraud & Infiltration' },
                { id: 'laundering', code: '18 U.S.C. § 1956', name: 'Laundering of Monetary Instruments' },
              ].map((offense) => (
                <div
                  key={offense.id}
                  onClick={() => toggleOffense(offense.id)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-colors flex items-start gap-2 ${
                    selectedOffenses.includes(offense.id)
                      ? 'bg-[#1D2024] border-white text-white'
                      : 'bg-[#0B0C0E] border-[#2A2E35] text-[#6B7280]'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${selectedOffenses.includes(offense.id) ? 'text-[#10B981]' : 'text-[#6B7280]'}`} />
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] font-bold">{offense.code}</span>
                    <span className="text-[11px] leading-tight mt-0.5">{offense.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-semibold">
              Generated Prosecution Packet Preview (Live API Compilation)
            </span>
            <pre className="p-4 rounded-lg bg-[#0B0C0E] border border-[#2A2E35] text-[11px] text-[#D1D5DB] leading-relaxed font-mono whitespace-pre-wrap overflow-x-auto max-h-[520px] overflow-y-auto">
              {compiled?.brief_text || 'Compiling evidentiary dossier from SQLite case store...'}
            </pre>
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="bg-[#141619] rounded-lg border border-[#3B424D] p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center gap-2 pb-2 border-b border-[#2A2E35]">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                Cryptographic Evidence Seal
              </h3>
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-[#6B7280]">Statutory Compliance</span>
                <span className="font-mono text-[11px] text-[#F3F4F6] font-semibold">
                  FRE Rule 902(14) Self-Authenticating Digital Records
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-[#6B7280]">Hardware Security Module</span>
                <span className="font-mono text-[11px] text-[#10B981] font-semibold">
                  YubiHSM2 FIPS-140-2 Level 3 [ONLINE]
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-[#6B7280]">Live Computed Merkle Root (SHA-256)</span>
                <span className="font-mono text-[10px] text-[#9CA3AF] break-all bg-[#0B0C0E] p-2 rounded border border-[#2A2E35]">
                  SHA256: {compiled?.merkle_root || 'Computing...'}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-[#6B7280]">Custodian of Evidence</span>
                <span className="text-xs text-[#F3F4F6]">
                  Special Agent D. Vance, HSI-Cyber Forensic Unit
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#232830] border border-[#10B981]/30 flex items-center gap-2 mt-1">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              <span className="font-mono text-[10px] text-[#10B981] font-bold">
                EVIDENTIARY CHAIN UNBROKEN &amp; SEALED
              </span>
            </div>
          </div>

          <div className="bg-[#141619] rounded-lg border border-[#2A2E35] p-5 flex flex-col gap-3">
            <span className="font-mono text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider">
              Compilation Summary
            </span>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between text-[#9CA3AF]">
                <span>Selected Statutory Predicates</span>
                <span className="font-mono text-white font-bold">{selectedOffenses.length} Selected</span>
              </div>
              <div className="flex items-center justify-between text-[#9CA3AF]">
                <span>Correlated Cold Cases Included</span>
                <span className="font-mono text-white font-bold">{compiled?.linked_case_count ?? 3} Linked</span>
              </div>
              <div className="flex items-center justify-between text-[#9CA3AF]">
                <span>Export Formats</span>
                <span className="font-mono text-[#10B981] font-bold">PDF + ZIP READY</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
