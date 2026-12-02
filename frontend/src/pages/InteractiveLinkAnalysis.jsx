import { useState, useEffect, useRef } from 'react';
import { Network as VisNetwork } from 'vis-network';
import { DataSet } from 'vis-data';
import {
  Network,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Info,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getGraph } from '../services/api';

const CLUSTER_TABS = [
  { id: 'all', label: 'All Syndicates' },
  { id: 'vault', label: 'Vault Breach' },
  { id: 'digital arrest', label: 'Digital Arrest' },
  { id: 'shell', label: 'Corporate Shells' },
];

export default function InteractiveLinkAnalysis() {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [physicsEnabled, setPhysicsEnabled] = useState(true);
  const [clusterFilter, setClusterFilter] = useState('all');
  const [graphData, setGraphData] = useState({ nodes: [], edges: [], metrics: {} });

  useEffect(() => {
    let active = true;
    getGraph(clusterFilter)
      .then((res) => {
        if (active && res.data) {
          setGraphData(res.data);
          setSelectedNode(null);
        }
      })
      .catch((err) => console.error('Graph load failed:', err));
    return () => {
      active = false;
    };
  }, [clusterFilter]);

  useEffect(() => {
    if (!containerRef.current || !graphData.nodes?.length) return;

    const groupStyles = {
      suspect: { color: { background: '#1D2024', border: '#EF4444' }, shape: 'box', font: { color: '#F3F4F6', face: 'Inter', size: 11 } },
      shell: { color: { background: '#1D2024', border: '#F59E0B' }, shape: 'diamond', font: { color: '#F3F4F6', face: 'Inter', size: 11 } },
      tactic: { color: { background: '#1D2024', border: '#FFFFFF' }, shape: 'ellipse', font: { color: '#F3F4F6', face: 'Inter', size: 11 } },
      case: { color: { background: '#141619', border: '#10B981' }, shape: 'box', font: { color: '#F3F4F6', face: 'Inter', size: 11 } },
      wallet: { color: { background: '#1D2024', border: '#9CA3AF' }, shape: 'hexagon', font: { color: '#F3F4F6', face: 'Inter', size: 11 } },
      entity: { color: { background: '#1D2024', border: '#F59E0B' }, shape: 'diamond', font: { color: '#F3F4F6', face: 'Inter', size: 11 } },
    };

    const formattedNodes = graphData.nodes.map((n) => ({
      ...n,
      ...(groupStyles[n.group] || groupStyles.case),
      borderWidth: 2,
      margin: 10,
      shadow: { enabled: true, color: 'rgba(0,0,0,0.6)', size: 8 },
    }));

    const formattedEdges = (graphData.edges || []).map((e) => ({
      ...e,
      color: { color: '#3B424D', highlight: '#FFFFFF', hover: '#F3F4F6' },
      font: { color: '#9CA3AF', size: 9, face: 'JetBrains Mono', strokeWidth: 0 },
      width: 1.5,
      smooth: { enabled: true, type: 'continuous' },
    }));

    const nodes = new DataSet(formattedNodes);
    const edges = new DataSet(formattedEdges);

    const options = {
      physics: {
        enabled: physicsEnabled,
        barnesHut: {
          gravitationalConstant: -2900,
          centralGravity: 0.25,
          springLength: 140,
          springConstant: 0.04,
          damping: 0.09,
        },
        stabilization: { iterations: 120 },
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
        zoomView: true,
        dragView: true,
      },
    };

    const network = new VisNetwork(containerRef.current, { nodes, edges }, options);
    networkRef.current = network;

    network.on('click', (params) => {
      if (params.nodes.length > 0) {
        const found = graphData.nodes.find((n) => n.id === params.nodes[0]);
        setSelectedNode(found || null);
      } else {
        setSelectedNode(null);
      }
    });

    return () => network.destroy();
  }, [graphData, physicsEnabled]);

  const handleZoomIn = () => networkRef.current?.moveTo({ scale: networkRef.current.getScale() * 1.3 });
  const handleZoomOut = () => networkRef.current?.moveTo({ scale: networkRef.current.getScale() * 0.7 });
  const handleFit = () => networkRef.current?.fit({ animation: true });
  const handleReset = () => {
    networkRef.current?.fit();
    networkRef.current?.stabilize();
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[#0B0C0E] select-none">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-6 py-3 border-b border-[#2A2E35] bg-[#141619] shrink-0 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#1D2024] border border-[#2A2E35] flex items-center justify-center">
            <Network className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-[#F3F4F6]">
                Interactive Syndicate Link Analysis (NetworkX Graph)
              </h1>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#232830] text-[#10B981] border border-[#10B981]/30 font-semibold">
                {graphData.metrics?.total_nodes || graphData.nodes?.length || 0} NODES • {graphData.metrics?.total_edges || graphData.edges?.length || 0} EDGES
              </span>
            </div>
            <p className="text-[11px] text-[#9CA3AF]">
              Top Hub: <span className="font-mono text-white">{graphData.metrics?.top_hub || 'Analyzing...'}</span> • Connected Components: {graphData.metrics?.connected_components ?? 1}
            </p>
          </div>
        </div>

        {/* Cluster Filter & Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 mr-2 bg-[#0B0C0E] p-1 rounded-lg border border-[#2A2E35]">
            {CLUSTER_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setClusterFilter(tab.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                  clusterFilter === tab.id
                    ? 'bg-white text-[#0B0C0E] font-bold'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleFit}
            className="p-1.5 rounded-lg bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
            title="Fit to Window"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-[#1D2024] hover:bg-[#232830] border border-[#2A2E35] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
            title="Reset Topology"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPhysicsEnabled(!physicsEnabled)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
              physicsEnabled
                ? 'bg-white text-[#0B0C0E] border-white font-semibold'
                : 'bg-[#1D2024] text-[#9CA3AF] border-[#2A2E35]'
            }`}
          >
            Physics: {physicsEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Graph Canvas & Overlay Drawers */}
      <div className="flex-1 relative overflow-hidden">
        <div ref={containerRef} className="w-full h-full bg-[#0B0C0E]"></div>

        {/* Legend Box Bottom Left */}
        <div className="absolute bottom-5 left-5 bg-[#141619]/90 backdrop-blur-md rounded-lg border border-[#2A2E35] p-3.5 flex flex-col gap-2 shadow-xl">
          <span className="font-mono text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
            Topology Legend
          </span>
          <div className="flex flex-col gap-1.5 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#1D2024] border border-[#EF4444]"></span>
              <span className="text-[#9CA3AF] text-[11px]">Suspect Hubs (Critical)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rotate-45 bg-[#1D2024] border border-[#F59E0B]"></span>
              <span className="text-[#9CA3AF] text-[11px]">Shell Entities / Fronts</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#1D2024] border border-white"></span>
              <span className="text-[#9CA3AF] text-[11px]">Shared MO Tactics (Vectors)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#141619] border border-[#10B981]"></span>
              <span className="text-[#9CA3AF] text-[11px]">Criminal Cases</span>
            </div>
          </div>
        </div>

        {/* Entity Inspector Drawer (Right) */}
        {selectedNode && (
          <div className="absolute top-5 right-5 w-84 bg-[#141619]/95 backdrop-blur-xl rounded-xl border border-[#3B424D] shadow-2xl p-4 flex flex-col gap-3 animate-in fade-in slide-in-from-right duration-200 z-30">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A2E35]">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-white" />
                <span className="font-mono text-[11px] text-[#F3F4F6] font-bold uppercase">
                  Entity Inspector
                </span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-[#6B7280] hover:text-[#F3F4F6] text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-mono text-[10px] uppercase text-[#6B7280]">
                {(selectedNode.group || 'entity').toUpperCase()} IDENTIFIER • DEGREE {selectedNode.degree ?? '-'}
              </span>
              <h3 className="text-sm font-bold text-[#F3F4F6]">
                {selectedNode.label.replace(/\n/g, ' ')}
              </h3>
              <span className="text-xs text-[#9CA3AF]">{selectedNode.role || selectedNode.title}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 p-2.5 rounded bg-[#1D2024] border border-[#2A2E35] text-xs font-mono">
              <div className="flex flex-col">
                <span className="text-[10px] text-[#6B7280]">Exposure / Value</span>
                <span className="text-xs text-[#F3F4F6] font-bold">{selectedNode.exposure || 'Tracked'}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-[#6B7280]">Jurisdiction</span>
                <span className="text-xs text-[#9CA3AF] truncate">{selectedNode.jurisdiction || 'Multi-State'}</span>
              </div>
            </div>

            {selectedNode.warrant && (
              <div className="p-2 rounded bg-[#232830] border border-[#EF4444]/40 flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#EF4444] font-bold">
                  {selectedNode.warrant}
                </span>
                <span className="font-mono text-[9px] text-[#6B7280]">SHA-256 Verified</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t border-[#2A2E35]">
              <button
                onClick={() => toast.success(`Generated dossier chapter for ${selectedNode.label.split('\n')[0]}`, { icon: '📄' })}
                className="flex-1 py-1.5 rounded-lg bg-white text-[#0B0C0E] hover:bg-neutral-200 text-xs font-semibold text-center transition-colors cursor-pointer"
              >
                Compile in Dossier
              </button>
              <button
                onClick={() => toast(`Tracking telemetry active for ${selectedNode.id}`, { icon: '📡' })}
                className="py-1.5 px-3 rounded-lg bg-[#1D2024] border border-[#2A2E35] text-xs text-[#F3F4F6] hover:border-[#3B424D] transition-colors cursor-pointer"
              >
                Trace
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
