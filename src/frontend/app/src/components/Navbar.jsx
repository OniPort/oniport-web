import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  ArrowUpRight,
  Layers,
  Cpu,
  Terminal
} from 'lucide-react';
import OniPortLogo from './OniPortLogo.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'build', label: 'Build' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'about', label: 'About' },
  { id: 'terms', label: 'Terms of Use' }
];

const QUICK_JUMP_TARGETS = [
  {
    id: 'jump-home',
    title: 'Home Overview',
    category: 'Page',
    page: 'home',
    keywords: 'home landing overview showcase'
  },
  {
    id: 'jump-build',
    title: 'Build Topology Canvas',
    category: 'Workspace',
    page: 'build',
    keywords: 'build topology canvas router switch firewall ap wac connector wire cli ssh'
  },
  {
    id: 'jump-telemetry',
    title: 'Telemetry & Anomaly Rollout',
    category: 'Module',
    page: 'telemetry',
    keywords: 'telemetry metrics monitoring anomaly detection rollout'
  },
  {
    id: 'jump-solutions',
    title: 'Solutions & Architecture',
    category: 'Page',
    page: 'solutions',
    keywords: 'solutions architecture hybrid control wireless wired'
  },
  {
    id: 'jump-about',
    title: 'About OniPort',
    category: 'Documentation',
    page: 'about',
    keywords: 'about platform engineering guide documentation'
  },
  {
    id: 'jump-terms',
    title: 'Terms of Use',
    category: 'Policy',
    page: 'terms',
    keywords: 'terms of use policy rules security credentials'
  },
  {
    id: 'jump-profile',
    title: 'Profile & Organization Settings',
    category: 'Account',
    page: 'profile',
    keywords: 'profile account avatar company owner bio settings'
  }
];

export default function Navbar({
  theme = 'dark',
  onToggleTheme,
  activePage,
  onNavigate,
  profile,
  canvasNodes = [],
  onSignOut
}) {
  const isDark = theme === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchedTargets = normalizedQuery
    ? [
        ...QUICK_JUMP_TARGETS.filter(
          (item) =>
            item.title.toLowerCase().includes(normalizedQuery) ||
            item.keywords.includes(normalizedQuery)
        ),
        ...canvasNodes
          .filter(
            (node) =>
              node.label.toLowerCase().includes(normalizedQuery) ||
              node.type.toLowerCase().includes(normalizedQuery)
          )
          .map((node) => ({
            id: `node-${node.id}`,
            title: `${node.label} (${node.type.toUpperCase()})`,
            category: node.cliConnected ? 'Connected Node' : 'Canvas Node',
            page: 'build'
          }))
      ]
    : [];

  const handleSelectSuggestion = (page) => {
    onNavigate(page);
    setSearchQuery('');
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDark
          ? 'bg-slate-950/90 border-slate-800/90 text-slate-100'
          : 'bg-white/90 border-slate-200 text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => handleSelectSuggestion('home')}
          className="focus:outline-none shrink-0"
          aria-label="Go to OniPort Home"
        >
          <OniPortLogo theme={theme} size="md" />
        </button>

        {/* Center-Left: Instant Autocomplete Search */}
        <div ref={searchRef} className="relative flex-1 max-w-xs hidden sm:block">
          <div className="relative">
            <Search
              className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Type a letter to jump..."
              className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                isDark
                  ? 'bg-slate-900/90 border-slate-800 text-slate-100 placeholder:text-slate-500'
                  : 'bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          {searchOpen && normalizedQuery.length > 0 && (
            <div
              className={`absolute left-0 right-0 mt-2 rounded-xl border shadow-2xl overflow-hidden z-50 ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              {matchedTargets.length > 0 ? (
                <ul className="max-h-64 overflow-y-auto divide-y divide-slate-800/40">
                  {matchedTargets.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSuggestion(item.page)}
                        className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                          isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.page === 'build' ? (
                            <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : item.page === 'telemetry' ? (
                            <Cpu className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                          <span className="font-medium truncate">{item.title}</span>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 inline-flex items-center gap-1 ${
                            isDark
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.category}
                          <ArrowUpRight className="w-2.5 h-2.5" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div
                  className={`px-4 py-3 text-xs ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  No matching page or canvas device found.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSuggestion(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950'
                    : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className={`p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-emerald-400 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            aria-label="Toggle color theme"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Profile Pill */}
          <button
            type="button"
            onClick={() => handleSelectSuggestion('profile')}
            className={`hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs font-medium transition-colors ${
              activePage === 'profile'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                : isDark
                ? 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-800 hover:border-slate-300'
            }`}
          >
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.username}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-bold text-[11px] flex items-center justify-center uppercase">
                {(profile?.username || 'U').charAt(0)}
              </span>
            )}
            <span className="max-w-[110px] truncate">@{profile?.username || 'engineer'}</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`lg:hidden p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-t px-4 pt-3 pb-5 space-y-3 ${
            isDark
              ? 'bg-slate-950 border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Mobile Search */}
          <div className="relative sm:hidden">
            <Search
              className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pages or canvas nodes..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-100'
                  : 'bg-slate-100 border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSuggestion(item.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950'
                      : isDark
                      ? 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-800/50 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleSelectSuggestion('profile')}
              className={`flex-1 px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold border ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-200'
                  : 'bg-slate-100 border-slate-200 text-slate-800'
              }`}
            >
              Profile (@{profile?.username || 'engineer'})
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}