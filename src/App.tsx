import { useEffect, useRef, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { CareerDNAProvider } from './context/CareerDNAContext';
import { ThemeProvider } from './context/ThemeContext';
import { AgentPage } from './pages/AgentPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { LandingPage } from './pages/LandingPage';
import { LearnPage } from './pages/LearnPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { RoadmapPage } from './pages/RoadmapPage';
import type { AppRoute } from './types/career';

const VALID_ROUTES: AppRoute[] = [
  'landing',
  'onboarding',
  'dashboard',
  'discover',
  'roadmap',
  'learn',
  'projects',
  'opportunities',
  'profile',
  'agent',
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: 'CareerOS — AI Career Operating System',
  onboarding: 'Onboarding — CareerOS',
  dashboard: 'Overview — CareerOS',
  discover: 'Career Discovery — CareerOS',
  roadmap: 'Adaptive Roadmap — CareerOS',
  learn: 'Learn & Skill Gaps — CareerOS',
  projects: 'Projects & Proof — CareerOS',
  opportunities: 'Opportunities — CareerOS',
  profile: 'Profile & Career DNA — CareerOS',
  agent: 'AI Career Agent — CareerOS',
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function getInitialRoute(): AppRoute {
  const hash = window.location.hash.replace('#', '') as AppRoute;
  if (VALID_ROUTES.includes(hash)) {
    return hash;
  }
  return 'landing';
}

function CareerOSRouter() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const hasNavigatedRef = useRef(false);

  const navigate = (next: AppRoute) => {
    hasNavigatedRef.current = true;
    setRoute(next);
    window.location.hash = next;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
    if (!hasNavigatedRef.current) return;
    const mainRegion = document.getElementById('main-content') ?? document.querySelector('main');
    if (mainRegion instanceof HTMLElement) {
      mainRegion.focus({ preventScroll: true });
    }
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as AppRoute;
      if (VALID_ROUTES.includes(hash)) {
        hasNavigatedRef.current = true;
        setRoute(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (route === 'landing') {
    return (
      <LandingPage
        onStartOnboarding={() => navigate('onboarding')}
        onExploreDemo={() => navigate('dashboard')}
        onNavigate={navigate}
      />
    );
  }

  if (route === 'onboarding') {
    return (
      <OnboardingPage
        onComplete={() => navigate('dashboard')}
        onCancel={() => navigate('landing')}
      />
    );
  }

  return (
    <AppShell currentRoute={route} onNavigate={navigate}>
      {route === 'dashboard' && <OverviewPage onNavigate={navigate} />}
      {route === 'discover' && <DiscoverPage onNavigate={navigate} />}
      {route === 'roadmap' && <RoadmapPage onNavigate={navigate} />}
      {route === 'learn' && <LearnPage />}
      {route === 'projects' && <ProjectsPage />}
      {route === 'opportunities' && <OpportunitiesPage />}
      {route === 'profile' && <ProfilePage onNavigate={navigate} />}
      {route === 'agent' && <AgentPage onNavigate={navigate} />}
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CareerDNAProvider>
        <CareerOSRouter />
      </CareerDNAProvider>
    </ThemeProvider>
  );
}
