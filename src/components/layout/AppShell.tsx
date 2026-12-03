import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Dna,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import type { AppRoute } from '../../types/career';
import { Badge, Button } from '../ui/Card';

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'profile', label: 'Career Profile', icon: UserCheck },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
];

export function AppShell({ currentRoute, onNavigate, children }: AppShellProps) {
  const { dna, readiness, loadDemoPersona } = useCareerDNA();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#080D1A] px-3 py-4">
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-800/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
            <Dna className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">CareerOS</div>
            <div className="text-[11px] text-slate-400">System v1 · Prototype</div>
          </div>
        </button>

        {/* Active Career DNA summary pill */}
        <div className="rounded-xl border border-slate-800/90 bg-[#0F1629] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium text-white">
              {dna.name || 'Student Profile'}
            </span>
            <span className="font-mono text-xs font-semibold text-blue-400">
              {readiness.overallScore}%
            </span>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-slate-400">
            {dna.academic.degree} {dna.academic.branch} · {dna.academic.year}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
              style={{ width: `${readiness.overallScore}%` }}
            />
          </div>
        </div>

        <nav className="space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  active
                    ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={() => handleSelect('onboarding')}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800/60 hover:text-white"
        >
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          <span>Re-run Onboarding</span>
        </button>
        <button
          type="button"
          onClick={() => {
            loadDemoPersona();
            handleSelect('dashboard');
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset to Demo (Arjun)</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64 lg:border-r lg:border-slate-800/80">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] border-r border-slate-800 bg-[#080D1A]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-800/80 bg-[#060913]/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-800 bg-[#0F1629] p-2 text-slate-300 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <span className="capitalize">
                {NAV_ITEMS.find((n) => n.id === currentRoute)?.label ?? 'CareerOS'}
              </span>
              {dna.isDemoPersona ? (
                <Badge tone="violet">Demo Persona: Arjun Sharma</Badge>
              ) : (
                <Badge tone="blue">Custom Career DNA</Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:inline">
              Saved locally in browser
            </span>
            <span className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" onClick={() => handleSelect('agent')}>
                <Bot className="h-3.5 w-3.5 text-blue-400" />
                Ask Career Agent
              </Button>
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
