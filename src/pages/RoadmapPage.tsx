import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, LoaderCircle, PlayCircle, Plus, Sparkles } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { MilestonePhase, MilestoneStatus } from '../types/career';
import { estimateWeeksToComplete, getTargetTrack } from '../utils/careerCalculations';
import { analyzeSkillGaps, architectRoadmap } from '../services/ai/engines';
import { adaptCareerDNA } from '../services/ai/careerDnaAdapter';
import type { AdaptiveRoadmapResult, EngineRun } from '../services/ai/types';

const PHASES: MilestonePhase[] = [
  'Foundation',
  'Core Engineering',
  'Projects & Proof',
  'Internship Readiness',
];

export function RoadmapPage() {
  const { dna, setMilestoneStatus, addMilestone } = useCareerDNA();
  const track = getTargetTrack(dna);

  const [filterStatus, setFilterStatus] = useState<'all' | MilestoneStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPhase, setNewPhase] = useState<MilestonePhase>('Core Engineering');
  const [newWeek, setNewWeek] = useState('Weeks 8–9');
  const [newHours, setNewHours] = useState(12);
  const [newDesc, setNewDesc] = useState('');
  const [roadmapResult, setRoadmapResult] = useState<EngineRun<AdaptiveRoadmapResult> | null>(null);
  const [roadmapVersion, setRoadmapVersion] = useState('');
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);

  const roadmapContextKey = () => {
    const snapshot = adaptCareerDNA(dna);
    snapshot.as_of = '';
    return JSON.stringify(snapshot);
  };
  const runRoadmap = async () => {
    setGeneratingRoadmap(true);
    const requestedVersion = roadmapContextKey();
    try {
      const gaps = await analyzeSkillGaps(dna);
      const result = await architectRoadmap(dna, gaps.data);
      setRoadmapResult(result);
      setRoadmapVersion(requestedVersion);
    } finally {
      setGeneratingRoadmap(false);
    }
  };
  const showRoadmapResult = roadmapResult !== null && roadmapVersion === roadmapContextKey();
  const addSuggestedMilestone = (item: AdaptiveRoadmapResult['milestones'][number]) => {
    if (dna.milestones.some((milestone) => milestone.title.trim().toLowerCase() === item.title.trim().toLowerCase())) return;
    addMilestone({
      phase: item.phase,
      title: item.title,
      targetWeek: `Weeks ${item.target_week_start}–${item.target_week_end}`,
      estimatedHours: item.estimated_hours,
      description: `${item.description}\n\nCompletion check: ${item.completion_check}\nNext action: ${item.next_action}`,
      linkedSkills: item.linked_skills,
    });
  };

  const completedCount = dna.milestones.filter((m) => m.status === 'completed').length;
  const totalCount = dna.milestones.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const remainingHours = dna.milestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const estimatedWeeks = estimateWeeksToComplete(remainingHours, dna.dailyStudyHours);

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addMilestone({
      title: newTitle.trim(),
      phase: newPhase,
      targetWeek: newWeek.trim() || 'Custom',
      estimatedHours: Math.max(2, Number(newHours) || 10),
      description: newDesc.trim() || 'Custom learning milestone added to Career DNA roadmap.',
      linkedSkills: [],
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-white">Career Roadmap</h1>
            <Badge tone="blue">{track.title}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Timeline calibrated to <span className="font-mono text-slate-200">{dna.dailyStudyHours} hrs/day</span>.
            Marking milestones updates your Career Readiness Score and persists locally.
          </p>
        </div>

        <Button size="sm" onClick={() => setShowAddForm((v) => !v)}>
          <Plus className="h-3.5 w-3.5" />
          Add Milestone
        </Button>
      </div>

      <Card className="border-violet-500/20 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-300" />
              Adaptive Roadmap Architect
            </div>
            <p className="mt-1 text-xs text-slate-400">Creates a staged proposal using the selected track, skill gaps, existing learning catalog, saved progress, and your study-hour budget.</p>
          </div>
          <Button size="sm" disabled={generatingRoadmap} onClick={() => void runRoadmap()}>
            {generatingRoadmap ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {generatingRoadmap ? 'Planning…' : showRoadmapResult ? 'Refresh proposal' : 'Generate AI proposal'}
          </Button>
        </div>
        {showRoadmapResult && roadmapResult && (
          <div className="mt-4 space-y-3 border-t border-slate-800 pt-4" aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={roadmapResult.source === 'gemini' ? 'violet' : 'slate'}>{roadmapResult.source === 'gemini' ? 'Gemini response validated' : 'Deterministic fallback'}</Badge>
              <Badge tone={roadmapResult.data.status === 'date_infeasible' ? 'amber' : 'blue'}>{roadmapResult.data.status.replaceAll('_', ' ')}</Badge>
              <span className="text-xs text-slate-400">{roadmapResult.data.estimated_total_hours}h · {roadmapResult.data.estimated_duration_weeks ?? '—'} weeks · {roadmapResult.data.date_feasibility.replaceAll('_', ' ')}</span>
            </div>
            {roadmapResult.message && <p className="text-xs text-amber-200">{roadmapResult.message}</p>}
            <p className="text-[11px] text-slate-400">Proposal only: saved milestones and completion status are not replaced. Add suggestions individually; newly added items start pending.</p>
            {roadmapResult.data.planning_assumptions.length > 0 && <p className="text-[11px] text-slate-400">{roadmapResult.data.planning_assumptions.join(' ')}</p>}
            {roadmapResult.data.milestones.length > 0 ? (
              <div className="space-y-2">
                {roadmapResult.data.milestones.map((item) => {
                  const alreadyAdded = dna.milestones.some((milestone) => milestone.title.trim().toLowerCase() === item.title.trim().toLowerCase());
                  return (
                    <div key={item.id} className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 bg-[#080D1A] p-3 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-white">{item.title}</span>
                          <Badge tone="slate">Weeks {item.target_week_start}–{item.target_week_end}</Badge>
                          <Badge tone="blue">{item.estimated_hours}h</Badge>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.description}</p>
                        <p className="mt-1 text-[11px] text-slate-400">Done when: {item.completion_check}</p>
                        <p className="mt-1 text-[11px] text-blue-200">Next: {item.next_action}</p>
                      </div>
                      <Button size="sm" variant="secondary" disabled={alreadyAdded} onClick={() => addSuggestedMilestone(item)}>
                        {alreadyAdded ? 'Already on roadmap' : 'Add as pending'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-300">No schedule was generated. Review the assumptions and set a positive study-hour budget.</p>
            )}
            {roadmapResult.data.tradeoffs.length > 0 && <p className="text-[11px] text-slate-400">{roadmapResult.data.tradeoffs.join(' ')}</p>}
            {roadmapResult.data.first_week_plan.length > 0 && (
              <details className="rounded-lg border border-slate-800 bg-[#080D1A] p-3">
                <summary className="cursor-pointer text-xs font-medium text-slate-200">First-week plan</summary>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-slate-300">
                  {roadmapResult.data.first_week_plan.map((session) => <li key={session.session}>{session.hours}h — {session.task} <span className="text-slate-500">({session.done_when})</span></li>)}
                </ol>
              </details>
            )}
          </div>
        )}
      </Card>

      {/* Progress summary bar */}
      <Card className="p-5">
        <div className="grid gap-4 sm:grid-cols-4 sm:items-center">
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Overall Milestone Completion</span>
              <span className="font-mono text-blue-400">{completionPct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#080D1A] px-3.5 py-2.5 text-xs">
            <div className="text-slate-400">Milestones Completed</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-white">
              {completedCount} / {totalCount}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#080D1A] px-3.5 py-2.5 text-xs">
            <div className="text-slate-400">Estimated Remaining</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-white">
              {remainingHours}h · ~{estimatedWeeks} wks
            </div>
          </div>
        </div>
      </Card>

      {showAddForm && (
        <Card className="border-blue-500/30 p-5">
          <form onSubmit={handleAddMilestone} className="space-y-4">
            <div className="text-sm font-semibold text-white">Create Custom Roadmap Milestone</div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="text-slate-300">Milestone Title *</span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Deploy FastAPI app with PostgreSQL on Cloud Run"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-slate-300">Phase</span>
                <select
                  value={newPhase}
                  onChange={(e) => setNewPhase(e.target.value as MilestonePhase)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                >
                  {PHASES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-slate-300">Target Window</span>
                <input
                  type="text"
                  value={newWeek}
                  onChange={(e) => setNewWeek(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-slate-300">Estimated Hours</span>
                <input
                  type="number"
                  min={2}
                  max={100}
                  value={newHours}
                  onChange={(e) => setNewHours(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-xs sm:col-span-3">
                <span className="text-slate-300">Description / Success Criteria</span>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What concrete output proves this milestone is complete?"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>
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

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'in_progress', 'pending', 'completed'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              filterStatus === status
                ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                : 'border-slate-800 bg-[#0F1629] text-slate-400 hover:text-slate-200'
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

      {/* Phase Timeline */}
      <div className="space-y-6">
        {PHASES.map((phase) => {
          const items = dna.milestones.filter(
            (m) => m.phase === phase && (filterStatus === 'all' || m.status === filterStatus)
          );
          if (items.length === 0) return null;

          return (
            <section key={phase} className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {phase}
                </h2>
              </div>

              <div className="space-y-3 border-l border-slate-800 pl-4 sm:pl-6">
                {items.map((m) => {
                  const isDone = m.status === 'completed';
                  const isActive = m.status === 'in_progress';

                  return (
                    <Card
                      key={m.id}
                      className={`p-4 transition-colors ${
                        isDone
                          ? 'border-emerald-500/25 bg-[#0C1624]'
                          : isActive
                            ? 'border-blue-500/35 bg-[#101930]'
                            : ''
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                            ) : isActive ? (
                              <PlayCircle className="h-4 w-4 shrink-0 text-blue-400" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                            )}
                            <h3
                              className={`text-sm font-semibold ${
                                isDone ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-white'
                              }`}
                            >
                              {m.title}
                            </h3>
                            <Badge tone="slate">{m.targetWeek}</Badge>
                            {m.isCustom && <Badge tone="violet">Custom</Badge>}
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                              <Clock className="h-3 w-3" />
                              {m.estimatedHours}h
                            </span>
                          </div>

                          <p className="text-xs leading-relaxed text-slate-300">{m.description}</p>

                          {m.linkedSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {m.linkedSkills.map((sk) => (
                                <Badge key={sk} tone="violet">
                                  {sk}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Status controls */}
                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {(
                            [
                              { id: 'pending', label: 'Pending' },
                              { id: 'in_progress', label: 'In Progress' },
                              { id: 'completed', label: 'Completed' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setMilestoneStatus(m.id, opt.id)}
                              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                m.status === opt.id
                                  ? opt.id === 'completed'
                                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                                    : opt.id === 'in_progress'
                                      ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                                      : 'border-slate-600 bg-slate-800 text-slate-200'
                                  : 'border-slate-800 bg-[#080D1A] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
