import React, { useState, useRef } from 'react';
import {
  Terminal,
  Trash2,
  Cable,
  RotateCcw,
  Plus,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import EquipmentSymbol, { EQUIPMENT_CATALOG } from '../components/EquipmentSymbol.jsx';
import SshBridgeModal from '../components/SshBridgeModal.jsx';
import { apiService } from '../services/api.js';

function sanitizeDeviceLabel(raw) {
  return String(raw || '')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 32);
}

function stripSensitiveSshFields(sshConfig) {
  if (!sshConfig) return null;
  const { hostIp, port, protocol, username } = sshConfig;
  return {
    hostIp: hostIp || '',
    port: port || '22',
    protocol: protocol || 'SSHv2',
    username: username || ''
  };
}

export default function BuildPage({
  theme = 'dark',
  nodes,
  setNodes,
  links,
  setLinks
}) {
  const isDark = theme === 'dark';
  const canvasRef = useRef(null);

  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [editingLabelId, setEditingLabelId] = useState(null);
  const [wireMode, setWireMode] = useState(false);
  const [wireStartNodeId, setWireStartNodeId] = useState(null);
  const [draggingNodeId, setDraggingNodeId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [cliModalNodeId, setCliModalNodeId] = useState(null);
  const [syncError, setSyncError] = useState('');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const cliModalNode = nodes.find((n) => n.id === cliModalNodeId) || null;

  const persistNode = async (nodeObj) => {
    try {
      setSyncError('');
      await apiService.saveTopologyNode({
        id: nodeObj.id,
        type: nodeObj.type,
        role: nodeObj.role,
        label: nodeObj.label,
        x: Math.round(nodeObj.x),
        y: Math.round(nodeObj.y),
        cliConnected: Boolean(nodeObj.cliConnected),
        sshConfig: stripSensitiveSshFields(nodeObj.sshConfig)
      });
    } catch (err) {
      setSyncError(err?.message || 'Failed to sync device with backend.');
    }
  };

  const addDeviceToCanvas = async (equipType, customCoords = null) => {
    const spec =
      EQUIPMENT_CATALOG.find((item) => item.type === equipType) || EQUIPMENT_CATALOG[0];
    const sameTypeCount = nodes.filter((n) => n.type === equipType).length + 1;

    const col = (nodes.length % 4) * 165;
    const row = Math.floor(nodes.length / 4) * 135;

    const newNode = {
      id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: spec.type,
      role: spec.role,
      label: `${spec.defaultPrefix}-${sameTypeCount}`,
      x: customCoords ? customCoords.x : 110 + col,
      y: customCoords ? customCoords.y : 95 + row,
      cliConnected: false,
      sshConfig: null
    };

    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    await persistNode(newNode);
  };

  const handlePaletteDragStart = (e, equipType) => {
    e.dataTransfer.setData('application/oniport-equip', equipType);
  };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    const equipType = e.dataTransfer.getData('application/oniport-equip');
    if (!equipType || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(48, Math.min(rect.width - 48, e.clientX - rect.left));
    const y = Math.max(48, Math.min(rect.height - 64, e.clientY - rect.top));
    addDeviceToCanvas(equipType, { x, y });
  };

  const handleNodeMouseDown = async (e, node) => {
    e.stopPropagation();

    if (wireMode) {
      if (!wireStartNodeId) {
        setWireStartNodeId(node.id);
        setSelectedNodeId(node.id);
      } else if (wireStartNodeId !== node.id) {
        const exists = links.some(
          (l) =>
            (l.from === wireStartNodeId && l.to === node.id) ||
            (l.from === node.id && l.to === wireStartNodeId)
        );
        if (!exists) {
          const newLink = {
            id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            from: wireStartNodeId,
            to: node.id
          };
          setLinks((prev) => [...prev, newLink]);

          try {
            setSyncError('');
            await apiService.saveTopologyLink(newLink);
          } catch (err) {
            setSyncError(err?.message || 'Failed to save connector wire.');
          }
        }
        setWireStartNodeId(null);
        setWireMode(false);
      }
      return;
    }

    setSelectedNodeId(node.id);
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setDraggingNodeId(node.id);
    setDragOffset({
      x: e.clientX - rect.left - node.x,
      y: e.clientY - rect.top - node.y
    });
  };

  const handleCanvasMouseMove = (e) => {
    if (!draggingNodeId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nextX = Math.max(48, Math.min(rect.width - 48, e.clientX - rect.left - dragOffset.x));
    const nextY = Math.max(48, Math.min(rect.height - 64, e.clientY - rect.top - dragOffset.y));

    setNodes((prev) =>
      prev.map((n) => (n.id === draggingNodeId ? { ...n, x: nextX, y: nextY } : n))
    );
  };

  const handleCanvasMouseUp = async () => {
    if (!draggingNodeId) return;
    const movedNode = nodes.find((n) => n.id === draggingNodeId);
    setDraggingNodeId(null);
    if (movedNode) {
      await persistNode(movedNode);
    }
  };

  const updateNodeLabel = (nodeId, rawLabel) => {
    const cleanLabel = sanitizeDeviceLabel(rawLabel);
    setNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, label: cleanLabel } : n))
    );
  };

  const commitNodeLabel = async (nodeId) => {
    const target = nodes.find((n) => n.id === nodeId);
    if (!target) return;
    const finalLabel = sanitizeDeviceLabel(target.label) || `Device-${nodeId.slice(-4)}`;
    const updated = { ...target, label: finalLabel };
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? updated : n)));
    await persistNode(updated);
  };

  const deleteNode = async (nodeId) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setLinks((prev) => prev.filter((l) => l.from !== nodeId && l.to !== nodeId));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
    if (wireStartNodeId === nodeId) setWireStartNodeId(null);

    try {
      setSyncError('');
      await apiService.deleteTopologyNode(nodeId);
    } catch (err) {
      setSyncError(err?.message || 'Failed to delete device from backend.');
    }
  };

  const deleteLink = async (linkId) => {
    setLinks((prev) => prev.filter((l) => l.id !== linkId));
    try {
      setSyncError('');
      if (typeof apiService.deleteTopologyLink === 'function') {
        await apiService.deleteTopologyLink(linkId);
      }
    } catch (err) {
      setSyncError(err?.message || 'Failed to delete connector wire.');
    }
  };

  const handleSaveCliConnection = (nodeId, sshConfig) => {
    const safeSshConfig = stripSensitiveSshFields(sshConfig);
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              cliConnected: true,
              sshConfig: safeSshConfig
            }
          : n
      )
    );
    setCliModalNodeId(null);
  };

  const handleDisconnectCli = (nodeId) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              cliConnected: false
            }
          : n
      )
    );
    setCliModalNodeId(null);
  };

  const clearCanvas = async () => {
    if (nodes.length === 0) return;
    const confirmed = window.confirm(
      'Delete all devices and connector wires from your saved workspace topology?'
    );
    if (!confirmed) return;

    setNodes([]);
    setLinks([]);
    setSelectedNodeId(null);
    setWireStartNodeId(null);
    setWireMode(false);

    try {
      setSyncError('');
      await apiService.clearTopologyCanvas();
    } catch (err) {
      setSyncError(err?.message || 'Failed to clear saved topology.');
    }
  };

  const connectedCount = nodes.filter((n) => n.cliConnected).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Topology Canvas &amp; Local CLI Workbench
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Drag or click equipment on the left to place nodes, wire links between them, and
            connect each device to the API via its local CLI bridge.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {wireMode && (
            <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
              {wireStartNodeId
                ? 'Select second device to complete wire'
                : 'Select first device to start wire'}
            </span>
          )}

          <button
            type="button"
            onClick={clearCanvas}
            disabled={nodes.length === 0}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-40 ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Canvas</span>
          </button>
        </div>
      </div>

      {syncError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Equipment & Wire Palette */}
        <aside
          className={`lg:col-span-3 rounded-2xl border p-4 space-y-4 ${
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Network Equipment
            </h2>
            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Click or drag onto the canvas
            </p>
          </div>

          <div className="space-y-2">
            {EQUIPMENT_CATALOG.map((item) => (
              <div
                key={item.type}
                draggable
                onDragStart={(e) => handlePaletteDragStart(e, item.type)}
                onClick={() => addDeviceToCanvas(item.type)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') addDeviceToCanvas(item.type);
                }}
                className={`group flex items-center justify-between gap-3 p-2.5 rounded-xl border cursor-pointer transition-all select-none ${
                  isDark
                    ? 'bg-slate-950/80 border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900'
                    : 'bg-slate-50 border-slate-200 hover:border-emerald-500/60 hover:bg-emerald-50/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-1.5 rounded-lg border shrink-0 ${
                      isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <EquipmentSymbol type={item.type} size="sm" connected={true} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{item.label}</div>
                    <div
                      className={`text-[10px] truncate ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0" />
              </div>
            ))}
          </div>

          {/* Connector Wire Resource */}
          <div className="pt-2 border-t border-slate-800/60 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Links &amp; Cabling
            </h3>

            <button
              type="button"
              onClick={() => {
                setWireMode((prev) => !prev);
                setWireStartNodeId(null);
              }}
              className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all ${
                wireMode
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                  : isDark
                  ? 'bg-slate-950/80 border-slate-800 hover:border-emerald-500/50 text-slate-200'
                  : 'bg-slate-50 border-slate-200 hover:border-emerald-500/60 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-1.5 rounded-lg border ${
                    wireMode
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : isDark
                      ? 'bg-slate-900 border-slate-800 text-red-400'
                      : 'bg-white border-slate-200 text-red-500'
                  }`}
                >
                  <Cable className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">
                    {wireMode ? 'Cancel Connector Wire' : 'Connector Wire'}
                  </div>
                  <div
                    className={`text-[10px] ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Link two placed devices
                  </div>
                </div>
              </div>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="w-3 h-0.5 bg-slate-500" />
                <span className="w-2 h-2 rounded-full bg-red-500" />
              </span>
            </button>
          </div>

          {/* Selected Device Quick Panel */}
          {selectedNode && (
            <div className="pt-3 border-t border-slate-800/60 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Selected Device
              </div>

              <div>
                <label className="block text-[11px] font-medium mb-1">Device Name</label>
                <input
                  type="text"
                  maxLength={32}
                  value={selectedNode.label}
                  onChange={(e) => updateNodeLabel(selectedNode.id, e.target.value)}
                  onBlur={() => commitNodeLabel(selectedNode.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  className={`w-full px-3 py-1.5 rounded-lg border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div className="text-xs flex items-center justify-between">
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Status:</span>
                <span
                  className={`font-semibold ${
                    selectedNode.cliConnected ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {selectedNode.cliConnected ? 'Connected to API' : 'Not Connected'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCliModalNodeId(selectedNode.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>CLI Bridge</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteNode(selectedNode.id)}
                  className={`p-2 rounded-xl border transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-red-400 hover:bg-red-500/15'
                      : 'bg-slate-50 border-slate-200 text-red-600 hover:bg-red-50'
                  }`}
                  aria-label="Delete selected device"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* Center Interactive Topology Canvas */}
        <div className="lg:col-span-9 space-y-3">
          <div
            ref={canvasRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            onClick={() => {
              if (!wireMode) setSelectedNodeId(null);
              if (editingLabelId) {
                commitNodeLabel(editingLabelId);
                setEditingLabelId(null);
              }
            }}
            style={{
              backgroundImage: isDark
                ? 'radial-gradient(rgba(148, 163, 184, 0.16) 1px, transparent 1px)'
                : 'radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px)',
              backgroundSize: '22px 22px'
            }}
            className={`relative w-full h-[520px] rounded-2xl border overflow-hidden select-none transition-colors ${
              wireMode
                ? 'border-emerald-500/70 cursor-crosshair'
                : isDark
                ? 'bg-slate-950 border-slate-800'
                : 'bg-slate-50 border-slate-300'
            }`}
          >
            {/* Blank Empty State */}
            {nodes.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-3 ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 text-emerald-400'
                      : 'bg-white border-slate-200 text-emerald-600'
                  }`}
                >
                  <Cable className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold">Topology Canvas Ready</p>
                <p
                  className={`text-xs max-w-sm mt-1 leading-relaxed ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Click or drag any equipment symbol from the left panel onto this grid, then use
                  Connector Wire to link devices together.
                </p>
              </div>
            )}

            {/* SVG Layer for Connector Wires & Endpoint Indicator Lights */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {links.map((link) => {
                const fromNode = nodes.find((n) => n.id === link.from);
                const toNode = nodes.find((n) => n.id === link.to);
                if (!fromNode || !toNode) return null;

                const bothConnected = fromNode.cliConnected && toNode.cliConnected;
                const lineStroke = bothConnected ? '#10b981' : '#ef4444';

                const dx = toNode.x - fromNode.x;
                const dy = toNode.y - fromNode.y;
                const dist = Math.hypot(dx, dy) || 1;
                const ux = dx / dist;
                const uy = dy / dist;

                const lightOffset = Math.min(34, dist * 0.25);
                const startLightX = fromNode.x + ux * lightOffset;
                const startLightY = fromNode.y + uy * lightOffset;
                const endLightX = toNode.x - ux * lightOffset;
                const endLightY = toNode.y - uy * lightOffset;

                return (
                  <g key={link.id}>
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={lineStroke}
                      strokeWidth="2.4"
                      strokeDasharray={bothConnected ? undefined : '5 4'}
                      opacity="0.85"
                    />
                    <circle
                      cx={startLightX}
                      cy={startLightY}
                      r="5"
                      fill={fromNode.cliConnected && bothConnected ? '#10b981' : '#ef4444'}
                      stroke={isDark ? '#020617' : '#ffffff'}
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={endLightX}
                      cy={endLightY}
                      r="5"
                      fill={toNode.cliConnected && bothConnected ? '#10b981' : '#ef4444'}
                      stroke={isDark ? '#020617' : '#ffffff'}
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Placed Equipment Nodes */}
            {nodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isWireOrigin = wireStartNodeId === node.id;

              return (
                <div
                  key={node.id}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  onMouseDown={(e) => handleNodeMouseDown(e, node)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setCliModalNodeId(node.id);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute flex flex-col items-center cursor-grab active:cursor-grabbing group"
                >
                  {/* Device Icon Card */}
                  <div
                    className={`relative w-14 h-14 rounded-2xl border flex items-center justify-center shadow-lg transition-all ${
                      isWireOrigin
                        ? 'border-amber-400 ring-4 ring-amber-400/20 bg-slate-900'
                        : isSelected
                        ? 'border-emerald-400 ring-4 ring-emerald-500/20 bg-slate-900'
                        : node.cliConnected
                        ? isDark
                          ? 'bg-slate-900 border-emerald-500/60'
                          : 'bg-white border-emerald-500'
                        : isDark
                        ? 'bg-slate-900/95 border-slate-700 hover:border-slate-500'
                        : 'bg-white border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <EquipmentSymbol type={node.type} size="md" connected={node.cliConnected} />

                    <span
                      className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 ${
                        isDark ? 'border-slate-950' : 'border-white'
                      } ${node.cliConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    />
                  </div>

                  {/* Click-to-Rename Label */}
                  <div className="mt-1.5 flex flex-col items-center">
                    {editingLabelId === node.id ? (
                      <input
                        type="text"
                        autoFocus
                        maxLength={32}
                        value={node.label}
                        onChange={(e) => updateNodeLabel(node.id, e.target.value)}
                        onBlur={() => {
                          commitNodeLabel(node.id);
                          setEditingLabelId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.currentTarget.blur();
                          }
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-24 px-1.5 py-0.5 text-center text-[11px] font-mono font-bold rounded bg-slate-900 text-white border border-emerald-400 focus:outline-none"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingLabelId(node.id);
                        }}
                        title="Click to rename device"
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-colors ${
                          isDark
                            ? 'bg-slate-900/90 text-slate-100 hover:text-emerald-400'
                            : 'bg-white/95 text-slate-900 border border-slate-200 hover:text-emerald-600'
                        }`}
                      >
                        {node.label}
                      </button>
                    )}

                    {/* Connection State Pill */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCliModalNodeId(node.id);
                      }}
                      className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                        node.cliConnected
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35 hover:bg-emerald-500/25'
                          : 'bg-amber-500/15 text-amber-400 border-amber-500/35 hover:bg-amber-500/25'
                      }`}
                    >
                      {node.cliConnected ? 'Connected' : 'Not Connected'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Canvas Footer Summary Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border text-[11px] font-mono ${
              isDark
                ? 'bg-slate-900/70 border-slate-800 text-slate-400'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <div>
              Devices on Canvas: <strong className="text-emerald-400">{nodes.length}</strong> &bull;
              Connector Wires: <strong className="text-emerald-400">{links.length}</strong> &bull;
              Connected to API: <strong className="text-emerald-400">{connectedCount}</strong>
            </div>
            <div>
              Click device label to rename &bull; Click status badge or double-click node for CLI
              Bridge
            </div>
          </div>
        </div>
      </div>

      {/* Live Canvas Devices & CLI Status Table Beneath Canvas */}
      <section
        className={`rounded-2xl border overflow-hidden ${
          isDark ? 'bg-slate-900/75 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div
          className={`px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div>
            <h2 className="text-base font-bold">
              Canvas Devices &amp; Local CLI Connection Status
            </h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Every device placed on the canvas appears here as Not Connected until its local CLI
              bridge connects to the API.
            </p>
          </div>
          <span
            className={`text-xs font-mono px-3 py-1 rounded-full self-start sm:self-auto ${
              isDark ? 'bg-slate-950 text-slate-300 border border-slate-800' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Total Devices: {nodes.length}
          </span>
        </div>

        {nodes.length === 0 ? (
          <div className={`p-8 text-center text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            No devices on the canvas yet. Drag or click any equipment from the palette above to
            populate this table.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                    isDark
                      ? 'border-slate-800 bg-slate-950/60 text-slate-400'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <th className="py-3 px-6">Device Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Local Target</th>
                  <th className="py-3 px-4">API / CLI Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDark ? 'divide-slate-800/70' : 'divide-slate-200'}`}>
                {nodes.map((node) => (
                  <tr
                    key={node.id}
                    className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3.5 px-6 font-mono font-bold">{node.label}</td>
                    <td className="py-3.5 px-4 uppercase font-semibold">{node.type}</td>
                    <td className={`py-3.5 px-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {node.role}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {node.sshConfig?.hostIp
                        ? `${node.sshConfig.hostIp}:${node.sshConfig.port || '22'}`
                        : 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-4">
                      {node.cliConnected ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Connected to API
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Not Connected
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCliModalNodeId(node.id)}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
                        >
                          {node.cliConnected ? 'Manage CLI' : 'Connect CLI'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNode(node.id)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            isDark
                              ? 'border-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/10'
                              : 'border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50'
                          }`}
                          aria-label={`Remove ${node.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Connector Wires Table (visible when at least one wire exists) */}
      {links.length > 0 && (
        <section
          className={`rounded-2xl border overflow-hidden ${
            isDark ? 'bg-slate-900/75 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className={`px-6 py-3.5 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <h3 className="text-sm font-bold">Active Connector Wires</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                    isDark
                      ? 'border-slate-800 bg-slate-950/60 text-slate-400'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <th className="py-2.5 px-6">Endpoint A</th>
                  <th className="py-2.5 px-4">Endpoint B</th>
                  <th className="py-2.5 px-4">Indicator State</th>
                  <th className="py-2.5 px-6 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800/70' : 'divide-slate-200'}`}>
                {links.map((link) => {
                  const fromNode = nodes.find((n) => n.id === link.from);
                  const toNode = nodes.find((n) => n.id === link.to);
                  if (!fromNode || !toNode) return null;
                  const active = fromNode.cliConnected && toNode.cliConnected;

                  return (
                    <tr key={link.id}>
                      <td className="py-3 px-6 font-mono font-semibold">{fromNode.label}</td>
                      <td className="py-3 px-4 font-mono font-semibold">{toNode.label}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                            active ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              active ? 'bg-emerald-400' : 'bg-red-500'
                            }`}
                          />
                          {active
                            ? 'Green (Both Endpoints Connected)'
                            : 'Red (Awaiting CLI Connection on Both Ends)'}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => deleteLink(link.id)}
                          className="text-xs text-red-400 hover:underline"
                        >
                          Remove Wire
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Local CLI Bridge Modal */}
      {cliModalNode && (
        <SshBridgeModal
          node={cliModalNode}
          theme={theme}
          onClose={() => setCliModalNodeId(null)}
          onSaveConnection={handleSaveCliConnection}
          onDisconnect={handleDisconnectCli}
        />
      )}
    </div>
  );
}