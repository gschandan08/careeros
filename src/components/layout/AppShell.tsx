import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Database,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import type { AppRoute } from '../../types/career';
import { Badge, Button } from '../ui/Card';
import { ThemeToggle } from '../ui/ThemeToggle';

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Skills', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'profile', label: 'Career Profile', icon: UserCheck },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
];

export function AppShell({ currentRoute, onNavigate, children }: AppShellProps) {
  const { dna, readiness, targetTrack, loadDemoPersona } = useCareerDNA();
  const [mobileOpen, setMobileOpen] = useState(false);
  const openMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasMobileOpen = useRef(false);

  useEffect(() => {
    if (mobileOpen) {
      closeMenuButtonRef.current?.focus();
    } else if (wasMobileOpen.current) {
      openMenuButtonRef.current?.focus();
    }
    wasMobileOpen.current = mobileOpen;
  }, [mobileOpen]);

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const handleMobileDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setMobileOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]):not([data-dialog-backdrop]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-4 dark:bg-zinc-950">
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-zinc-900"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-semibold tracking-tight text-white dark:bg-zinc-100 dark:text-zinc-950">
            CO
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              CareerOS
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Student career guide
            </div>
          </div>
        </button>

        {/* Minimalist Career DNA card */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium text-zinc-950 dark:text-zinc-100">
              {dna.name || 'Student Profile'}
            </span>
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {readiness.overallScore}%
            </span>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            {targetTrack.title}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-400"
              style={{ width: `${Math.max(4, readiness.overallScore)}%` }}
            />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Database className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {dna.isDemoPersona ? 'Demo data · Local storage' : 'Saved locally on device'}
            </span>
          </div>
        </div>

        <nav className="space-y-0.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? 'bg-zinc-100 font-medium text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50'
                    : 'text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900/70 dark:hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => handleSelect('onboarding')}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
          <span>Edit Setup / New Profile</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (!dna.isDemoPersona && !window.confirm('Replace your saved profile with the Arjun demo? Export a backup from Career Profile first if you want to keep your work.')) return;
            loadDemoPersona();
            handleSelect('dashboard');
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset to Demo (Arjun)</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 lg:flex">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-md bg-white px-3 py-2 text-sm font-medium text-zinc-950 focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:ring-2 focus:ring-indigo-500"
      >
        Skip to main content
      </a>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-60 lg:border-r lg:border-zinc-200 dark:lg:border-zinc-800">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            data-dialog-backdrop
            tabIndex={-1}
            aria-label="Dismiss navigation"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 border-0 bg-zinc-950/50 p-0 backdrop-blur-[1px]"
          />
          <div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Primary navigation"
            onKeyDown={handleMobileDialogKeyDown}
            className="relative z-10 w-68 max-w-[85vw] border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
          >
            <button
              ref={closeMenuButtonRef}
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/90 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={openMenuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
              <span>{NAV_ITEMS.find((n) => n.id === currentRoute)?.label ?? 'CareerOS'}</span>
              {dna.isDemoPersona ? (
                <Badge tone="amber" className="hidden sm:inline-flex">
                  Demo: Arjun Sharma
                </Badge>
              ) : (
                <Badge tone="emerald" className="hidden sm:inline-flex">
                  Personal Career DNA
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" onClick={() => handleSelect('agent')}>
                <Bot className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                AI Agent
              </Button>
            </span>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
