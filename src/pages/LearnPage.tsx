import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, LoaderCircle, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { LearningStatus, SkillCategory } from '../types/career';
import { getTargetTrack } from '../utils/careerCalculations';
import { analyzeSkillGaps } from '../services/ai/engines';
import type { EngineRun, SkillGapResult } from '../services/ai/types';

export function LearnPage() {
  const { dna, readiness, upsertSkill, updateLearningModule } = useCareerDNA();
  const track = getTargetTrack(dna);

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<SkillCategory>('Backend & APIs');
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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Learn &amp; Upskill</h1>
          <p className="mt-1 text-sm text-slate-400">
            Structured skill tracks prioritized for{' '}
            <span className="text-slate-200">{track.title}</span> at{' '}
            <span className="font-mono text-slate-200">{dna.dailyStudyHours} hrs/day</span>.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0F1629] px-3.5 py-2 text-xs">
          <span className="text-slate-400">Logged Study Hours: </span>
          <span className="font-mono font-semibold text-blue-400">
            {completedLearningHours}h / {totalLearningHours}h
          </span>
        </div>
      </div>

      <Card className="border-violet-500/20 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-300" />
              AI Skill Gap Analysis
            </div>
            <p className="mt-1 text-xs text-slate-400">Compares your saved skills with the selected track rubric. Missing data stays unknown; self-reported proficiency is not an assessment.</p>
          </div>
          <Button size="sm" disabled={analyzingGaps} onClick={() => void runSkillGap()}>
            {analyzingGaps ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {analyzingGaps ? 'Analyzing…' : showGapResult ? 'Refresh analysis' : 'Analyze skill gaps'}
          </Button>
        </div>
        {showGapResult && gapResult && (
          <div className="mt-4 space-y-3 border-t border-slate-800 pt-4" aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={gapResult.source === 'gemini' ? 'violet' : 'slate'}>{gapResult.source === 'gemini' ? 'Gemini response validated' : 'Deterministic fallback'}</Badge>
              <Badge tone={gapResult.data.overall_status === 'needs_more_data' ? 'amber' : 'blue'}>{gapResult.data.overall_status.replaceAll('_', ' ')}</Badge>
              <span className="text-xs text-slate-400">{gapResult.data.coverage_percent === null ? 'Coverage not calculated' : `Rubric coverage estimate: ${gapResult.data.coverage_percent}%`}</span>
            </div>
            {gapResult.message && <p className="text-xs text-amber-200">{gapResult.message}</p>}
            <div className="grid gap-2 md:grid-cols-2">
              {gapResult.data.gaps.map((gap) => (
                <div key={gap.skill_name} className="rounded-lg border border-slate-800 bg-[#080D1A] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{gap.skill_name}</span>
                    <Badge tone={gap.priority === 'critical' ? 'amber' : gap.priority === 'high' ? 'blue' : 'slate'}>{gap.priority}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {gap.current_proficiency === null ? 'Current level unknown—not zero' : `Self-reported ${gap.current_proficiency}%`}
                    {' · '}{gap.target_proficiency === null ? 'No target level supplied' : `Track target ${gap.target_proficiency}%`}
                    {gap.gap_points !== null ? ` · ${gap.gap_points} point gap` : ''}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{gap.rationale}</p>
                  <p className="mt-2 text-[11px] text-blue-200">Next evidence: {gap.recommended_action}</p>
                </div>
              ))}
            </div>
            {gapResult.data.caveats.length > 0 && <p className="text-[11px] text-slate-400">{gapResult.data.caveats.join(' ')}</p>}
          </div>
        )}
      </Card>

      {/* Recommended Focus from Readiness gaps */}
      {readiness.missingCoreSkills.length > 0 && (
        <Card className="border-amber-500/25 bg-amber-500/5 p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="text-xs">
              <span className="font-semibold text-amber-200">Priority Skill Gaps Detected: </span>
              <span className="text-slate-300">
                Raise proficiency in {readiness.missingCoreSkills.join(', ')} to unlock internship
                readiness.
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
                      category: sk.includes('SQL')
                        ? 'Databases'
                        : sk.includes('API')
                          ? 'Backend & APIs'
                          : 'CS Fundamentals',
                      proficiency: 35,
                      notes: 'Started learning track from Learn & Upskill',
                    })
                  }
                  className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20"
                >
                  + Start tracking {sk}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Interactive Skill Matrix Updater */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Live Career DNA Skill Matrix</h2>
              <p className="text-xs text-slate-400">
                Adjusting proficiency immediately recalculates Readiness Score and Discover matches.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAddSkill} className="mt-4 grid gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            placeholder="Add or update a skill (e.g., FastAPI, PostgreSQL, Docker)"
            className="rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none sm:col-span-5"
          />
          <select
            value={newSkillCategory}
            onChange={(e) => setNewSkillCategory(e.target.value as SkillCategory)}
            className="rounded-lg border border-slate-700 bg-[#080D1A] px-2.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none sm:col-span-3"
          >
            <option value="Languages">Languages</option>
            <option value="Backend & APIs">Backend &amp; APIs</option>
            <option value="Databases">Databases</option>
            <option value="AI & Data">AI &amp; Data</option>
            <option value="Web & Frontend">Web &amp; Frontend</option>
            <option value="CS Fundamentals">CS Fundamentals</option>
          </select>
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#080D1A] px-3 py-1.5 sm:col-span-2">
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={newSkillProficiency}
              onChange={(e) => setNewSkillProficiency(Number(e.target.value))}
              className="w-full accent-blue-500"
            />
            <span className="font-mono text-xs text-blue-300">{newSkillProficiency}%</span>
          </div>
          <Button type="submit" size="sm" className="sm:col-span-2">
            <Plus className="h-3.5 w-3.5" />
            Save Skill
          </Button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {dna.skills.map((skill) => (
            <div
              key={skill.id}
              className="rounded-xl border border-slate-800 bg-[#080D1A] p-3.5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-sm font-medium text-white">{skill.name}</span>
                  <span className="ml-2 text-[11px] text-slate-400">{skill.category}</span>
                </div>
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
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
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
                  className="flex-1 accent-blue-500"
                />
                <span className="w-10 text-right font-mono text-xs font-semibold text-blue-300">
                  {skill.proficiency}%
                </span>
              </div>
              {skill.notes && <p className="text-[11px] text-slate-400">{skill.notes}</p>}
            </div>
          ))}
        </div>
      </Card>

      {/* Structured Learning Modules */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-white">Recommended Study Modules</h2>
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
                      <div className="flex flex-wrap items-center gap-2">
                        <BookOpen className="h-4 w-4 text-blue-400" />
                        <h3 className="text-sm font-semibold text-white">{mod.title}</h3>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <span>Target skill: {mod.skillName}</span>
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

                  <p className="text-xs leading-relaxed text-slate-300">{mod.summary}</p>

                  <ul className="space-y-1 text-[11px] text-slate-400">
                    {mod.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 text-slate-600" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-3.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Module progress</span>
                      <span className="font-mono text-slate-300">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all duration-300"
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
                            onClick={() => updateLearningModule(mod.id, { status })}
                            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                              mod.status === status
                                ? status === 'Completed'
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                  : status === 'In Progress'
                                    ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                                    : 'border-slate-600 bg-slate-800 text-slate-200'
                                : 'border-slate-800 bg-[#080D1A] text-slate-400 hover:text-slate-200'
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
                      className="rounded-md border border-slate-700 bg-[#080D1A] px-2.5 py-1 text-[11px] font-medium text-blue-300 hover:border-blue-500/50"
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
