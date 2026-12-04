import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  FolderGit2,
  GraduationCap,
  Map,
  UserCheck,
} from 'lucide-react';
import { ReadinessGauge } from '../components/charts/ReadinessGauge';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import {
  getIndiaPathway,
  getStageProgressStatus,
  resolvePathwaySelection,
} from '../data/indiaPathways';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AppRoute } from '../types/career';
import { buildTodayStudyPlan, estimateWeeksToComplete } from '../utils/careerCalculations';

interface OverviewPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const { dna, targetTrack, readiness, opportunityMatches } = useCareerDNA();

  const completedMilestones = dna.milestones.filter((m) => m.status === 'completed').length;
  const remainingHours = dna.milestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const estWeeks = estimateWeeksToComplete(remainingHours, dna.dailyStudyHours);
  const todayPlan = buildTodayStudyPlan(dna);
  const trackedAppsCount = Object.keys(dna.applicationTracker ?? {}).length;
  const pathwaySelection = resolvePathwaySelection(dna);
  const activePathway = getIndiaPathway(pathwaySelection.routeId);
  const currentStageIdx = Math.max(
    0,
    activePathway.stages.findIndex((s) => s.id === pathwaySelection.currentStageId)
  );
  const targetStageIdx = Math.max(
    currentStageIdx,
    activePathway.stages.findIndex((s) => s.id === pathwaySelection.targetStageId)
  );
  const currentStage = activePathway.stages[currentStageIdx] ?? activePathway.stages[0];
  const hasPersonalContact = Boolean(
    dna.personalDetails?.email || dna.personalDetails?.githubUrl || dna.personalDetails?.location
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Welcome, ${dna.name}`}
        subtitle={`${dna.academic.degree} ${dna.academic.branch} · ${dna.academic.year} · Targeting ${targetTrack.title}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => onNavigate('profile')}>
              <UserCheck className="h-3.5 w-3.5" />
              Personal Details
            </Button>
            <Button size="sm" onClick={() => onNavigate('agent')}>
              <Bot className="h-3.5 w-3.5" />
              Ask AI Agent
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Roadmap Progress</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
              {completedMilestones}/{dna.milestones.length}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">~{estWeeks} wks left</span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Study Budget</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
              {dna.dailyStudyHours}h
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {dna.dailyStudyHours * 5}h / 5-day wk
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Projects Logged</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
              {dna.projects.length}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {dna.skills.length} skills
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Tracked Applications</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
              {trackedAppsCount}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {opportunityMatches.length} listings
            </span>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    Post-10th India Academic &amp; Career Pathway
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {activePathway.title}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => onNavigate('roadmap')}>
                Open Full Pathway &amp; Exams
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {activePathway.stages.map((stage, idx) => {
                const status = getStageProgressStatus(idx, currentStageIdx, targetStageIdx);
                const tone =
                  status === 'completed'
                    ? 'emerald'
                    : status === 'current'
                      ? 'blue'
                      : 'slate';
                return (
                  <div key={stage.id} className="flex items-center gap-1.5">
                    <Badge tone={tone}>
                      {status === 'completed' && <CheckCircle2 className="h-3 w-3" />}
                      {stage.shortLabel}
                      {status === 'current' ? ' · Now' : ''}
                    </Badge>
                    {idx < activePathway.stages.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-3.5 grid gap-2.5 border-t border-zinc-200 pt-3 text-xs sm:grid-cols-2 dark:border-zinc-800">
              <div>
                <span className="font-medium text-zinc-500 dark:text-zinc-400">
                  Next Key Exam ({currentStage.shortLabel}):{' '}
                </span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {currentStage.entranceExams[0]?.name ?? 'See full roadmap'}
                </span>
              </div>
              <div>
                <span className="font-medium text-zinc-500 dark:text-zinc-400">
                  Internship / Job Exit:{' '}
                </span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {currentStage.jobExitPoints[0]?.label ?? 'See full roadmap'}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Career Readiness Estimate
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Heuristic score from self-reported skills, roadmap, projects, and academics.
                </p>
              </div>
              <Badge tone="blue">{readiness.label}</Badge>
            </div>
            <ReadinessGauge readiness={readiness} />
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Today&apos;s Study Plan ({dna.dailyStudyHours}h)
                </h2>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('learn')}>
                Log Hours
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="space-y-2.5">
              {todayPlan.map((block, idx) => (
                <button
                  key={`${block.title}-${idx}`}
                  type="button"
                  onClick={() => onNavigate(block.route)}
                  className="flex w-full items-start justify-between gap-3 rounded-lg border border-zinc-200 p-3.5 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {block.title}
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{block.focus}</p>
                  </div>
                  <Badge tone="slate" className="shrink-0 font-mono">
                    {block.hours}h
                  </Badge>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Priority Gaps for {targetTrack.title}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('learn')}>
                Open Skill Analyzer
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            {readiness.missingCoreSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {readiness.missingCoreSkills.map((skill) => (
                  <Badge key={skill} tone="amber">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Core baseline skills are recorded. Focus on building intermediate proof projects.
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="text-[11px] font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Recommended Next Step
            </div>
            <h2 className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              {readiness.recommendedNextAction.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {readiness.recommendedNextAction.description}
            </p>
            <Button
              size="sm"
              className="mt-4 w-full"
              onClick={() => onNavigate(readiness.recommendedNextAction.targetRoute)}
            >
              {readiness.recommendedNextAction.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Card>

          {!hasPersonalContact && (
            <Card className="p-5">
              <div className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                Complete your local personal details
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Add your email, GitHub, LinkedIn, and city locally to generate ready-to-use resumes
                and track opportunities.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
                onClick={() => onNavigate('profile')}
              >
                Update Career Profile
              </Button>
            </Card>
          )}

          <Card className="p-5">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Quick Actions
            </h2>
            <div className="space-y-1.5">
              {[
                { label: 'Update Adaptive Roadmap', route: 'roadmap' as AppRoute, icon: Map },
                { label: 'Start a Matched Project', route: 'projects' as AppRoute, icon: FolderGit2 },
                { label: 'Track Opportunities', route: 'opportunities' as AppRoute, icon: Briefcase },
                { label: 'Study Modules & Skills', route: 'learn' as AppRoute, icon: BookOpen },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-zinc-400" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3 w-3 text-zinc-400" />
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Recent Career DNA Updates
            </h2>
            {dna.activities.length > 0 ? (
              <ul className="space-y-2.5">
                {dna.activities.slice(0, 5).map((act) => (
                  <li key={act.id} className="text-xs">
                    <div className="text-zinc-800 dark:text-zinc-200">{act.action}</div>
                    <div className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      {act.timestamp}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Updates you make across CareerOS will appear here.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
