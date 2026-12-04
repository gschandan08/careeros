import { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  GraduationCap,
  Plus,
} from 'lucide-react';
import { Badge, Button, Card } from '../ui/Card';
import {
  getIndiaPathway,
  getStageProgressStatus,
  INDIA_PATHWAY_ROUTES,
  resolvePathwaySelection,
  type StageProgressStatus,
} from '../../data/indiaPathways';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import type { AppRoute, IndiaPathwayId, IndiaStageId } from '../../types/career';

interface IndiaCareerPathwayProps {
  onNavigate?: (route: AppRoute) => void;
}

const SELECT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100';

function canPlanWorkAfter(id: IndiaStageId) {
  return id.startsWith('ug-') || id.startsWith('pg-') || id === 'phd' || id === 'polytechnic-diploma';
}

function statusMeta(status: StageProgressStatus): {
  label: string;
  tone: 'emerald' | 'blue' | 'slate';
} {
  switch (status) {
    case 'completed':
      return { label: 'Completed', tone: 'emerald' };
    case 'current':
      return { label: 'You are here', tone: 'blue' };
    case 'planned':
      return { label: 'Planned next', tone: 'slate' };
    case 'beyond_target':
      return { label: 'Optional future', tone: 'slate' };
  }
}

export function IndiaCareerPathway({ onNavigate }: IndiaCareerPathwayProps) {
  const { dna, targetTrack, updatePathwaySelection, addMilestone } = useCareerDNA();

  const selection = resolvePathwaySelection(dna);
  const route = getIndiaPathway(selection.routeId);
  const currentIndex = Math.max(
    0,
    route.stages.findIndex((stage) => stage.id === selection.currentStageId)
  );
  const targetIndex = Math.max(
    currentIndex,
    route.stages.findIndex((stage) => stage.id === selection.targetStageId)
  );

  const [inspectedStageId, setInspectedStageId] = useState<IndiaStageId>(selection.currentStageId);

  const effectiveInspectedStageId = route.stages.some((stage) => stage.id === inspectedStageId)
    ? inspectedStageId
    : selection.currentStageId;

  const inspectedIndex = Math.max(
    0,
    route.stages.findIndex((stage) => stage.id === effectiveInspectedStageId)
  );
  const inspectedStage = route.stages[inspectedIndex] ?? route.stages[0];
  const inspectedStatus = getStageProgressStatus(inspectedIndex, currentIndex, targetIndex);

  const alreadyAddedMilestone = dna.milestones.some(
    (m) =>
      m.title.trim().toLowerCase() ===
      inspectedStage.suggestedMilestone.title.trim().toLowerCase()
  );

  const handleRouteChange = (nextRouteId: IndiaPathwayId) => {
    const nextRoute = getIndiaPathway(nextRouteId);
    const nextCurrent =
      nextRoute.stages.find((s) => s.id === selection.currentStageId)?.id ??
      nextRoute.stages[Math.min(2, nextRoute.stages.length - 1)].id;
    updatePathwaySelection({
      routeId: nextRouteId,
      currentStageId: nextCurrent,
      targetStageId: nextRoute.defaultTargetStageId,
    });
    setInspectedStageId(nextCurrent);
  };

  const handleCurrentStageChange = (nextCurrentStageId: IndiaStageId) => {
    updatePathwaySelection({ currentStageId: nextCurrentStageId });
    setInspectedStageId(nextCurrentStageId);
  };

  const handleTargetStageChange = (nextTargetStageId: IndiaStageId) => {
    updatePathwaySelection({ targetStageId: nextTargetStageId });
  };

  const handleAddStageMilestone = () => {
    if (alreadyAddedMilestone) return;
    addMilestone({
      trackId: dna.targetTrackId,
      phase: inspectedStage.suggestedMilestone.phase,
      title: inspectedStage.suggestedMilestone.title,
      description: inspectedStage.suggestedMilestone.description,
      targetWeek: inspectedStage.suggestedMilestone.targetWeek,
      estimatedHours: inspectedStage.suggestedMilestone.estimatedHours,
      linkedSkills: [inspectedStage.shortLabel, targetTrack.title],
      isCustom: true,
    });
  };

  const targetOptions = route.stages.slice(currentIndex);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">
              <GraduationCap className="h-3 w-3" />
              Post-10th India Pathway
            </Badge>
            <Badge tone="slate">{route.stages.length} lifecycle stages</Badge>
          </div>
          <h2 className="mt-2 text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {route.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {route.tagline} Click any stage below to see important entrance exams, internship
            windows, and where you can exit directly for a job.
          </p>
        </div>
      </div>

      {/* Interactive Controls: Stream, Current Stage, Target Horizon */}
      <div className="mt-4 grid gap-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div>
          <label
            htmlFor="pathway-route-select"
            className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
          >
            Post-10th Stream / Route
          </label>
          <select
            id="pathway-route-select"
            value={selection.routeId}
            onChange={(e) => handleRouteChange(e.target.value as IndiaPathwayId)}
            className={SELECT_CLASS}
          >
            {INDIA_PATHWAY_ROUTES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.shortTitle}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="pathway-current-stage"
            className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
          >
            Where I am right now
          </label>
          <select
            id="pathway-current-stage"
            value={selection.currentStageId}
            onChange={(e) => handleCurrentStageChange(e.target.value as IndiaStageId)}
            className={SELECT_CLASS}
          >
            {route.stages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.shortLabel} ({stage.duration})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="pathway-target-stage"
            className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
          >
            Planned academic horizon
          </label>
          <select
            id="pathway-target-stage"
            value={selection.targetStageId}
            onChange={(e) => handleTargetStageChange(e.target.value as IndiaStageId)}
            className={SELECT_CLASS}
          >
            {targetOptions.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.id === selection.currentStageId && canPlanWorkAfter(stage.id)
                  ? `Job exit after ${stage.shortLabel}`
                  : `Continue up to ${stage.shortLabel}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Stage Stepper */}
      <div
        role="group"
        aria-label="Post-10th India education stages"
        className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
      >
        {route.stages.map((stage, idx) => {
          const status = getStageProgressStatus(idx, currentIndex, targetIndex);
          const meta = statusMeta(status);
          const isInspected = stage.id === inspectedStage.id;
          const primaryExam = stage.entranceExams[0]?.name.split('(')[0].trim();

          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={isInspected}
              onClick={() => setInspectedStageId(stage.id)}
              className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                isInspected
                  ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600/30 dark:border-indigo-400 dark:bg-indigo-950/40 dark:ring-indigo-400/30'
                  : status === 'beyond_target'
                    ? 'border-dashed border-zinc-300 bg-zinc-50/50 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-zinc-600'
                    : 'border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    0{idx + 1}
                  </span>
                  <Badge tone={meta.tone}>
                    {status === 'completed' && <CheckCircle2 className="h-3 w-3" />}
                    {meta.label}
                  </Badge>
                </div>
                <div className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {stage.shortLabel}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-300">
                  {stage.duration}
                </div>
              </div>
              {primaryExam && (
                <div className="mt-3 border-t border-zinc-200/80 pt-2 text-[11px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                  Key exam: <span className="font-medium text-zinc-900 dark:text-zinc-200">{primaryExam}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Stage Breakdown: Exams, Internships, Job Exit Points */}
      <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 pb-3.5 dark:border-zinc-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Stage {inspectedIndex + 1}: {inspectedStage.title}
              </h3>
              <Badge tone={statusMeta(inspectedStatus).tone}>
                {statusMeta(inspectedStatus).label}
              </Badge>
              <Badge tone="slate">{inspectedStage.duration}</Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {inspectedStage.summary}
            </p>
          </div>
          <Button
            size="sm"
            variant={alreadyAddedMilestone ? 'secondary' : 'primary'}
            onClick={handleAddStageMilestone}
            disabled={alreadyAddedMilestone}
          >
            {alreadyAddedMilestone ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added to Roadmap
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add Stage Milestone
              </>
            )}
          </Button>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {/* 1. Entrance Exams */}
          <div className="rounded-lg border border-zinc-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              <BookOpenCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Important Entrance Exams
            </div>
            <div className="mt-2.5 space-y-3">
              {inspectedStage.entranceExams.map((exam) => (
                <div
                  key={exam.name}
                  className="border-b border-zinc-100 pb-2.5 last:border-b-0 last:pb-0 dark:border-zinc-800/80"
                >
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {exam.name}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                    Typical cycle: {exam.timing}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Options to investigate: {exam.unlocks}. {exam.prepNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Internship Windows */}
          <div className="rounded-lg border border-zinc-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              <Compass className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Internship Windows
            </div>
            <div className="mt-2.5 space-y-3">
              {inspectedStage.internshipWindows.map((win) => (
                <div
                  key={win.window}
                  className="border-b border-zinc-100 pb-2.5 last:border-b-0 last:pb-0 dark:border-zinc-800/80"
                >
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {win.window}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {win.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Job Exit Points */}
          <div className="rounded-lg border border-zinc-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              <Briefcase className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Job Exit / Career Off-Ramps
            </div>
            <div className="mt-2.5 space-y-3">
              {inspectedStage.jobExitPoints.map((exit) => (
                <div
                  key={exit.label}
                  className="border-b border-zinc-100 pb-2.5 last:border-b-0 last:pb-0 dark:border-zinc-800/80"
                >
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {exit.label}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    Roles: {exit.roles}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {exit.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <span>
            Aligned with your active CareerOS track:{' '}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {targetTrack.title}
            </strong>{' '}
            (illustrative cycles, not live dates or admission guarantees). Check the <a className="underline" href="https://gate2026.iitg.ac.in/">GATE organiser’s guidance</a> or <a className="underline" href="https://nimcet.admissions.nic.in/">NIMCET portal</a> and the current programme notice.
          </span>
          {onNavigate && (
            <Button variant="ghost" size="sm" onClick={() => onNavigate('opportunities')}>
              Explore Internships &amp; Hackathons
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
