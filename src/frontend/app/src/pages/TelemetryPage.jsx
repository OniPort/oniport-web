import React, { useState, useEffect } from 'react';
import { Activity, Cpu, Radio, ArrowRight, RefreshCw } from 'lucide-react';
import { apiService } from '../services/api.js';

const ROLLOUT_SLOTS = [
  {
    step: '01',
    key: 'stage01',
    title: 'Resource & System Polling',
    description:
      'Reserved for real processor, memory, and uptime samples streamed from devices after their local CLI bridges are linked to the API.',
    icon: Cpu
  },
  {
    step: '02',
    key: 'stage02',
    title: 'Interface & Link State Streams',
    description:
      'Reserved for live port counters, link state transitions, and latency measurements across wired and wireless topologies.',
    icon: Radio
  },
  {
    step: '03',
    key: 'stage03',
    title: 'Anomaly Detection Scoring',
    description:
      'Reserved for automated behavioral anomaly scoring once baseline device telemetry streams are active.',
    icon: Activity
  }
];

function sanitizeStatusText(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 80);
  return cleaned || fallback;
}

export default function TelemetryPage({ theme = 'dark', nodes = [], links = [], onNavigate }) {
  const isDark = theme === 'dark';
  const localConnectedDevices = nodes.filter((n) => n.cliConnected).length;

  const [telemetryData, setTelemetryData] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchTelemetryStatus = async () => {
    setIsSyncing(true);
    try {
      const data = await apiService.getTelemetryStatus();
      if (data && typeof data === 'object') {
        setTelemetryData(data);
      }
    } catch {
      // Fall back cleanly to local hydrated canvas state if telemetry collector is offline
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchTelemetryStatus();
  }, []);

  const stagedDevicesCount =
    typeof telemetryData?.totalDevices === 'number'
      ? telemetryData.totalDevices
      : nodes.length;

  const connectedBridgesCount =
    typeof telemetryData?.connectedBridges === 'number'
      ? telemetryData.connectedBridges
      : localConnectedDevices;

  const wiresPlacedCount =
    typeof telemetryData?.totalLinks === 'number'
      ? telemetryData.totalLinks
      : links.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Telemetry &amp; Anomaly Detection
          </h1>
          <p
            className={`text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            This workspace is coming soon — bridge readiness and collector pipeline stages are
            synced live with your saved topology.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            disabled={isSyncing}
            onClick={fetchTelemetryStatus}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors disabled:opacity-50 ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
            aria-label="Refresh telemetry readiness"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Status'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('build')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors"
          >
            <span>Open Build Canvas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Topology Bridge Readiness Summary */}
      <div
        className={`rounded-2xl border p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 ${
          isDark ? 'bg-slate-900/75 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div
          className={`p-4 rounded-xl border ${
            isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Staged Canvas Devices
          </div>
          <div className="text-2xl font-extrabold font-mono mt-1">{stagedDevicesCount}</div>
        </div>

        <div
          className={`p-4 rounded-xl border ${
            isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            API-Connected CLI Bridges
          </div>
          <div className="text-2xl font-extrabold font-mono text-emerald-400 mt-1">
            {connectedBridgesCount}
          </div>
        </div>

        <div
          className={`p-4 rounded-xl border ${
            isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Connector Wires Placed
          </div>
          <div className="text-2xl font-extrabold font-mono mt-1">{wiresPlacedCount}</div>
        </div>
      </div>

      {/* Three Staged Rollout Slots */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {ROLLOUT_SLOTS.map((slot) => {
          const IconComponent = slot.icon;
          const stageStatus = sanitizeStatusText(
            telemetryData?.stages?.[slot.key],
            'Awaiting live collector stream'
          );

          return (
            <div
              key={slot.step}
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-6 ${
                isDark
                  ? 'bg-slate-900/60 border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    STAGE {slot.step}
                  </span>
                  <div
                    className={`p-2 rounded-lg border ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-400'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                </div>

                <h2 className="text-base font-bold">{slot.title}</h2>
                <p
                  className={`text-xs leading-relaxed ${
                    isDark ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  {slot.description}
                </p>
              </div>

              <div
                className={`pt-3 border-t text-[11px] font-mono ${
                  isDark
                    ? 'border-slate-800 text-slate-500'
                    : 'border-slate-200 text-slate-500'
                }`}
              >
                {stageStatus}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}