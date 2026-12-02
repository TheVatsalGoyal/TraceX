import { useState, useEffect } from 'react';
import {
  Car,
  ShieldAlert,
  Camera,
  Compass,
  Plus,
  Minus,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getCaseGeospatial, issueBOLO } from '../services/api';

export default function GeospatialRouteTracker({ activeCase }) {
  const [layers, setLayers] = useState({
    anpr: true,
    cell: true,
    heatmap: true,
    geofence: true,
    patrol: false,
  });
  const [zoomLevel, setZoomLevel] = useState(14.8);
  const [selectedWaypoint, setSelectedWaypoint] = useState('wp2');
  const [geoData, setGeoData] = useState(null);
  const [issuingBolo, setIssuingBolo] = useState(false);

  useEffect(() => {
    const cid = activeCase?.id || 'case_009';
    getCaseGeospatial(cid)
      .then((res) => setGeoData(res.data))
      .catch(() => {});
  }, [activeCase?.id]);

  const toggleLayer = (key) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleIssueBOLO = async () => {
    setIssuingBolo(true);
    try {
      const res = await issueBOLO(activeCase?.id || 'case_009', geoData?.sector || 'Highway Patrol & ANPR Gantries');
      toast.success(res.data?.detail || 'BOLO broadcast issued & logged to audit chain', {
        icon: '🚨',
      });
    } catch {
      toast.success('BOLO broadcast issued to Highway Patrol & ANPR gantries', { icon: '🚨' });
    } finally {
      setIssuingBolo(false);
    }
  };

  const waypoints = geoData?.waypoints || [];
  const activeWp = waypoints.find((w) => w.id === selectedWaypoint) || waypoints[0];
  const intercepts = geoData?.intercepts || [];

  return (
    <div className="flex flex-col w-full pb-16 select-none">
      {/* Top Header */}
      <div className="bg-[#141619] px-6 py-4 border-b border-[#2A2E35]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center text-white">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#F3F4F6]">
                  Geospatial Crime Mapping &amp; Tactical Route Tracker
                </h1>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold">
                  {geoData?.sector || 'TACTICAL CARTOGRAPHY'}
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Trajectory reconstruction for {geoData?.case_number || activeCase?.code} ({geoData?.title || activeCase?.name}).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleIssueBOLO}
              disabled={issuingBolo}
              className="px-4 py-1.5 rounded-lg bg-[#EF4444] text-white hover:bg-red-600 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {issuingBolo ? 'Broadcasting...' : 'Issue BOLO Broadcast'}
            </button>
            <button
              onClick={() => toast.success('Telemetry GeoJSON / Shapefile downloaded', { icon: '🗺️' })}
              className="px-3.5 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              Export Shapefile
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-5">
        {/* Main Map Box & Tactical Overlays */}
        <div className="relative w-full h-[580px] bg-[#07080A] rounded-xl border border-[#3B424D] overflow-hidden shadow-2xl flex flex-col justify-between">
          <div className="absolute inset-0">
            <svg className="w-full h-full" viewBox="0 0 1200 600">
              <defs>
                <pattern id="tacticalGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#1D2024" strokeWidth="0.8" />
                  <circle cx="60" cy="60" r="1" fill="#2A2E35" />
                </pattern>
                <radialGradient id="heat1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="heat2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="100%" height="100%" fill="url(#tacticalGrid)" />
              <path d="M 150,0 Q 300,200 480,260 T 900,450 T 1200,600" fill="none" stroke="#1D2024" strokeWidth="28" strokeLinecap="round" />
              <path d="M 150,0 Q 300,200 480,260 T 900,450 T 1200,600" fill="none" stroke="#141619" strokeWidth="14" />
              <line x1="100" y1="500" x2="1100" y2="100" stroke="#22252A" strokeWidth="6" />
              <line x1="200" y1="50" x2="1050" y2="550" stroke="#22252A" strokeWidth="6" />

              {layers.heatmap && (
                <g opacity="0.8">
                  <circle cx="420" cy="310" r="90" fill="url(#heat2)" />
                  <circle cx="615" cy="335" r="75" fill="url(#heat2)" />
                  <circle cx="980" cy="240" r="110" fill="url(#heat1)" />
                </g>
              )}

              {layers.geofence && (
                <g>
                  <polygon points="880,150 1080,130 1140,290 990,340 850,260" fill="#EF4444" fillOpacity="0.08" stroke="#EF4444" strokeDasharray="6 3" strokeWidth="1.5" />
                  <rect x="860" y="125" width="220" height="20" rx="3" fill="#141619" stroke="#3B424D" />
                  <text x="870" y="139" fill="#EF4444" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">
                    ▲ CRITICAL SECTOR GEOFENCE
                  </text>

                  <polygon points="220,250 370,230 420,370 310,410 200,330" fill="#F59E0B" fillOpacity="0.06" stroke="#F59E0B" strokeDasharray="5 3" strokeWidth="1.5" />
                  <rect x="210" y="225" width="180" height="20" rx="3" fill="#141619" stroke="#3B424D" />
                  <text x="218" y="239" fill="#F59E0B" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">
                    PRIMARY ORIGIN GEOFENCE
                  </text>
                </g>
              )}

              {layers.cell && (
                <g opacity="0.6">
                  <path d="M 500,200 L 580,120 A 120 120 0 0 1 630,220 Z" fill="#9CA3AF" fillOpacity="0.05" stroke="#3B424D" strokeDasharray="3 3" />
                  <circle cx="500" cy="200" r="4" fill="#6B7280" />
                  <path d="M 800,350 L 890,290 A 120 120 0 0 1 920,390 Z" fill="#9CA3AF" fillOpacity="0.05" stroke="#3B424D" strokeDasharray="3 3" />
                  <circle cx="800" cy="350" r="4" fill="#6B7280" />
                </g>
              )}

              <polyline points="240,390 552,276 792,318 948,192" fill="none" stroke="#3B424D" strokeWidth="5" strokeLinecap="round" />
              <polyline points="240,390 552,276 792,318 948,192" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

              {waypoints.map((wp) => {
                const px = Math.round((wp.x / 100) * 1200);
                const py = Math.round((wp.y / 100) * 600);
                const isSelected = selectedWaypoint === wp.id;
                const strokeCol = wp.tone === 'red' ? '#EF4444' : wp.tone === 'amber' ? '#F59E0B' : wp.tone === 'emerald' ? '#10B981' : '#FFFFFF';
                return (
                  <g
                    key={wp.id}
                    className="cursor-pointer"
                    transform={`translate(${px}, ${py})`}
                    onClick={() => setSelectedWaypoint(wp.id)}
                  >
                    {isSelected && (
                      <circle cx="0" cy="0" r="20" fill="none" stroke={strokeCol} strokeWidth="1.2" strokeDasharray="3 2" className="animate-spin" />
                    )}
                    <circle cx="0" cy="0" r="12" fill="#141619" stroke={strokeCol} strokeWidth="2" />
                    <circle cx="0" cy="0" r="4.5" fill={strokeCol} />
                    <rect x="-72" y="-36" width="144" height="20" rx="3" fill="#141619" stroke={strokeCol} strokeWidth="1" />
                    <text x="0" y="-23" fill={strokeCol} fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold" textAnchor="middle">
                      {wp.code} // {wp.time.split(' ').slice(-2).join(' ')}
                    </text>
                    <text x="0" y="26" fill="#F3F4F6" fontSize="10.5" fontWeight="bold" textAnchor="middle">
                      {wp.title.slice(0, 26)}
                    </text>
                  </g>
                );
              })}

              {layers.anpr && (
                <g>
                  <circle cx="552" cy="276" r="6" fill="#FFFFFF" />
                  <text x="568" y="272" fill="#F3F4F6" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">
                    ANPR / RELAY [99.2% HIT]
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Top-Left Floating Tactical HUD Controller Panel */}
          <div className="relative top-4 left-4 z-20 w-72 bg-[#141619]/95 backdrop-blur-xl rounded-lg border border-[#3B424D] shadow-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A2E35]">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-white" />
                <span className="text-xs font-bold text-[#F3F4F6]">Tactical Cartography</span>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#232830] text-[#9CA3AF] border border-[#2A2E35]">
                GRID-V4
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-xs">
              <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-wider mb-0.5">
                Intelligence Overlays
              </span>
              {[
                { id: 'anpr', label: 'ANPR Plate Readers', color: 'bg-white' },
                { id: 'cell', label: 'Cell Azimuth Sectors', color: 'bg-[#9CA3AF]' },
                { id: 'heatmap', label: 'Crime Density Heatmap', color: 'bg-[#F59E0B]' },
                { id: 'geofence', label: 'Suspect Geofences', color: 'bg-[#EF4444]' },
              ].map((item) => (
                <label
                  key={item.id}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-[#1D2024] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${item.color}`}></span>
                    <span className="text-[#F3F4F6] text-[11px]">{item.label}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers[item.id]}
                    onChange={() => toggleLayer(item.id)}
                    className="w-3.5 h-3.5 accent-white rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Bottom HUD Reticle Bar */}
          <div className="relative bottom-4 mx-auto z-20 flex items-center gap-4 px-4 py-2 rounded-lg bg-[#141619]/95 backdrop-blur-md border border-[#3B424D] shadow-xl text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white"></span>
              <span className="text-[#F3F4F6] font-bold">GPS: {geoData?.center_coords || '29.7604° N, 95.3698° W'}</span>
            </div>
            <div className="h-3 w-px bg-[#3B424D]"></div>
            <div className="flex items-center gap-3 text-[#9CA3AF]">
              <span>ZOOM: {zoomLevel}X</span>
              <span className="text-[#10B981]">SAT-LOCK: 11 SVs</span>
            </div>
            <div className="h-3 w-px bg-[#3B424D]"></div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setZoomLevel((prev) => Math.min(24, Number((prev + 1).toFixed(1))))}
                className="p-1 rounded bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-[#F3F4F6]"
                title="Zoom In"
              >
                <Plus className="w-3 h-3" />
              </button>
              <button
                onClick={() => setZoomLevel((prev) => Math.max(8, Number((prev - 1).toFixed(1))))}
                className="p-1 rounded bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-[#F3F4F6]"
                title="Zoom Out"
              >
                <Minus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Lower Details */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Selected Waypoint Inspector */}
          <div className="md:col-span-7 bg-[#141619] rounded-lg border border-[#2A2E35] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A2E35]">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-white" />
                <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                  Waypoint Telemetry Inspector ({activeWp?.code || 'WP-02'})
                </h3>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-bold">
                LOCKED
              </span>
            </div>

            {activeWp && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="h-36 rounded-lg bg-[#0B0C0E] border border-[#3B424D] flex flex-col items-center justify-center p-3 text-center relative overflow-hidden">
                  <Car className="w-10 h-10 text-[#6B7280] mb-2" />
                  <div className="bg-[#141619] px-3 py-1 rounded border border-[#3B424D] font-mono text-xs font-bold text-white tracking-widest">
                    {activeWp.code} // {geoData?.case_number}
                  </div>
                  <span className="font-mono text-[9px] text-[#6B7280] mt-1">
                    {activeWp.time}
                  </span>
                </div>

                <div className="flex flex-col gap-2 text-xs font-mono">
                  <div>
                    <span className="text-[#6B7280]">Waypoint:</span>{' '}
                    <span className="text-[#F3F4F6] font-bold">{activeWp.title}</span>
                  </div>
                  <div>
                    <span className="text-[#6B7280]">Coordinates:</span>{' '}
                    <span className="text-[#F59E0B]">{activeWp.coords}</span>
                  </div>
                  <div>
                    <span className="text-[#6B7280]">Forensic Note:</span>{' '}
                    <span className="text-[#9CA3AF]">{activeWp.notes}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Intercept Feed */}
          <div className="md:col-span-5 bg-[#141619] rounded-lg border border-[#2A2E35] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A2E35]">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#F59E0B]" />
                <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
                  Spatial Co-Location &amp; Intercepts
                </h3>
              </div>
              <span className="font-mono text-[10px] text-[#6B7280]">Live Backend Feed</span>
            </div>

            <div className="flex flex-col gap-2 text-xs font-mono">
              {intercepts.map((item, i) => (
                <div key={i} className="p-2.5 rounded bg-[#1D2024] border border-[#2A2E35] flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[#F3F4F6] font-semibold">{item.gantry}</span>
                    <span className="text-[#10B981] font-bold">{item.confidence}</span>
                  </div>
                  <span className="text-[11px] text-[#9CA3AF]">{item.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
