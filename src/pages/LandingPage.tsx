import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Database,
  FolderGit2,
  Map,
  ShieldCheck,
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
    desc: 'Compare engineering tracks against your real interests, coursework, and hands-on experiments.',
    icon: Compass,
  },
  {
    id: 'roadmap',
    title: 'Adaptive Roadmap',
    desc: 'Week-by-week plans paced to your realistic study hours with a built-in 15% debugging buffer.',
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

      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">Career Operating System</Badge>
            <Badge tone="slate">Post-10th India Pathway · 10th → B.Tech → M.Tech → PhD</Badge>
            <Badge tone="slate">
              <Database className="h-3 w-3" />
              Local-First Career DNA
            </Badge>
            <Badge tone="emerald">
              <ShieldCheck className="h-3 w-3" />
              5 Validated AI Engines
            </Badge>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-5xl">
            Your career isn&apos;t a checklist. It&apos;s a connected system.
          </h1>

          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
            Built for Indian students from Class 10 through Intermediate/Diploma, entrance exams
            (JEE, EAPCET, ECET, GATE), B.Tech/UG internships &amp; job exits, M.Tech, and PhD.
            CareerOS connects academic pathways, skill gaps, projects, opportunities, and an AI
            Career Agent through one shared{' '}
            <strong className="font-medium text-zinc-900 dark:text-zinc-100">Career DNA</strong>{' '}
            stored privately in your browser.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button size="lg" onClick={onStartOnboarding}>
              {dna.isDemoPersona ? 'Build Your Personal Career DNA' : 'Edit Your Career DNA'}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                if (dna.isDemoPersona) {
                  loadDemoPersona();
                }
                onExploreDemo();
              }}
            >
              {dna.isDemoPersona
                ? 'Explore Demo Workspace (Arjun)'
                : `Continue as ${dna.name} (${readiness.overallScore}/100)`}
            </Button>
          </div>
        </div>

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
              back cleanly when offline so every module remains functional 100% of the time.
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
