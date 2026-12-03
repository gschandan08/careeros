import {
  ArrowRight,
  Bot,
  Compass,
  Dna,
  FolderGit2,
  Layers,
  Map,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AppRoute } from '../types/career';

interface LandingPageProps {
  onStartOnboarding: () => void;
  onExploreDemo: () => void;
  onNavigate: (route: AppRoute) => void;
}

const PILLARS = [
  {
    icon: Dna,
    title: 'Unified Career DNA',
    description:
      'Your academics, skills, projects, and study bandwidth live in one shared profile — every module reads and updates the same state.',
  },
  {
    icon: Compass,
    title: 'Direction & Gap Clarity',
    description:
      'Compare engineering tracks against your actual skills and CGPA instead of guessing what recruiters expect in Year 2 or 3.',
  },
  {
    icon: Map,
    title: 'Calibrated Roadmaps',
    description:
      'Milestones adapt to your daily study hours so a 2-hour/day schedule turns into realistic weekly execution.',
  },
  {
    icon: FolderGit2,
    title: 'Proof Over Certificates',
    description:
      'Track projects by complexity and skills demonstrated, turning beginner coursework scripts into internship-grade engineering proof.',
  },
];

export function LandingPage({
  onStartOnboarding,
  onExploreDemo,
  onNavigate,
}: LandingPageProps) {
  const { dna, loadDemoPersona } = useCareerDNA();

  const handleDemoClick = () => {
    loadDemoPersona();
    onExploreDemo();
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100">
      {/* Subtle top bar */}
      <header className="border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-600/20 text-blue-400">
              <Dna className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-white">CareerOS</span>
            <Badge tone="blue" className="hidden md:inline-flex">
              Phase 1 Prototype
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {dna.onboardingCompleted && (
              <span className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm" onClick={() => onNavigate('dashboard')}>
                  Open Workspace
                </Button>
              </span>
            )}
            <span className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" onClick={handleDemoClick}>
                Demo: Arjun Sharma
              </Button>
            </span>
            <span className="inline-flex sm:hidden">
              <Button variant="secondary" size="sm" onClick={handleDemoClick}>
                Demo
              </Button>
            </span>
            <Button variant="primary" size="sm" onClick={onStartOnboarding}>
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/70">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(59,130,246,0.22), rgba(139,92,246,0.08), transparent)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <Badge tone="violet">Built for Indian Engineering Students</Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Your career isn&apos;t a checklist.{' '}
              <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
                It&apos;s a system.
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              CareerOS connects your B.Tech academic baseline, skills, learning roadmap, projects,
              and internship targets inside one living <strong className="text-white">Career DNA</strong>{' '}
              architecture — eliminating fragmented spreadsheets and generic advice.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button size="lg" onClick={onStartOnboarding}>
                Get Started — Build Career DNA
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary" size="lg" onClick={handleDemoClick}>
                Explore Demo Persona (Arjun Sharma)
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Local-first persistence (No login required)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-blue-400" />
                Dynamic readiness &amp; gap scoring
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bot className="h-3.5 w-3.5 text-violet-400" />
                Phase 1 Simulated Career Agent
              </span>
            </div>
          </div>

          {/* System Preview Card */}
          <div className="lg:col-span-5">
            <Card className="border-slate-800 bg-[#0B1120] p-5 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between border-b border-slate-800/90 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-blue-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Career DNA Architecture
                  </span>
                </div>
                <Badge tone="blue">Live State Graph</Badge>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#0F1629] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">Sample Student: Arjun Sharma</span>
                    <span className="font-mono text-blue-400">B.Tech CSE · Yr 2</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    CGPA 7.4 · Goal: Secure a backend development internship · 2 hrs/day
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg border border-slate-800/80 bg-[#0F1629] p-3">
                    <div className="text-slate-400">Current Stack</div>
                    <div className="mt-1 font-medium text-slate-100">C, Python, HTML, CSS</div>
                  </div>
                  <div className="rounded-lg border border-slate-800/80 bg-[#0F1629] p-3">
                    <div className="text-slate-400">Detected Bottleneck</div>
                    <div className="mt-1 font-medium text-amber-300">SQL &amp; REST APIs</div>
                  </div>
                </div>

                <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs">
                  <div className="font-medium text-blue-300">Closed-Loop System Flow</div>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    Complete a <span className="text-white">Roadmap</span> milestone or log a{' '}
                    <span className="text-white">Project</span> → Career DNA updates your{' '}
                    <span className="text-white">Readiness Score</span>, recalculates{' '}
                    <span className="text-white">Opportunity Matches</span>, and refines{' '}
                    <span className="text-white">Next Actions</span> automatically.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Not a job board. Not a generic chatbot.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            Every screen in CareerOS operates on the same underlying student profile so your daily
            learning connects directly to tangible internship outcomes.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} hover className="p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/25 bg-blue-500/10 text-blue-400">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{pillar.description}</p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
