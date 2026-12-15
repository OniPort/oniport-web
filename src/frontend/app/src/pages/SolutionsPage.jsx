import React from 'react';
import { Layers, Wifi, Terminal, Activity, ArrowRight } from 'lucide-react';

const CAPABILITIES = [
  {
    id: 'cap-single-domain',
    title: 'Single-Domain Control Plane',
    description:
      'Consolidate topology design, local CLI bridge bindings, and live connection state inside a single browser workspace without juggling disconnected desktop utilities.',
    highlights: [
      'Consistent workspace state across Build, Telemetry, and Profile views',
      'Clean separation between unconfigured canvas nodes and API-linked devices',
      'Direct REST and WebSocket readiness via centralized API service contracts'
    ],
    icon: Layers
  },
  {
    id: 'cap-wired-wireless',
    title: 'Wired & Wireless Topology Modeling',
    description:
      'Model campus backbones, data center segments, and wireless controller fabrics on one canvas using dedicated symbols for routers, switches, firewalls, APs, WACs, endpoints, and edge boundaries.',
    highlights: [
      'Drag-and-drop or click-to-place equipment palette with inline device renaming',
      'Explicit Connector Wire tool showing red endpoint lights until both sides link to the API',
      'Real-time device inventory table synchronized automatically beneath the canvas'
    ],
    icon: Wifi
  },
  {
    id: 'cap-cli-bridge',
    title: 'Explicit Local CLI Connection State',
    description:
      'Every device starts in a clearly marked Not Connected state until you bind its local management IP, port, protocol, and CLI credentials to your API bridge.',
    highlights: [
      'Per-device Local CLI Bridge modal for SSHv2, collector tunnels, or console bridges',
      'Visual distinction between unlinked drafts and verified API-connected nodes',
      'One-click disconnect or credential update from the canvas or inventory table'
    ],
    icon: Terminal
  },
  {
    id: 'cap-staged-telemetry',
    title: 'Staged Telemetry & Anomaly Rollout',
    description:
      'Built for incremental engineering: validate your topology and CLI bindings first, then attach real telemetry collectors and anomaly detection pipelines without synthetic placeholder metrics.',
    highlights: [
      'Zero fake telemetry charts or fabricated latency numbers',
      'Dedicated rollout slots for system polling, interface counters, and anomaly scoring',
      'Live readiness counters tied directly to your active Build topology'
    ],
    icon: Activity
  }
];

export default function SolutionsPage({ theme = 'dark', onNavigate }) {
  const isDark = theme === 'dark';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Solutions
          </h1>
          <p
            className={`text-xs sm:text-sm mt-2 leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            OniPort is structured around clear operational boundaries: design your network layout,
            verify local CLI reachability per node, and scale into real-time telemetry.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('build')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors self-start sm:self-auto"
        >
          <span>Build Canvas</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Capability Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CAPABILITIES.map((cap) => {
          const IconComponent = cap.icon;
          return (
            <section
              key={cap.id}
              className={`rounded-2xl border p-6 sm:p-7 flex flex-col justify-between gap-6 ${
                isDark
                  ? 'bg-slate-900/75 border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                      isDark
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold tracking-tight">{cap.title}</h2>
                </div>

                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {cap.description}
                </p>

                <ul className="space-y-2 pt-1">
                  {cap.highlights.map((item) => (
                    <li
                      key={item}
                      className={`text-xs flex items-start gap-2.5 ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}