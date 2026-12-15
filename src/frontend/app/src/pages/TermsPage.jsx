import React from 'react';
import { ArrowLeft, Shield, KeyRound, Server, Clock } from 'lucide-react';
import OniPortLogo from '../components/OniPortLogo.jsx';

const POLICY_SECTIONS = [
  {
    id: 'terms-account',
    title: '1. Account Access & Workspace Ownership',
    body: 'Each OniPort workspace account is intended for individual engineers, lab administrators, or authorized organizational teams. You are responsible for maintaining the confidentiality of your sign-in credentials and any profile or organization details saved under your account.',
    icon: Shield
  },
  {
    id: 'terms-targets',
    title: '2. Authorized Network Targets Only',
    body: 'You may only bind OniPort topology nodes and local CLI bridge configurations to network devices, virtual lab nodes, routers, switches, firewalls, or hosts that you own or have explicit written authorization to administer.',
    icon: Server
  },
  {
    id: 'terms-credentials',
    title: '3. Local CLI Credentials & Session Boundaries',
    body: 'Connection parameters entered in the Local CLI Bridge modal (such as local IP addresses, ports, usernames, and session secrets) are scoped strictly to establishing your authorized bridge with the backend API. Do not store shared production root secrets in unencrypted browser storage.',
    icon: KeyRound
  },
  {
    id: 'terms-phased',
    title: '4. Phased Platform Capabilities',
    body: 'OniPort separates active topology modeling and local CLI state tracking from staged telemetry and anomaly detection modules. Staged modules will only display live operational data once compatible backend collectors are explicitly configured and connected.',
    icon: Clock
  }
];

export default function TermsPage({
  theme = 'dark',
  isAuthenticated = true,
  onBackToAuth
}) {
  const isDark = theme === 'dark';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
      {/* Return Bar when viewed from Auth Page */}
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
      <header className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          Usage &amp; Governance
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Terms of Use</h1>
        <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Operational guidelines governing workspace access, local CLI bridge usage, and
          authorized lab or infrastructure management on OniPort.
        </p>
      </header>

      {/* Policy Sections */}
      <div className="space-y-4">
        {POLICY_SECTIONS.map((section) => {
          const IconComponent = section.icon;
          return (
            <section
              key={section.id}
              className={`rounded-2xl border p-6 space-y-2.5 ${
                isDark
                  ? 'bg-slate-900/75 border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2.5 text-emerald-400">
                <IconComponent className="w-4 h-4 shrink-0" />
                <h2 className="text-base font-bold text-inherit">{section.title}</h2>
              </div>
              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {section.body}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}