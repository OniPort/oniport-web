import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import AuthPage from './pages/AuthPage.jsx';
import HomePage from './pages/HomePage.jsx';
import BuildPage from './pages/BuildPage.jsx';
import TelemetryPage from './pages/TelemetryPage.jsx';
import SolutionsPage from './pages/SolutionsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { apiService } from './services/api.js';

const DEFAULT_PROFILE = {
  accountType: 'individual',
  fullName: '',
  username: 'engineer',
  email: '',
  organization: '',
  roleTitle: '',
  bio: '',
  avatarUrl: ''
};

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [activePage, setActivePage] = useState('auth'); // 'auth' | 'home' | 'build' | 'telemetry' | 'solutions' | 'about' | 'terms' | 'profile'
  const [publicView, setPublicView] = useState(null); // 'about' | 'terms' when opened from AuthPage

  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  // Shared topology canvas state hydrated from PostgreSQL per authenticated user
  const [canvasNodes, setCanvasNodes] = useState([]);
  const [canvasLinks, setCanvasLinks] = useState([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const hydrateWorkspace = useCallback(async (fallbackUser = null) => {
    const [serverProfile, topology] = await Promise.all([
      apiService.getProfile(),
      apiService.getTopology()
    ]);

    setProfile((prev) => ({
      ...DEFAULT_PROFILE,
      ...prev,
      ...(fallbackUser || {}),
      ...(serverProfile || {})
    }));

    setCanvasNodes(Array.isArray(topology?.nodes) ? topology.nodes : []);
    setCanvasLinks(Array.isArray(topology?.links) ? topology.links : []);
  }, []);

  // Restore HttpOnly cookie session + saved PostgreSQL topology on reload
  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        await hydrateWorkspace();
        if (!isMounted) return;
        setIsAuthenticated(true);
        setActivePage((prev) => (prev === 'auth' ? 'home' : prev));
      } catch {
        if (!isMounted) return;
        setIsAuthenticated(false);
      } finally {
        if (isMounted) setIsBootstrapping(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [hydrateWorkspace]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAuthenticate = async (authUser) => {
    setProfile((prev) => ({
      ...prev,
      username: authUser?.username || prev.username,
      email: authUser?.email || prev.email,
      fullName: authUser?.fullName || authUser?.username || prev.fullName
    }));

    setIsAuthenticated(true);
    setPublicView(null);
    setActivePage('home');

    try {
      await hydrateWorkspace(authUser);
    } catch {
      // If initial workspace hydration fails right after auth, keep authenticated session active
    }
  };

  const handleSignOut = async () => {
    try {
      await apiService.logout();
    } catch {
      // Proceed with local session teardown even if network request fails
    }

    // Clear in-memory UI state only; PostgreSQL retains topology until explicitly deleted
    setIsAuthenticated(false);
    setPublicView(null);
    setActivePage('auth');
    setProfile(DEFAULT_PROFILE);
    setCanvasNodes([]);
    setCanvasLinks([]);
  };

  const handleNavigate = (targetPage) => {
    setActivePage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDark = theme === 'dark';

  if (isBootstrapping) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center transition-colors ${
          isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-3 text-sm font-medium text-emerald-500">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
          Restoring OniPort workspace...
        </div>
      </div>
    );
  }

  // Unauthenticated gate (with optional public About / Terms of Use views)
  if (!isAuthenticated) {
    if (publicView === 'about') {
      return (
        <div
          className={`min-h-screen transition-colors ${
            isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
          }`}
        >
          <AboutPage
            theme={theme}
            isAuthenticated={false}
            onBackToAuth={() => setPublicView(null)}
          />
        </div>
      );
    }

    if (publicView === 'terms') {
      return (
        <div
          className={`min-h-screen transition-colors ${
            isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
          }`}
        >
          <TermsPage
            theme={theme}
            isAuthenticated={false}
            onBackToAuth={() => setPublicView(null)}
          />
        </div>
      );
    }

    return (
      <AuthPage
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onAuthenticate={handleAuthenticate}
        onOpenPublicPage={(page) => setPublicView(page)}
      />
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activePage={activePage}
        onNavigate={handleNavigate}
        profile={profile}
        canvasNodes={canvasNodes}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage theme={theme} onNavigate={handleNavigate} />
        )}

        {activePage === 'build' && (
          <BuildPage
            theme={theme}
            nodes={canvasNodes}
            setNodes={setCanvasNodes}
            links={canvasLinks}
            setLinks={setCanvasLinks}
          />
        )}

        {activePage === 'telemetry' && (
          <TelemetryPage
            theme={theme}
            nodes={canvasNodes}
            links={canvasLinks}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'solutions' && (
          <SolutionsPage theme={theme} onNavigate={handleNavigate} />
        )}

        {activePage === 'about' && (
          <AboutPage
            theme={theme}
            isAuthenticated={true}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'terms' && (
          <TermsPage theme={theme} isAuthenticated={true} />
        )}

        {activePage === 'profile' && (
          <ProfilePage
            theme={theme}
            profile={profile}
            onUpdateProfile={(updated) => setProfile(updated)}
          />
        )}
      </main>

      <Footer theme={theme} onNavigate={handleNavigate} />
    </div>
  );
}