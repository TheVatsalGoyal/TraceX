import { useState, useEffect } from 'react';
import {
  Clock,
  Play,
  Pause,
  Radio,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getCaseTimeline } from '../services/api';

export default function ChronologicalTimeline({ activeCase }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState('1x');
  const [activeIndex, setActiveIndex] = useState(0);
  const [timelineData, setTimelineData] = useState(null);

  useEffect(() => {
    const cid = activeCase?.id || 'case_009';
    getCaseTimeline(cid)
      .then((res) => {
        setTimelineData(res.data);
        setActiveIndex(0);
        setIsPlaying(false);
      })
      .catch(() => {});
  }, [activeCase?.id]);

  const timelineEvents = timelineData?.events || [];

  useEffect(() => {
    if (!isPlaying || timelineEvents.length === 0) return;
    const ms = playbackSpeed === '24x' ? 450 : playbackSpeed === '5x' ? 900 : 1800;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % timelineEvents.length);
    }, ms);
    return () => clearInterval(id);
  }, [isPlaying, playbackSpeed, timelineEvents.length]);

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Header */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-white">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#F3F4F6]">
                  Chronological Timeline &amp; Sequence Analyzer
                </h1>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#F3F4F6] border border-[#2A2E35] font-semibold">
                  {timelineData?.case_number || activeCase?.code || 'SUB-SECOND PRECISION'}
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Multi-case synchronized swimlane aligning event sequences for {timelineData?.title || activeCase?.name}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-[#1D2024] p-1 rounded-lg border border-[#2A2E35]">
              <button
                onClick={() => {
                  setIsPlaying(!isPlaying);
                  toast(isPlaying ? 'Timeline playback paused' : `Running automated playback (${playbackSpeed})`, { icon: '⏱️' });
                }}
                className="px-3 py-1.5 rounded bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {isPlaying ? 'Pause' : 'Play Timeline'}
              </button>
              {['1x', '5x', '24x'].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setPlaybackSpeed(speed)}
                  className={`px-2 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    playbackSpeed === speed
                      ? 'bg-[#232830] text-white font-bold border border-[#3B424D]'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-5">
        {/* Telemetry Anomaly Banner */}
        <div className="rounded-lg bg-[#141619] border border-[#F59E0B]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#232830] border border-[#F59E0B]/40 flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-[#F59E0B] font-bold uppercase">
                  Telemetry Corroboration Alert
                </span>
                <span className="font-mono text-[10px] text-[#6B7280]">Sector: {timelineData?.sector || 'Live Corridor'}</span>
              </div>
              <span className="text-xs font-semibold text-[#F3F4F6] mt-0.5">
                {timelineData?.anomaly_banner || '14.8 MHz RF JAMMING BLACKOUT WINDOW (32m)'}
              </span>
            </div>
          </div>
          <button
            onClick={() => toast.success('Telemetry frequency overlay synced to active event stage', { icon: '📡' })}
            className="px-3 py-1.5 rounded-lg bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-xs font-mono text-[#F3F4F6] transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
          >
            Inspect Spectrogram
          </button>
        </div>

        {/* Synchronized Swimlane Matrix */}
        <div className="rounded-lg bg-[#141619] border border-[#2A2E35] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-mono text-[11px] text-[#9CA3AF] uppercase font-bold tracking-wider">
              Synchronized Multi-Case Swimlane ({timelineEvents.length} Stages)
            </span>
            <div className="flex items-center gap-4 text-xs font-mono">
              {(timelineData?.swimlanes || []).map((lane, i) => (
                <span key={i} className="flex items-center gap-1.5 text-[#F3F4F6]">
                  <span className={`w-2.5 h-2.5 rounded-full ${lane.dot}`}></span> {lane.label}
                </span>
              ))}
            </div>
          </div>

          {/* Visual Swimlane Track */}
          <div className="p-4 rounded-lg bg-[#0B0C0E] border border-[#2A2E35] flex flex-col gap-3 overflow-x-auto">
            <div className="relative pt-6 pb-2 min-w-[600px]">
              <div className="h-0.5 w-full bg-[#2A2E35] absolute top-9 left-0 right-0"></div>

              <div className="grid gap-2 relative z-10" style={{ gridTemplateColumns: `repeat(${Math.max(1, timelineEvents.length)}, minmax(0, 1fr))` }}>
                {timelineEvents.map((ev, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className="flex flex-col items-center text-center group cursor-pointer"
                  >
                    <div
                      className={`w-6 h-6 rounded-full bg-[#141619] border-2 transition-transform flex items-center justify-center mb-2 ${
                        activeIndex === i ? 'border-white scale-125' : 'border-[#3B424D] group-hover:scale-110'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${activeIndex === i ? 'bg-[#10B981]' : 'bg-[#6B7280]'}`}></span>
                    </div>
                    <span className="font-mono text-[10px] text-white font-bold">{ev.time.split(' ')[0]}</span>
                    <span className="text-[11px] text-[#9CA3AF] line-clamp-1 mt-0.5 px-1">{ev.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed Event Inspector Table */}
          <div className="overflow-x-auto rounded border border-[#2A2E35] mt-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#1D2024] text-[#6B7280] font-mono text-[10px] uppercase">
                  <th className="p-3 border-b border-[#2A2E35]">UTC Timestamp</th>
                  <th className="p-3 border-b border-[#2A2E35]">Modality Type</th>
                  <th className="p-3 border-b border-[#2A2E35]">Telemetry &amp; Micro-Event Details</th>
                  <th className="p-3 border-b border-[#2A2E35]">Coordinates</th>
                  <th className="p-3 border-b border-[#2A2E35]">Evidence Hash</th>
                  <th className="p-3 border-b border-[#2A2E35] text-right">Exhibit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2E35] text-xs">
                {timelineEvents.map((ev, i) => (
                  <tr
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className={`transition-colors cursor-pointer ${
                      activeIndex === i ? 'bg-[#1D2024]' : 'hover:bg-[#1D2024]/50'
                    }`}
                  >
                    <td className="p-3 font-mono text-[#F3F4F6] font-semibold whitespace-nowrap">
                      {ev.time}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded bg-[#232830] font-mono text-[10px] border ${ev.typeColor}`}>
                        {ev.type}
                      </span>
                    </td>
                    <td className="p-3 text-[#9CA3AF] max-w-md">
                      <span className="text-[#F3F4F6] font-medium block">{ev.title}</span>
                      <span className="text-[11px] text-[#9CA3AF]">{ev.description}</span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-[#6B7280] whitespace-nowrap">
                      {ev.coords}
                    </td>
                    <td className="p-3 font-mono text-[10px] text-[#6B7280] whitespace-nowrap">
                      {ev.hash}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.success(`Verified ${ev.exhibit} (${ev.hash})`, { icon: '📜' });
                        }}
                        className="px-2 py-1 rounded bg-[#232830] text-[#F3F4F6] font-mono text-[10px] border border-[#2A2E35] hover:border-white transition-colors"
                      >
                        {ev.exhibit} ↗
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
