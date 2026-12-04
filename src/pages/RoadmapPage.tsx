import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiDataNotice } from '../components/ui/AiDataNotice';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { IndiaCareerPathway } from '../components/roadmap/IndiaCareerPathway';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { analyzeSkillGaps, architectRoadmap } from '../services/ai/engines';
import type { AdaptiveRoadmapResult, EngineRun } from '../services/ai/types';
import type { AppRoute, MilestonePhase, MilestoneStatus } from '../types/career';
import { estimateWeeksToComplete } from '../utils/careerCalculations';

interface RoadmapPageProps {
  onNavigate?: (route: AppRoute) => void;
}

const PHASES: MilestonePhase[] = [
  'Foundation',
  'Core Engineering',
  'Projects & Proof',
  'Internship Readiness',
];

const NEXT_STATUS: Record<MilestoneStatus, MilestoneStatus> = {
  pending: 'in_progress',
  in_progress: 'completed',
  completed: 'pending',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-400';

export function RoadmapPage({ onNavigate }: RoadmapPageProps) {
  const {
    dna,
    targetTrack,
    setMilestoneStatus,
    addMilestone,
    deleteMilestone,
    updateBasicProfile,
  } = useCareerDNA();

  const [filterStatus, setFilterStatus] = useState<'all' | MilestoneStatus>('all');
  const [aiRun, setAiRun] = useState<EngineRun<AdaptiveRoadmapResult> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPhase, setNewPhase] = useState<MilestonePhase>('Core Engineering');
  const [newHours, setNewHours] = useState('10');
  const [newWeek, setNewWeek] = useState('Custom');
  const [newDesc, setNewDesc] = useState('');

  const remainingHours = dna.milestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const completedCount = dna.milestones.filter((m) => m.status === 'completed').length;
  const estWeeks = estimateWeeksToComplete(remainingHours, dna.dailyStudyHours);

  const handleGenerateProposal = async () => {
    setAiLoading(true);
    try {
      const gapRun = await analyzeSkillGaps(dna);
      const result = await architectRoadmap(dna, gapRun.data);
      setAiRun(result);
    } finally {
      setAiLoading(false);
    }
  };

  const addSuggestedMilestone = (item: AdaptiveRoadmapResult['milestones'][number]) => {
    if (
      dna.milestones.some(
        (m) => m.title.trim().toLowerCase() === item.title.trim().toLowerCase()
      )
    ) {
      return;
    }
    addMilestone({
      trackId: dna.targetTrackId,
      phase: item.phase,
      title: item.title,
      description: `${item.description} · Done when: ${item.completion_check}`,
      targetWeek: `Weeks ${item.target_week_start}–${item.target_week_end}`,
      estimatedHours: item.estimated_hours,
      linkedSkills: item.linked_skills,
      isCustom: true,
    });
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addMilestone({
      trackId: dna.targetTrackId,
      phase: newPhase,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom learning or build milestone.',
      targetWeek: newWeek.trim() || 'Flexible',
      estimatedHours: Math.max(1, Number(newHours) || 8),
      linkedSkills: [],
      isCustom: true,
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Adaptive Roadmap"
        subtitle={`${targetTrack.title} · ${completedCount}/${dna.milestones.length} milestones completed · ~${estWeeks} weeks remaining at ${dna.dailyStudyHours * 5}h/week`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Milestone
            </Button>
            <Button size="sm" onClick={handleGenerateProposal} disabled={aiLoading}>
              {aiLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {aiLoading ? 'Architecting Plan…' : 'Generate AI Schedule'}
            </Button>
          </div>
        }
      />
      <AiDataNotice />

      <IndiaCareerPathway onNavigate={onNavigate} />

      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="roadmap-study-hours" className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span>Daily Study Budget</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">
                {dna.dailyStudyHours}h/day ({dna.dailyStudyHours * 5}h/wk)
              </span>
            </label>
            <input
              id="roadmap-study-hours"
              type="range"
              min="0.5"
              max="6"
              step="0.5"
              value={dna.dailyStudyHours}
              onChange={(e) => updateBasicProfile({ dailyStudyHours: Number(e.target.value) })}
              className="w-full accent-indigo-600 dark:accent-indigo-400"
            />
          </div>

          <div>
            <label htmlFor="roadmap-target-date" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <Calendar className="h-3.5 w-3.5 text-zinc-400" />
              Target Date (Optional)
            </label>
            <input
              id="roadmap-target-date"
              type="date"
              value={dna.personalDetails?.targetDate ?? ''}
              onChange={(e) =>
                updateBasicProfile({
                  personalDetails: { targetDate: e.target.value || undefined },
                })
              }
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col justify-center rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Remaining Effort</div>
            <div className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              {remainingHours}h · ~{estWeeks} weeks
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              5-day study week assumption
            </div>
          </div>
        </div>
      </Card>

      {showAddForm && (
        <Card className="p-5">
          <form onSubmit={handleAddMilestone} className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Add Custom Milestone
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="milestone-title" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Milestone Title
                </label>
                <input
                  id="milestone-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Build JWT auth + pytest suite for FastAPI project"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="milestone-phase" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Phase
                </label>
                <select
                  id="milestone-phase"
                  value={newPhase}
                  onChange={(e) => setNewPhase(e.target.value as MilestonePhase)}
                  className={INPUT_CLASS}
                >
                  {PHASES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="milestone-hours" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Est. Hours
                  </label>
                  <input
                    id="milestone-hours"
                    type="number"
                    min="1"
                    max="200"
                    value={newHours}
                    onChange={(e) => setNewHours(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="milestone-week" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Week Label
                  </label>
                  <input
                    id="milestone-week"
                    type="text"
                    value={newWeek}
                    onChange={(e) => setNewWeek(e.target.value)}
                    placeholder="Week 5"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="milestone-desc" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Completion Check / Description
                </label>
                <input
                  id="milestone-desc"
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What concrete artifact proves this milestone is done?"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save Milestone
              </Button>
            </div>
          </form>
        </Card>
      )}

      {aiRun && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Adaptive Roadmap Proposal (Includes 15% Debug Buffer)
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Non-destructive proposal — adopt individual milestones or keep your saved progress.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={aiRun.source === 'ai' ? 'emerald' : 'slate'}>
                {aiRun.source === 'ai' ? 'AI Verified' : 'Deterministic Fallback'}
              </Badge>
              <Badge
                tone={
                  aiRun.data.date_feasibility === 'not_feasible'
                    ? 'rose'
                    : aiRun.data.date_feasibility === 'feasible_with_buffer'
                      ? 'emerald'
                      : 'blue'
                }
              >
                {aiRun.data.date_feasibility.replace(/_/g, ' ')}
              </Badge>
              <Badge tone="slate" className="font-mono">
                {aiRun.data.estimated_total_hours}h · {aiRun.data.estimated_duration_weeks ?? '—'}w
              </Badge>
            </div>
          </div>

          {aiRun.data.status === 'date_infeasible' && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Your target date is earlier than the realistic {aiRun.data.estimated_duration_weeks}
                -week estimate at {dna.dailyStudyHours * 5}h/week. Consider extending the target date
                or narrowing scope to core project proof.
              </span>
            </div>
          )}

          {aiRun.data.first_week_plan.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                First-Week Execution Sessions
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {aiRun.data.first_week_plan.map((session) => (
                  <div
                    key={session.session}
                    className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      <span>Session {session.session}</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">
                        {session.hours}h
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{session.task}</p>
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      Done when: {session.done_when}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aiRun.data.milestones.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Proposed Sequence
              </div>
              {aiRun.data.milestones.map((m) => {
                const alreadyAdded = dna.milestones.some(
                  (existing) => existing.title.trim().toLowerCase() === m.title.trim().toLowerCase()
                );
                return (
                  <div
                    key={m.id}
                    className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs font-medium text-zinc-950 dark:text-zinc-100">
                        W{m.target_week_start}–W{m.target_week_end}: {m.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Check: {m.completion_check}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge tone="slate" className="font-mono">
                        {m.estimated_hours}h
                      </Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={alreadyAdded}
                        onClick={() => addSuggestedMilestone(m)}
                      >
                        {alreadyAdded ? 'On Roadmap' : 'Add'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(['all', 'in_progress', 'pending', 'completed'] as const).map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={filterStatus === status}
            onClick={() => setFilterStatus(status)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              filterStatus === status
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {status === 'all'
              ? 'All Milestones'
              : status === 'in_progress'
                ? 'In Progress'
                : status === 'pending'
                  ? 'Pending'
                  : 'Completed'}
          </button>
        ))}
      </div>

      {/* Saved Milestones by Phase */}
      <div className="space-y-5">
        {PHASES.map((phase) => {
          const items = dna.milestones.filter(
            (m) => m.phase === phase && (filterStatus === 'all' || m.status === filterStatus)
          );
          if (items.length === 0) return null;
          return (
            <section key={phase} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {phase}
                </h2>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {items.filter((i) => i.status === 'completed').length}/{items.length} done
                </span>
              </div>

              <div className="space-y-2.5">
                {items.map((milestone) => (
                  <Card key={milestone.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setMilestoneStatus(milestone.id, NEXT_STATUS[milestone.status])
                        }
                        className="mt-0.5 shrink-0 text-zinc-400 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                        title="Cycle status"
                      >
                        {milestone.status === 'completed' ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        ) : milestone.status === 'in_progress' ? (
                          <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`text-sm font-medium ${
                              milestone.status === 'completed'
                                ? 'text-zinc-400 line-through dark:text-zinc-500'
                                : 'text-zinc-950 dark:text-zinc-100'
                            }`}
                          >
                            {milestone.title}
                          </h3>
                          <Badge
                            tone={
                              milestone.status === 'completed'
                                ? 'emerald'
                                : milestone.status === 'in_progress'
                                  ? 'blue'
                                  : 'slate'
                            }
                          >
                            {milestone.status.replace('_', ' ')}
                          </Badge>
                          <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                            {milestone.targetWeek} · {milestone.estimatedHours}h
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                          {milestone.description}
                        </p>

                        {milestone.linkedSkills.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {milestone.linkedSkills.map((sk) => (
                              <Badge key={sk} tone="slate">
                                {sk}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <select
                          aria-label={`Status for ${milestone.title}`}
                          value={milestone.status}
                          onChange={(e) =>
                            setMilestoneStatus(milestone.id, e.target.value as MilestoneStatus)
                          }
                          className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                        {milestone.isCustom && (
                          <button
                            type="button"
                            onClick={() => deleteMilestone(milestone.id)}
                            aria-label={`Delete ${milestone.title}`}
                            className="rounded-md p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {onNavigate && (
        <div className="flex justify-end">
          <Button variant="secondary" size="sm" onClick={() => onNavigate('discover')}>
            Switch Track in Discovery
          </Button>
        </div>
      )}
    </div>
  );
}
