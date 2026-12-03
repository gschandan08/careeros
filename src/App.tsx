import { useEffect, useState } from 'react';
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

function getInitialRoute(): AppRoute {
  const hash = window.location.hash.replace('#', '') as AppRoute;
  if (VALID_ROUTES.includes(hash)) {
    return hash;
  }
  return 'landing';
}

function CareerOSRouter() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.location.hash = next;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as AppRoute;
      if (VALID_ROUTES.includes(hash)) {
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
