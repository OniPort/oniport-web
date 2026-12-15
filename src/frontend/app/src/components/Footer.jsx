import React from 'react';
import OniPortLogo from './OniPortLogo.jsx';

export default function Footer({ theme = 'dark', onNavigate }) {
  const isDark = theme === 'dark';

  const footerLinks = [
    { id: 'home', label: 'Home' },
    { id: 'build', label: 'Build' },
    { id: 'telemetry', label: 'Telemetry' },
    { id: 'solutions', label: 'Solutions' },
    { id: 'about', label: 'About' },
    { id: 'terms', label: 'Terms of Use' },
    { id: 'profile', label: 'Profile' }
  ];

  return (
    <footer
      className={`border-t mt-16 transition-colors ${
        isDark
          ? 'bg-slate-950 border-slate-800/80 text-slate-400'
          : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <OniPortLogo theme={theme} size="sm" />
          <p className="text-xs max-w-md leading-relaxed">
            Unified single-domain topology modeling, local CLI bridge execution, and staged
            network telemetry workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {footerLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`text-xs font-medium transition-colors ${
                isDark ? 'hover:text-emerald-400' : 'hover:text-emerald-600'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`border-t py-4 px-4 sm:px-6 lg:px-8 text-[11px] ${
          isDark ? 'border-slate-900 text-slate-500' : 'border-slate-200/80 text-slate-500'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} OniPort. All rights reserved.</span>
          <span>Single-Domain Network Control Workspace</span>
        </div>
      </div>
    </footer>
  );
}