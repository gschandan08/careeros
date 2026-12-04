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
import { GoalPathway } from '../components/guidance/GoalPathway';
import { findCareer } from '../guidance/catalog';
import { getGuidance } from '../guidance/engine';
import { createGoalMilestones } from '../guidance/plans';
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
  'Core Practice',
  'Core Engineering',
  'Projects & Proof',
  'Internship Readiness',
];

const LEGACY_TRACK_IDS = new Set([
  'backend-engineering', 'ai-ml-systems', 'fullstack-product', 'cloud-devops',
]);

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
    setEducationRoute,
  } = useCareerDNA();

  const career = findCareer(dna.targetTrackId);
  const guidance = getGuidance(dna);
  const isLegacyTrack = LEGACY_TRACK_IDS.has(dna.targetTrackId);
  const goalPlan = career ? createGoalMilestones(career, guidance, dna.educationRouteId) : [];
  const currentGoalIds = new Set(goalPlan.map((milestone) => milestone.id));
  const activeMilestones = dna.milestones.filter((milestone) => {
    if (milestone.isCustom) return true;
    if (milestone.trackId && milestone.trackId !== dna.targetTrackId) return false;
    if (milestone.id.startsWith('goal-')) return currentGoalIds.has(milestone.id);
    return milestone.trackId === dna.targetTrackId || isLegacyTrack || (!dna.guidance && !milestone.trackId);
  });
  const activeIds = new Set(activeMilestones.map((milestone) => milestone.id));
  const archivedMilestones = [...new Map([
    ...(dna.milestoneHistory ?? []),
    ...dna.milestones.filter((milestone) => !activeIds.has(milestone.id)),
  ].filter((milestone) => !activeIds.has(milestone.id)).map((milestone) => [milestone.id, milestone])).values()];
  const phases = PHASES.filter((phase) => phase !== 'Core Engineering' || isLegacyTrack);

  const [filterStatus, setFilterStatus] = useState<'all' | MilestoneStatus>('all');
  const proposalKey = `${dna.targetTrackId}:${dna.educationRouteId ?? ''}:${guidance.stage}`;
  const [aiRun, setAiRun] = useState<EngineRun<AdaptiveRoadmapResult> | null>(null);
  const [aiProposalKey, setAiProposalKey] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPhase, setNewPhase] = useState<MilestonePhase>(isLegacyTrack ? 'Core Engineering' : 'Core Practice');
  const [newHours, setNewHours] = useState('10');
  const [newWeek, setNewWeek] = useState('Custom');
  const [newDesc, setNewDesc] = useState('');

  const remainingHours = activeMilestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const completedCount = activeMilestones.filter((m) => m.status === 'completed').length;
  const estWeeks = estimateWeeksToComplete(remainingHours, dna.dailyStudyHours);

  const handleGenerateProposal = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const gapRun = await analyzeSkillGaps(dna);
      const result = await architectRoadmap(dna, gapRun.data);
      setAiRun(result);
      setAiProposalKey(proposalKey);
    } catch {
      setAiError('The preparation proposal could not be generated. Your saved roadmap is unchanged; try again or add a custom milestone.');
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
      phase: newPhase === 'Core Engineering' && !isLegacyTrack ? 'Core Practice' : newPhase,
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
        subtitle={`${career?.title ?? (dna.targetTrackId === 'exploring' ? 'Explore your next education choice' : targetTrack.title)} · ${completedCount}/${activeMilestones.length} active milestones completed · ~${estWeeks} weeks of preparation at ${dna.dailyStudyHours * 5}h/week (not qualification duration)`}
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

      {career && <GoalPathway career={career} profile={guidance} routeId={dna.educationRouteId} onSelectRoute={setEducationRoute} onNavigate={onNavigate} />}
      {!career && !isLegacyTrack && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Choose a direction at your own pace</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Compare your interests, subject choices and education routes in Discovery. Choose a career when ready to generate its specific pathway. Your saved custom milestones remain available here.</p>
          {onNavigate && <Button className="mt-3" size="sm" onClick={() => onNavigate('discover')}>Explore careers and streams</Button>}
        </Card>
      )}
      {isLegacyTrack && (dna.guidance ? (
        <details className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-medium text-zinc-900 dark:text-zinc-100">Optional legacy technology pathway</summary>
          <div className="mt-3"><IndiaCareerPathway onNavigate={onNavigate} /></div>
        </details>
      ) : <IndiaCareerPathway onNavigate={onNavigate} />)}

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
              Preparation effort only · 5-day study week; education takes the full route duration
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
                  placeholder="e.g., Compare course prerequisites or complete a supervised project"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="milestone-phase" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Phase
                </label>
                <select
                  id="milestone-phase"
                  value={newPhase === 'Core Engineering' && !isLegacyTrack ? 'Core Practice' : newPhase}
                  onChange={(e) => setNewPhase(e.target.value as MilestonePhase)}
                  className={INPUT_CLASS}
                >
                  {phases.map((p) => (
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

      {aiError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">{aiError}</p>}

      {aiRun && aiProposalKey === proposalKey && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Adaptive Preparation Proposal (Includes 15% Contingency Buffer)
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Non-destructive proposal — adopt individual milestones or keep your saved progress. Preparation estimates do not shorten required education or guarantee admission.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={aiRun.source === 'ai' ? 'emerald' : 'slate'}>
                {aiRun.source === 'ai' ? 'AI-assisted · review guidance' : 'Deterministic Fallback'}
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
          const items = activeMilestones.filter(
            (m) => m.phase === phase && (filterStatus === 'all' || m.status === filterStatus)
          );
          if (items.length === 0) return null;
          return (
            <section key={phase} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {phase === 'Core Engineering' && !isLegacyTrack ? 'Core Practice · saved custom work' : phase}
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
                        aria-label={`Change status for ${milestone.title}; currently ${milestone.status.replace('_', ' ')}`}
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
                          {milestone.isCustom && <Badge tone="slate">Custom · retained</Badge>}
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

      {archivedMilestones.length > 0 && (
        <details className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-semibold text-zinc-900 dark:text-zinc-100">Saved progress from other goals or routes ({archivedMilestones.length})</summary>
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">Kept for your records, not counted as preparation for the current route. Changing a goal never marks its requirements complete.</p>
          <ul className="mt-3 space-y-2">{archivedMilestones.map((milestone) => (
            <li key={milestone.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{milestone.title}</span><Badge tone={milestone.status === 'completed' ? 'emerald' : 'slate'}>{milestone.status.replace('_', ' ')}</Badge></div>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{milestone.description}</p>
              {dna.milestones.some((item) => item.id === milestone.id) && <label className="mt-2 flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">Saved status
                <select aria-label={`Archived status for ${milestone.title}`} value={milestone.status} onChange={(event) => setMilestoneStatus(milestone.id, event.target.value as MilestoneStatus)} className={INPUT_CLASS}>
                  <option value="pending">Pending</option><option value="in_progress">In Progress</option><option value="completed">Completed</option>
                </select>
              </label>}
            </li>
          ))}</ul>
        </details>
      )}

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
