import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { RouteBoundary } from './components/layout/RouteBoundary';
import { CareerDNAProvider } from './context/CareerDNAContext';
import { ThemeProvider } from './context/ThemeContext';
import { LandingPage } from './pages/LandingPage';
import type { AppRoute } from './types/career';

const AgentPage = lazy(() => import('./pages/AgentPage').then((m) => ({ default: m.AgentPage })));
const DiscoverPage = lazy(() =>
  import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const OpportunitiesPage = lazy(() =>
  import('./pages/OpportunitiesPage').then((m) => ({ default: m.OpportunitiesPage }))
);
const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage }))
);

function LoadingScreen() {
  return (
    <p role="status" className="p-4 text-sm">
      Loading workspace…
    </p>
  );
}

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
  landing: 'CareerOS — Career guidance after Class 10',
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
      <RouteBoundary>
        <Suspense fallback={<LoadingScreen />}>
          <OnboardingPage
            onComplete={() => navigate('dashboard')}
            onCancel={() => navigate('landing')}
          />
        </Suspense>
      </RouteBoundary>
    );
  }

  return (
    <AppShell currentRoute={route} onNavigate={navigate}>
      <RouteBoundary key={route}>
        <Suspense fallback={<LoadingScreen />}>
          {route === 'dashboard' && <OverviewPage onNavigate={navigate} />}
          {route === 'discover' && <DiscoverPage onNavigate={navigate} />}
          {route === 'roadmap' && <RoadmapPage onNavigate={navigate} />}
          {route === 'learn' && <LearnPage />}
          {route === 'projects' && <ProjectsPage />}
          {route === 'opportunities' && <OpportunitiesPage />}
          {route === 'profile' && <ProfilePage onNavigate={navigate} />}
          {route === 'agent' && <AgentPage onNavigate={navigate} />}
        </Suspense>
      </RouteBoundary>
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
