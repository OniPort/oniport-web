import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight,
  Network,
  Activity,
  Layers,
  BookOpen
} from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'slide-topology',
    eyebrow: 'Interactive Network Design',
    title: 'Draw your network topology before writing a single command.',
    description:
      'Place routers, switches, firewalls, access points, controllers, and endpoints onto a clean engineering canvas, wire them together, and label each node to match your physical or virtual lab.',
    image: '/images/hero-topology.jpeg',
    ctaLabel: 'Open Build Canvas',
    targetPage: 'build'
  },
  {
    id: 'slide-workspace',
    eyebrow: 'Single-Domain Control Plane',
    title: 'One workspace bridging browser topologies and local CLI shells.',
    description:
      'Keep every device in a clear disconnected state until you explicitly attach its local SSH bridge to the API, turning red link endpoints into active verified paths.',
    image: '/images/hero-workspace.jpeg',
    ctaLabel: 'Explore Solutions',
    targetPage: 'solutions'
  },
  {
    id: 'slide-telemetry',
    eyebrow: 'Staged Telemetry & Anomaly Rollout',
    title: 'Built to grow from live device polling to automated anomaly scoring.',
    description:
      'Once your CLI links are active, OniPort provides a dedicated telemetry stage for real interface readings, resource trends, and future machine learning anomaly detection.',
    image: '/images/hero-telemetry.jpeg',
    ctaLabel: 'View Telemetry',
    targetPage: 'telemetry'
  }
];

const MODULE_CARDS = [
  {
    id: 'card-build',
    title: 'Build',
    description:
      'Interactive topology canvas with equipment symbols, red-to-green connector wires, device status table, and local CLI bridge configuration.',
    actionText: 'Launch Topology Canvas',
    page: 'build',
    icon: Network
  },
  {
    id: 'card-telemetry',
    title: 'Telemetry',
    description:
      'Dedicated rollout workspace reserved for real device readings, link health streams, and future anomaly detection models.',
    actionText: 'Open Telemetry Shell',
    page: 'telemetry',
    icon: Activity
  },
  {
    id: 'card-solutions',
    title: 'Solutions',
    description:
      'See how OniPort separates visual topology modeling, explicit CLI state verification, and staged telemetry collection.',
    actionText: 'Read Capabilities',
    page: 'solutions',
    icon: Layers
  },
  {
    id: 'card-about',
    title: 'About OniPort',
    description:
      'A detailed walkthrough of the engineering philosophy behind OniPort and how each module fits into your workflow.',
    actionText: 'Read Full Overview',
    page: 'about',
    icon: BookOpen
  }
];

export default function HomePage({ theme = 'dark', onNavigate }) {
  const isDark = theme === 'dark';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-12">
      {/* Rotating Hero Showcase */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-800/80 shadow-2xl min-h-[420px] sm:min-h-[480px] flex items-end">
        {/* Background Slides */}
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.title}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              idx === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))}

        {/* Readability Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/45 to-transparent" />

        {/* Foreground Content */}
        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
              {currentSlide.eyebrow}
            </span>

            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-white tracking-tight leading-tight">
              {currentSlide.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {currentSlide.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(currentSlide.targetPage)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs sm:text-sm hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/25"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-semibold text-xs sm:text-sm backdrop-blur-md transition-colors"
              >
                <span>Learn How It Works</span>
              </button>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            <div className="flex items-center gap-1.5 mr-2">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeIndex ? 'w-7 bg-emerald-400' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="p-2.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-slate-200 border border-white/15 backdrop-blur-md transition-colors"
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handlePrev}
              className="p-2.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-slate-200 border border-white/15 backdrop-blur-md transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="p-2.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-slate-200 border border-white/15 backdrop-blur-md transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Platform Navigation Cards */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Workspace Overview
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Select any section below to open the topology builder, inspect staged modules, or read
            platform documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODULE_CARDS.map((card) => {
            const IconComponent = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.page)}
                className={`group text-left p-6 rounded-2xl border transition-all flex flex-col justify-between gap-6 ${
                  isDark
                    ? 'bg-slate-900/75 border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900'
                    : 'bg-white border-slate-200 hover:border-emerald-500/60 shadow-sm hover:shadow-md'
                }`}
              >
                <div className="space-y-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                      isDark
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base">{card.title}</h3>
                  <p
                    className={`text-xs leading-relaxed ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {card.description}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                  <span>{card.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}