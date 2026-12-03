import {
  Activity,
  ArrowRight,
  Clock,
  Compass,
  FolderGit2,
  Map,
  Target,
  Zap,
} from 'lucide-react';
import { ReadinessGauge } from '../components/charts/ReadinessGauge';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AppRoute } from '../types/career';
import { estimateWeeksToComplete, getTargetTrack } from '../utils/careerCalculations';

interface OverviewPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const { dna, readiness } = useCareerDNA();
  const track = getTargetTrack(dna);

  const completedMilestones = dna.milestones.filter((m) => m.status === 'completed').length;
  const totalMilestones = dna.milestones.length;
  const roadmapPct =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const remainingHours = dna.milestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const etaWeeks = estimateWeeksToComplete(remainingHours, dna.dailyStudyHours);

  return (
    <div className="space-y-6">
      {/* Greeting & Academic Strip */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Welcome back, {dna.name || 'Engineer'}
            </h1>
            <Badge tone="blue">{readiness.label}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            {dna.academic.degree} {dna.academic.branch} · {dna.academic.year} · CGPA{' '}
            <span className="font-mono text-slate-200">{dna.academic.cgpa.toFixed(1)}</span> ·{' '}
            <span className="font-mono text-slate-200">{dna.dailyStudyHours} hrs/day</span> study
            budget
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => onNavigate('roadmap')}>
            <Map className="h-3.5 w-3.5 text-blue-400" />
            Update Roadmap
          </Button>
          <Button size="sm" onClick={() => onNavigate('projects')}>
            <FolderGit2 className="h-3.5 w-3.5" />
            Log Project
          </Button>
        </div>
      </div>

      {/* Primary Top Grid: Readiness Score + Goal & Next Action */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Career Readiness Index</h2>
              <p className="text-xs text-slate-400">
                Live composite derived from your Career DNA skills, roadmap, projects &amp; academics
              </p>
            </div>
            <Badge tone="violet">{track.title}</Badge>
          </div>

          <ReadinessGauge readiness={readiness} />

          {readiness.missingCoreSkills.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3.5 text-xs">
              <span className="text-slate-400">Top track gaps:</span>
              {readiness.missingCoreSkills.map((gap) => (
                <Badge key={gap} tone="amber">
                  {gap}
                </Badge>
              ))}
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Current Goal */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                <Target className="h-3.5 w-3.5 text-blue-400" />
                Current Career Goal
              </div>
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                Switch track
              </button>
            </div>
            <p className="mt-2.5 text-base font-semibold text-white">
              {dna.primaryGoal || 'Define your primary internship or career goal'}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {dna.interests.map((interest) => (
                <Badge key={interest} tone="slate">
                  {interest}
                </Badge>
              ))}
            </div>
          </Card>

          {/* Recommended Next Action */}
          <Card className="flex-1 border-blue-500/25 bg-gradient-to-br from-[#0F1629] to-[#0B1328] p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-300">
              <Zap className="h-3.5 w-3.5 text-blue-400" />
              Recommended Next Action
            </div>
            <h3 className="mt-2 text-base font-semibold text-white">
              {readiness.recommendedNextAction.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {readiness.recommendedNextAction.description}
            </p>
            <div className="mt-4">
              <Button
                size="sm"
                onClick={() => onNavigate(readiness.recommendedNextAction.targetRoute)}
              >
                {readiness.recommendedNextAction.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Middle Row: Roadmap Progress + Skill Overview + Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Roadmap Progress */}
        <Card className="p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Roadmap Progress</h2>
            <span className="font-mono text-xs text-blue-400">
              {completedMilestones}/{totalMilestones} done
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-300"
              style={{ width: `${roadmapPct}%` }}
            />
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>
              ~{remainingHours}h remaining · Est. <strong className="text-slate-200">{etaWeeks} weeks</strong> at{' '}
              {dna.dailyStudyHours}h/day
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {dna.milestones.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#080D1A] px-3 py-2 text-xs"
              >
                <span className="truncate text-slate-200">{m.title}</span>
                <Badge
                  tone={
                    m.status === 'completed'
                      ? 'emerald'
                      : m.status === 'in_progress'
                        ? 'blue'
                        : 'slate'
                  }
                >
                  {m.status === 'in_progress' ? 'Active' : m.status === 'completed' ? 'Done' : 'Next'}
                </Badge>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            View full timeline <ArrowRight className="h-3 w-3" />
          </button>
        </Card>

        {/* Skill Overview */}
        <Card className="p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Skill Overview</h2>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Update skills
            </button>
          </div>

          {dna.skills.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-700 p-4 text-center text-xs text-slate-400">
              No skills added yet. Head to Learn &amp; Upskill to log your stack.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {dna.skills.slice(0, 6).map((skill) => (
                <div key={skill.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{skill.name}</span>
                    <span className="font-mono text-slate-400">
                      {skill.level} · {skill.proficiency}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-300"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Activity */}
        <Card className="p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-violet-400" />
              <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
            </div>
            <Compass className="h-4 w-4 text-slate-600" />
          </div>

          {dna.activities.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">
              Changes across milestones, skills, and projects appear here automatically.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {dna.activities.slice(0, 5).map((act) => (
                <li
                  key={act.id}
                  className="rounded-lg border border-slate-800/70 bg-[#080D1A] px-3 py-2 text-xs"
                >
                  <div className="text-slate-200">{act.action}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="capitalize">{act.module}</span>
                    <span>{act.timestamp}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
