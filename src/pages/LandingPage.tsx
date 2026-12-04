import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Database,
  FolderGit2,
  Map,
  Route,
  UserCheck,
} from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AppRoute } from '../types/career';

interface LandingPageProps {
  onStartOnboarding: () => void;
  onExploreDemo: () => void;
  onNavigate: (route: AppRoute) => void;
}

const MODULES: {
  id: AppRoute;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'discover',
    title: 'Discover & Clarity Quiz',
    desc: 'Compare careers across streams using your interests, strengths and subjects.',
    icon: Compass,
  },
  {
    id: 'roadmap',
    title: 'Adaptive Roadmap',
    desc: 'Week-by-week plans paced to your realistic study hours with room for practice and revision.',
    icon: Map,
  },
  {
    id: 'learn',
    title: 'Learn & Skill Gaps',
    desc: 'Distinguish self-reported skills from unknown areas and log focused study sessions.',
    icon: BookOpen,
  },
  {
    id: 'projects',
    title: 'Projects & Proof',
    desc: 'Turn skill gaps into matched, portfolio-grade builds with repository and demo links.',
    icon: FolderGit2,
  },
  {
    id: 'opportunities',
    title: 'Opportunities & Tracker',
    desc: 'Evaluate fit transparently and track your own internship, hackathon, and grant applications.',
    icon: Briefcase,
  },
  {
    id: 'profile',
    title: 'Career Profile & Resume',
    desc: 'Store personal details locally, export Markdown resumes, and practice track interview prompts.',
    icon: UserCheck,
  },
  {
    id: 'agent',
    title: 'AI Career Agent',
    desc: 'Context-aware advisor grounded strictly in your Career DNA — never inventing fake openings.',
    icon: Bot,
  },
];

export function LandingPage({
  onStartOnboarding,
  onExploreDemo,
  onNavigate,
}: LandingPageProps) {
  const { dna, readiness, loadDemoPersona } = useCareerDNA();

  const showDemoEntry = dna.isDemoPersona || (!dna.onboardingCompleted && !dna.name.trim() && !dna.activities.length && !dna.projects.length && !dna.agentMessages?.length && dna.targetTrackId === 'exploring');

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-50/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
              CO
            </div>
            <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              CareerOS
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="secondary" size="sm" onClick={onExploreDemo}>
              Open Workspace
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <section className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]" aria-labelledby="welcome-title">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">Career guidance · India</Badge>
            <Badge tone="slate"><Database className="h-3 w-3" /> Local-first profile</Badge>
          </div>
          <h1 id="welcome-title" className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-5xl">
            What comes after Class 10? Find a path that fits you.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
            Compare streams, degrees and hands-on routes. See what a career involves, what it asks of you, and one thing you can try this week. Already studying or working? Start from where you are.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button size="lg" onClick={() => onNavigate('discover')}>
              Find My Career (5 min)
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" onClick={onStartOnboarding}>
              {showDemoEntry ? 'Build Your Personal Career DNA' : 'Edit Your Career DNA'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                if (showDemoEntry) {
                  loadDemoPersona();
                }
                onExploreDemo();
              }}
            >
              {showDemoEntry
                ? 'Explore Demo Workspace (Arjun)'
                : `Continue ${dna.name ? `as ${dna.name}` : 'in your workspace'} (${readiness.overallScore}/100)`}
            </Button>
          </div>
        </div>

        <aside aria-label="How a career plan works" className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 dark:border-indigo-900 dark:bg-indigo-950/30">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800 dark:text-indigo-200"><Route className="h-4 w-4" /> A path, not a prediction</div>
          <ol className="mt-5 space-y-4 border-l border-indigo-300 pl-5 dark:border-indigo-700">
            {[
              ['Choose a starting point', 'Class 10, college, vocational training or work.'],
              ['Compare the routes', 'See prerequisites, entrance exams and alternatives.'],
              ['Try the work', 'Make a small project before committing to a degree.'],
            ].map(([title, detail]) => <li className="relative" key={title}>
              <span aria-hidden="true" className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />
              <span className="block text-sm font-semibold">{title}</span><span className="mt-0.5 block text-xs text-zinc-600 dark:text-zinc-300">{detail}</span>
            </li>)}
          </ol>
        </aside>
        </section>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              01 · Private Local Persistence
            </div>
            <h2 className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Your Career DNA is local-first
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Your profile and chat history are saved in this browser. When you run an AI action,
              selected Career DNA fields and prompt text are sent to the configured provider. Contact
              details and social or portfolio links are excluded from the profile snapshot; provider
              retention follows its own policy.
            </p>
          </Card>

          <Card className="p-5">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              02 · Honest Intelligence
            </div>
            <h2 className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Schema-validated AI with deterministic fallback
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Every AI provider response is validated for math, catalog IDs, and honesty rules—and falls
              back to labeled local guidance when a provider is unavailable.
            </p>
          </Card>

          <Card className="p-5">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              03 · Connected Propagation
            </div>
            <h2 className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              One update updates the whole system
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Switch tracks, log a project, or adjust daily study hours—your readiness score, study
              plan, resume snapshot, opportunity matches, and AI advice adapt immediately.
            </p>
          </Card>
        </div>

        <section className="mt-14">
          <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Connected Workspace Modules
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Jump directly into any module—every screen reads and writes to the same Career DNA.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.id)}
                  className="group rounded-xl border border-zinc-200/90 bg-white p-4 text-left transition-colors hover:border-zinc-400 dark:border-zinc-800/90 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
                  </div>
                  <div className="mt-3 text-sm font-medium text-zinc-950 dark:text-zinc-50">
                    {mod.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {mod.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
