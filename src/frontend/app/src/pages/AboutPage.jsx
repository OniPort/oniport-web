import React from 'react';
import { ArrowLeft, ArrowRight, Compass, Terminal, Layers } from 'lucide-react';
import OniPortLogo from '../components/OniPortLogo.jsx';

export default function AboutPage({
  theme = 'dark',
  isAuthenticated = true,
  onNavigate,
  onBackToAuth
}) {
  const isDark = theme === 'dark';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
      {/* Optional Return Bar when viewed from Auth Page */}
      {!isAuthenticated && (
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
          <OniPortLogo theme={theme} size="sm" />
          <button
            type="button"
            onClick={onBackToAuth}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </button>
        </div>
      )}

      {/* Header */}
      <header className="space-y-3">
        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          Overview
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          About OniPort
        </h1>
        <p
          className={`text-sm sm:text-base leading-relaxed ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          OniPort is a single-domain network topology and local CLI bridge workspace designed so
          engineers, students, and lab operators can model infrastructure visually, verify real
          device connectivity explicitly, and prepare telemetry pipelines without clutter.
        </p>
      </header>

      {/* Detailed Walkthrough Sections */}
      <div className="space-y-6">
        <section
          className={`rounded-2xl border p-6 sm:p-8 space-y-3 ${
            isDark
              ? 'bg-slate-900/75 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-2.5 text-emerald-400">
            <Compass className="w-5 h-5" />
            <h2 className="text-lg font-bold text-inherit">
              1. Clean Canvas Philosophy
            </h2>
          </div>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Every session in OniPort begins with an intentional blank canvas rather than pre-filled
            demo topologies or fabricated traffic graphs. When you place a router, switch, firewall,
            access point, wireless access controller, endpoint, or edge cloud onto the grid, the
            platform records that node accurately as unconfigured until you attach it to a real local
            target.
          </p>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Connector wires placed between nodes render red indicator lights at both ends while
            either side remains unlinked, turning green only after both endpoints establish an
            active local CLI bridge to the API.
          </p>
        </section>

        <section
          className={`rounded-2xl border p-6 sm:p-8 space-y-3 ${
            isDark
              ? 'bg-slate-900/75 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-2.5 text-emerald-400">
            <Terminal className="w-5 h-5" />
            <h2 className="text-lg font-bold text-inherit">
              2. Connecting Topology Nodes to Local CLI Sessions
            </h2>
          </div>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Network labs and local virtualization environments such as eNSP, GNS3, EVE-NG, or local
            Linux hosts expose management interfaces over local IP addresses and SSH or console
            ports. OniPort bridges your browser topology with those local sessions by storing explicit
            per-device connection parameters—target host IP, port, protocol, and CLI username—and
            syncing connection state through the backend API layer.
          </p>
        </section>

        <section
          className={`rounded-2xl border p-6 sm:p-8 space-y-3 ${
            isDark
              ? 'bg-slate-900/75 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-2.5 text-emerald-400">
            <Layers className="w-5 h-5" />
            <h2 className="text-lg font-bold text-inherit">
              3. Staged Telemetry &amp; Anomaly Rollout
            </h2>
          </div>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Rather than displaying synthetic metrics before collectors are deployed, OniPort
            separates topology modeling from telemetry ingestion. The Telemetry module stays cleanly
            staged for real resource polling, interface counter streams, and future machine-learning
            anomaly detection models once your backend collector pipeline is active.
          </p>
        </section>
      </div>

      {/* Bottom Action */}
      {isAuthenticated && (
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('build')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs sm:text-sm hover:bg-emerald-400 transition-colors"
          >
            <span>Build Topology</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className={`px-5 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
              isDark
                ? 'border-slate-800 text-slate-300 hover:bg-slate-900'
                : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Read Terms of Use
          </button>
        </div>
      )}
    </div>
  );
}