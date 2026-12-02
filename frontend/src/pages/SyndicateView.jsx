import { useState, useEffect, useRef } from 'react';
import { Network as VisNetwork } from 'vis-network';
import { DataSet } from 'vis-data';
import { Network, ZoomIn, ZoomOut, Maximize2, Info, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getGraph } from '../services/api';

export default function SyndicateView() {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [physicsEnabled, setPhysicsEnabled] = useState(true);

  useEffect(() => {
    const loadGraph = async () => {
      const res = await getGraph();
      setGraphData(res.data);
    };
    loadGraph();
  }, []);

  useEffect(() => {
    if (!graphData || !containerRef.current) return;
    const nodes = new DataSet(graphData.nodes.map(n => ({
      ...n,
      color: graphData.groups[n.group]?.color,
      shape: graphData.groups[n.group]?.shape || 'ellipse',
      font: { ...graphData.groups[n.group]?.font, multi: 'html' },
      shadow: { enabled: true, color: 'rgba(0,0,0,0.3)', size: 10 },
      borderWidth: 2,
      size: n.group === 'case' ? 30 : n.group === 'suspect' ? 22 : 25,
    })));
    const edges = new DataSet(graphData.edges.map(e => ({
      ...e,
      color: { color: '#334155', highlight: '#06b6d4', hover: '#06b6d4' },
      font: { color: '#64748b', size: 10, strokeWidth: 0 },
      width: 1.5,
      smooth: { enabled: true, type: 'continuous' },
    })));
    const options = {
      physics: { enabled: physicsEnabled, barnesHut: { gravitationalConstant: -3000, centralGravity: 0.3, springLength: 150, springConstant: 0.04, damping: 0.09 }, stabilization: { iterations: 150 } },
      interaction: { hover: true, tooltipDelay: 200, zoomView: true, dragView: true },
      nodes: { font: { face: 'Inter, sans-serif' } },
      edges: { arrows: { to: { enabled: false } } },
    };
    const network = new VisNetwork(containerRef.current, { nodes, edges }, options);
    networkRef.current = network;
    network.on('click', (params) => {
      if (params.nodes.length > 0) { setSelectedNode(graphData.nodes.find(n => n.id === params.nodes[0])); }
      else { setSelectedNode(null); }
    });
    return () => network.destroy();
  }, [graphData, physicsEnabled]);

  const handleZoomIn = () => networkRef.current?.moveTo({ scale: networkRef.current.getScale() * 1.3 });
  const handleZoomOut = () => networkRef.current?.moveTo({ scale: networkRef.current.getScale() * 0.7 });
  const handleFit = () => networkRef.current?.fit({ animation: true });
  const handleReset = () => { setPhysicsEnabled(true); networkRef.current?.stabilize(); };

  const legendItems = [
    { label: 'Criminal Case', color: '#ef4444' },
    { label: 'Shared MO Tactic', color: '#06b6d4' },
    { label: 'Impersonated Entity', color: '#f59e0b' },
    { label: 'Suspect / Mule', color: '#ef4444' },
  ];

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Network className="w-6 h-6 text-cyan-400" />
          <div>
            <h1 className="text-xl font-bold text-white">Criminal Syndicate Network Map</h1>
            <p className="text-xs text-slate-500">Interactive link analysis of connected criminal cases and shared behavioral patterns</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleZoomIn} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"><ZoomIn className="w-4 h-4" /></button>
          <button onClick={handleZoomOut} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"><ZoomOut className="w-4 h-4" /></button>
          <button onClick={handleFit} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"><Maximize2 className="w-4 h-4" /></button>
          <button onClick={handleReset} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"><RotateCcw className="w-4 h-4" /></button>
          <button onClick={() => setPhysicsEnabled(!physicsEnabled)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${physicsEnabled ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}
          >Physics: {physicsEnabled ? 'ON' : 'OFF'}</button>
        </div>
      </div>
      <div className="flex-1 flex relative">
        <div ref={containerRef} className="flex-1" style={{ background: '#0a0f1a' }}></div>
        <div className="absolute bottom-6 left-6 glass-card rounded-xl p-4">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Legend</h4>
          <div className="space-y-2">
            {legendItems.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }}></div>
                <span className="text-xs text-slate-300">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <AnimatePresence>
          {selectedNode && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="absolute top-4 right-4 w-80 glass-card rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2"><Info className="w-4 h-4 text-cyan-400" /><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Node Detail</span></div>
                <button onClick={() => setSelectedNode(null)} className="text-slate-500 hover:text-white text-xs">✕</button>
              </div>
              <div className="space-y-3">
                <div><span className="text-xs text-slate-500">ID</span><p className="text-sm font-mono text-cyan-400">{selectedNode.id}</p></div>
                <div><span className="text-xs text-slate-500">Label</span><p className="text-sm text-white">{selectedNode.label?.replace(/\n/g, ' ')}</p></div>
                <div><span className="text-xs text-slate-500">Type</span><p className="text-sm text-white capitalize">{selectedNode.group}</p></div>
                {selectedNode.title && (<div><span className="text-xs text-slate-500">Description</span><p className="text-sm text-slate-300">{selectedNode.title}</p></div>)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
