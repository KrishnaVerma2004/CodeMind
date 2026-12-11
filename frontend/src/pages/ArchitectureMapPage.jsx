import React, { useState, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Network,
  Search,
  Filter,
  Layers,
  Code2,
  Database,
  Webhook,
  Server,
  Sparkles,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

// Custom Architecture Node
function CustomNode({ data }) {
  const categoryStyles = {
    component: { border: 'border-cyan-500/50', bg: 'bg-cyan-950/60', icon: Code2, label: 'React Component' },
    route: { border: 'border-emerald-500/50', bg: 'bg-emerald-950/60', icon: Webhook, label: 'Express Route' },
    model: { border: 'border-violet-500/50', bg: 'bg-violet-950/60', icon: Database, label: 'DB Model' },
    service: { border: 'border-amber-500/50', bg: 'bg-amber-950/60', icon: Server, label: 'Service Logic' },
    file: { border: 'border-slate-500/30', bg: 'bg-slate-900/60', icon: Layers, label: 'Module File' },
  };

  const style = categoryStyles[data.category] || categoryStyles.file;
  const Icon = style.icon;

  return (
    <div className={`px-4 py-3 rounded-xl border ${style.border} ${style.bg} backdrop-blur-md shadow-lg min-w-[180px] text-white`}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-cyan-400 border border-black" />
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-3.5 h-3.5 text-cyan-300" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{style.label}</span>
      </div>
      <div className="text-xs font-bold truncate max-w-[160px]">{data.label}</div>
      <div className="text-[10px] text-slate-400 mt-1 flex justify-between">
        <span>{data.importsCount || 0} imports</span>
        {data.components?.length > 0 && <span>{data.components.length} symbols</span>}
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-cyan-400 border border-black" />
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

export function ArchitectureMapPage() {
  const { activeRepo } = useRepository();
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGraph() {
      if (!activeRepo) return;
      try {
        setLoading(true);
        const res = await api.get(`/architecture/${activeRepo._id}`);
        setNodes(res.data.graph.nodes || []);
        setEdges(res.data.graph.edges || []);
      } catch (err) {
        console.error('Failed to load architecture graph:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchGraph();
  }, [activeRepo]);

  if (!activeRepo) {
    return (
      <EmptyState
        icon={Network}
        title="No Repository Selected"
        description="Select a repository to visualize architectural structure and dependencies."
      />
    );
  }

  const filteredNodes = nodes.filter((n) => {
    const matchesFilter = filterType === 'all' || n.data.category === filterType;
    const matchesSearch = !search || n.data.label.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-3">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-white">Software Architecture Map</h2>
          <span className="text-xs text-slate-400 ml-2">
            ({nodes.length} nodes, {edges.length} import connections)
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {['all', 'component', 'route', 'model', 'service'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase transition-all ${
                filterType === t
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white bg-white/5 border border-white/5'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Main Flow Canvas */}
      <div className="flex-1 bg-slate-950 border border-white/10 rounded-xl overflow-hidden relative">
        <ReactFlow
          nodes={filteredNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => setSelectedNode(node)}
          fitView
          className="bg-midnight-950"
        >
          <Background color="#1e293b" gap={20} size={1} />
          <Controls className="bg-slate-900 border-white/10 text-white rounded-lg shadow-xl" />
          <MiniMap
            nodeColor={(n) => (n.data?.category === 'component' ? '#06b6d4' : '#8b5cf6')}
            maskColor="rgba(0, 0, 0, 0.7)"
            className="bg-slate-900 border border-white/10 rounded-lg"
          />
        </ReactFlow>

        {/* Selected Node Inspector Drawer */}
        {selectedNode && (
          <div className="absolute right-4 top-4 w-72 bg-midnight-900/90 border border-white/10 rounded-xl p-4 shadow-2xl backdrop-blur-xl z-20 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-bold text-white truncate">{selectedNode.data.label}</span>
              <button onClick={() => setSelectedNode(null)} className="text-xs text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <div className="space-y-1 text-xs text-slate-300">
              <div>Path: <span className="font-mono text-cyan-300 text-[11px]">{selectedNode.data.fullPath}</span></div>
              <div>Category: <span className="font-semibold text-white capitalize">{selectedNode.data.category}</span></div>
              <div>Exports: <span className="text-slate-400">{selectedNode.data.exports?.join(', ') || 'None'}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

