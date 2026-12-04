import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiDataNotice } from '../components/ui/AiDataNotice';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { LearningPractice } from '../components/practice/LearningPractice';
import { findCareer } from '../guidance/catalog';
import { analyzeSkillGaps } from '../services/ai/engines';
import type { EngineRun, SkillGapResult } from '../services/ai/types';
import type { LearningStatus, SkillCategory } from '../types/career';

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-400';

export function LearnPage() {
  const { dna, targetTrack, readiness, upsertSkill, removeSkill, updateLearningModule } =
    useCareerDNA();

  const career = findCareer(dna.targetTrackId);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<SkillCategory>('Professional Practice');
  const [newSkillProficiency, setNewSkillProficiency] = useState(40);
  const [gapResult, setGapResult] = useState<EngineRun<SkillGapResult> | null>(null);
  const [gapVersion, setGapVersion] = useState('');
  const [analyzingGaps, setAnalyzingGaps] = useState(false);

  const runSkillGap = async () => {
    setAnalyzingGaps(true);
    const requestedVersion = dna.updatedAt;
    try {
      const result = await analyzeSkillGaps(dna);
      setGapResult(result);
      setGapVersion(requestedVersion);
    } finally {
      setAnalyzingGaps(false);
    }
  };
  const showGapResult = gapResult !== null && gapVersion === dna.updatedAt;

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    upsertSkill({
      name: newSkillName.trim(),
      category: newSkillCategory,
      proficiency: newSkillProficiency,
    });
    setNewSkillName('');
  };

  const totalLearningHours = dna.learningModules.reduce((sum, m) => sum + m.estimatedHours, 0);
  const completedLearningHours = dna.learningModules.reduce((sum, m) => sum + m.completedHours, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Learn & Skills"
        subtitle={`Structured study tracks for ${targetTrack.title} at ${dna.dailyStudyHours}h/day · ${completedLearningHours}h / ${totalLearningHours}h logged`}
        action={
          <Button size="sm" disabled={analyzingGaps} onClick={() => void runSkillGap()}>
            {analyzingGaps ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {analyzingGaps
              ? 'Analyzing…'
              : showGapResult
                ? 'Refresh Skill Gaps'
                : 'Analyze Skill Gaps'}
          </Button>
        }
      />
      <AiDataNotice />
      <LearningPractice />

      {showGapResult && gapResult && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Skill Gap Audit ({targetTrack.title})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={gapResult.source === 'ai' ? 'emerald' : 'slate'}>
                {gapResult.source === 'ai' ? 'AI Generated' : 'Deterministic Fallback'}
              </Badge>
              <Badge tone={gapResult.data.overall_status === 'needs_more_data' ? 'amber' : 'blue'}>
                {gapResult.data.overall_status.replaceAll('_', ' ')}
              </Badge>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {gapResult.data.coverage_percent === null
                  ? 'Coverage uncalculated'
                  : `Rubric coverage: ${gapResult.data.coverage_percent}%`}
              </span>
            </div>
          </div>

          {gapResult.message && (
            <p className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              {gapResult.message}
            </p>
          )}

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {gapResult.data.gaps.map((gap) => (
              <div
                key={gap.skill_name}
                className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                    {gap.skill_name}
                  </span>
                  <Badge
                    tone={
                      gap.priority === 'critical'
                        ? 'amber'
                        : gap.priority === 'high'
                          ? 'blue'
                          : 'slate'
                    }
                  >
                    {gap.priority}
                  </Badge>
                </div>
                <p className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {gap.current_proficiency === null
                    ? 'Current: Unknown (not zero)'
                    : `Self-reported: ${gap.current_proficiency}%`}
                  {' · '}
                  {gap.target_proficiency === null
                    ? 'No target'
                    : `Target: ${gap.target_proficiency}%`}
                  {gap.gap_points !== null ? ` · Gap ${gap.gap_points}pts` : ''}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {gap.rationale}
                </p>
                <p className="mt-2 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                  Next evidence: {gap.recommended_action}
                </p>
              </div>
            ))}
          </div>

          {gapResult.data.caveats.length > 0 && (
            <p className="mt-3 text-[11px] text-zinc-500 dark:text-zinc-400">
              {gapResult.data.caveats.join(' ')}
            </p>
          )}
        </Card>
      )}

      {readiness.missingCoreSkills.length > 0 && (
        <Card className="p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="text-xs">
              <span className="font-semibold text-zinc-950 dark:text-zinc-100">
                Missing or early-stage core skills:{' '}
              </span>
              <span className="text-zinc-600 dark:text-zinc-400">
                Start tracking {readiness.missingCoreSkills.join(', ')} to update your matrix.
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {readiness.missingCoreSkills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() =>
                    upsertSkill({
                      name: sk,
                      category: career && !/technology|engineering/i.test(career.domain)
                        ? 'Professional Practice'
                        : sk.includes('SQL')
                        ? 'Databases'
                        : sk.includes('API')
                          ? 'Backend & APIs'
                          : sk.includes('ML') || sk.includes('Machine')
                            ? 'AI & Data'
                            : 'CS Fundamentals',
                      proficiency: 35,
                      notes: 'Started tracking from Learn & Skills',
                    })
                  }
                  className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
                >
                  + Track {sk}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Skill Matrix */}
      <Card className="p-5">
        <div className="flex items-center gap-2 border-b border-zinc-200 pb-3.5 dark:border-zinc-800">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Career DNA Skill Matrix ({dna.skills.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Self-reported proficiency sliders recalculate Readiness, Discover, and Opportunities
              immediately.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddSkill} className="mt-4 grid gap-2 sm:grid-cols-12">
          <input
            type="text"
            aria-label="New skill name"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            placeholder="Add a skill (e.g., research, communication, design, SQL)"
            className={`${INPUT_CLASS} sm:col-span-5`}
          />
          <select
            aria-label="New skill category"
            value={newSkillCategory}
            onChange={(e) => setNewSkillCategory(e.target.value as SkillCategory)}
            className={`${INPUT_CLASS} sm:col-span-3`}
          >
            <option value="Professional Practice">Professional Practice</option>
            <option value="Languages">Languages</option>
            <option value="Backend & APIs">Backend &amp; APIs</option>
            <option value="Databases">Databases</option>
            <option value="AI & Data">AI &amp; Data</option>
            <option value="Web & Frontend">Web &amp; Frontend</option>
            <option value="CS Fundamentals">CS Fundamentals</option>
          </select>
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950 sm:col-span-2">
            <input
              type="range"
              aria-label="New skill proficiency percentage"
              min={10}
              max={100}
              step={5}
              value={newSkillProficiency}
              onChange={(e) => setNewSkillProficiency(Number(e.target.value))}
              className="w-full accent-indigo-600 dark:accent-indigo-400"
            />
            <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
              {newSkillProficiency}%
            </span>
          </div>
          <Button type="submit" size="sm" className="sm:col-span-2">
            <Plus className="h-3.5 w-3.5" />
            Save
          </Button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {dna.skills.map((skill) => (
            <div
              key={skill.id}
              className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                    {skill.name}
                  </span>
                  <span className="ml-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {skill.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge
                    tone={
                      skill.level === 'Advanced'
                        ? 'emerald'
                        : skill.level === 'Intermediate'
                          ? 'blue'
                          : 'slate'
                    }
                  >
                    {skill.level}
                  </Badge>
                  <button
                    type="button"
                    aria-label={`Remove ${skill.name}`}
                    onClick={() => removeSkill(skill.id)}
                    className="rounded-md p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  aria-label={`${skill.name} proficiency percentage`}
                  min={5}
                  max={100}
                  step={5}
                  value={skill.proficiency}
                  onChange={(e) =>
                    upsertSkill({
                      id: skill.id,
                      name: skill.name,
                      category: skill.category,
                      proficiency: Number(e.target.value),
                    })
                  }
                  className="flex-1 accent-indigo-600 dark:accent-indigo-400"
                />
                <span className="w-10 text-right font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {skill.proficiency}%
                </span>
              </div>
              {skill.notes && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{skill.notes}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Study Modules */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          Structured Study Modules
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {dna.learningModules.map((mod) => {
            const pct =
              mod.estimatedHours > 0
                ? Math.round((mod.completedHours / mod.estimatedHours) * 100)
                : 0;
            return (
              <Card key={mod.id} className="flex flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                          {mod.title}
                        </h3>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span>{mod.skillName}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3" />
                          {mod.completedHours}/{mod.estimatedHours}h
                        </span>
                      </div>
                    </div>
                    <Badge
                      tone={
                        mod.priority === 'Core'
                          ? 'blue'
                          : mod.priority === 'Recommended'
                            ? 'violet'
                            : 'slate'
                      }
                    >
                      {mod.priority}
                    </Badge>
                  </div>

                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {mod.summary}
                  </p>

                  <ul className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {mod.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 text-zinc-400 dark:text-zinc-600" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-zinc-500 dark:text-zinc-400">Progress</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1">
                      {(['Not Started', 'In Progress', 'Completed'] as LearningStatus[]).map(
                        (status) => (
                          <button
                            key={status}
                            type="button"
                            aria-pressed={mod.status === status}
                            onClick={() => updateLearningModule(mod.id, { status })}
                            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                              mod.status === status
                                ? status === 'Completed'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                                  : status === 'In Progress'
                                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                                    : 'border-zinc-300 bg-zinc-100 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
                                : 'border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
                            }`}
                          >
                            {status}
                          </button>
                        )
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateLearningModule(mod.id, {
                          completedHours: Math.min(mod.estimatedHours, mod.completedHours + 2),
                          status:
                            mod.completedHours + 2 >= mod.estimatedHours
                              ? 'Completed'
                              : 'In Progress',
                        })
                      }
                      className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-indigo-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-indigo-400 dark:hover:bg-zinc-900"
                    >
                      +2h Study
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
