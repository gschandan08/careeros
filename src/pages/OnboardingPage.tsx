import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Dna, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { ARJUN_DEMO_PERSONA, CAREER_TRACKS } from '../data/demoPersona';
import type { SkillCategory, SkillItem } from '../types/career';
import { levelFromProficiency } from '../utils/careerCalculations';

interface OnboardingPageProps {
  onComplete: () => void;
  onCancel: () => void;
}

const INTEREST_OPTIONS = [
  'Backend Development',
  'AI',
  'Web Development',
  'Cloud & DevOps',
  'Data Engineering',
  'Systems Programming',
];

const SKILL_PRESETS: { name: string; category: SkillCategory; defaultProficiency: number }[] = [
  { name: 'C', category: 'Languages', defaultProficiency: 55 },
  { name: 'Python', category: 'Languages', defaultProficiency: 40 },
  { name: 'HTML', category: 'Web & Frontend', defaultProficiency: 60 },
  { name: 'CSS', category: 'Web & Frontend', defaultProficiency: 45 },
  { name: 'JavaScript / TypeScript', category: 'Languages', defaultProficiency: 40 },
  { name: 'SQL & Databases', category: 'Databases', defaultProficiency: 30 },
  { name: 'Git & Linux', category: 'CS Fundamentals', defaultProficiency: 45 },
  { name: 'REST APIs (FastAPI / Node)', category: 'Backend & APIs', defaultProficiency: 30 },
];

export function OnboardingPage({ onComplete, onCancel }: OnboardingPageProps) {
  const { dna, completeOnboarding } = useCareerDNA();

  const [step, setStep] = useState(1);
  const [name, setName] = useState(dna.isDemoPersona ? '' : dna.name);
  const [degree, setDegree] = useState(dna.academic.degree || 'B.Tech');
  const [branch, setBranch] = useState(dna.academic.branch || 'CSE');
  const [year, setYear] = useState(dna.academic.year || 'Second year');
  const [cgpa, setCgpa] = useState(String(dna.academic.cgpa || '7.4'));
  const [institution, setInstitution] = useState(
    dna.isDemoPersona ? '' : dna.academic.institution
  );

  const [interests, setInterests] = useState<string[]>(
    dna.interests.length > 0 ? dna.interests : ['Backend Development', 'AI']
  );
  const [targetTrackId, setTargetTrackId] = useState(dna.targetTrackId || 'backend-engineering');
  const [primaryGoal, setPrimaryGoal] = useState(
    dna.isDemoPersona ? 'Secure a backend development internship' : dna.primaryGoal
  );

  const [skills, setSkills] = useState<SkillItem[]>(
    dna.isDemoPersona
      ? [
          { id: 'init-c', name: 'C', category: 'Languages', level: 'Intermediate', proficiency: 55 },
          { id: 'init-py', name: 'Python', category: 'Languages', level: 'Beginner', proficiency: 38 },
        ]
      : dna.skills
  );
  const [customSkillName, setCustomSkillName] = useState('');
  const [customSkillCategory, setCustomSkillCategory] = useState<SkillCategory>('Languages');
  const customSkillProficiency = 45;

  const [dailyStudyHours, setDailyStudyHours] = useState(dna.dailyStudyHours || 2);
  const [error, setError] = useState('');

  const handlePrefillDemo = () => {
    setName(ARJUN_DEMO_PERSONA.name);
    setDegree(ARJUN_DEMO_PERSONA.academic.degree);
    setBranch(ARJUN_DEMO_PERSONA.academic.branch);
    setYear(ARJUN_DEMO_PERSONA.academic.year);
    setCgpa(String(ARJUN_DEMO_PERSONA.academic.cgpa));
    setInstitution(ARJUN_DEMO_PERSONA.academic.institution);
    setInterests(ARJUN_DEMO_PERSONA.interests);
    setTargetTrackId(ARJUN_DEMO_PERSONA.targetTrackId);
    setPrimaryGoal(ARJUN_DEMO_PERSONA.primaryGoal);
    setSkills(ARJUN_DEMO_PERSONA.skills);
    setDailyStudyHours(ARJUN_DEMO_PERSONA.dailyStudyHours);
    setError('');
  };

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const addPresetSkill = (preset: (typeof SKILL_PRESETS)[number]) => {
    if (skills.some((s) => s.name.toLowerCase() === preset.name.toLowerCase())) return;
    setSkills((prev) => [
      ...prev,
      {
        id: `ob-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: preset.name,
        category: preset.category,
        proficiency: preset.defaultProficiency,
        level: levelFromProficiency(preset.defaultProficiency),
      },
    ]);
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customSkillName.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setError(`"${trimmed}" is already in your skill list.`);
      return;
    }
    setError('');
    setSkills((prev) => [
      ...prev,
      {
        id: `ob-${Date.now()}`,
        name: trimmed,
        category: customSkillCategory,
        proficiency: customSkillProficiency,
        level: levelFromProficiency(customSkillProficiency),
      },
    ]);
    setCustomSkillName('');
  };

  const validateStep = (currentStep: number): boolean => {
    setError('');
    if (currentStep === 1) {
      if (!name.trim()) {
        setError('Please enter your name to personalize Career DNA.');
        return false;
      }
      const parsedCgpa = Number(cgpa);
      if (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
        setError('Please enter a valid CGPA between 0.0 and 10.0.');
        return false;
      }
    }
    if (currentStep === 2) {
      if (interests.length === 0) {
        setError('Select at least one engineering interest.');
        return false;
      }
      if (!primaryGoal.trim()) {
        setError('Enter a clear primary career goal.');
        return false;
      }
    }
    if (currentStep === 3 && skills.length === 0) {
      setError('Add at least one current skill so CareerOS can compute your baseline.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const handleFinish = () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    completeOnboarding({
      name: name.trim(),
      degree,
      branch,
      year,
      cgpa: Number(cgpa),
      institution: institution.trim(),
      interests,
      primaryGoal: primaryGoal.trim(),
      targetTrackId,
      dailyStudyHours,
      skills,
    });
    onComplete();
  };

  return (
    <div className="min-h-screen bg-[#060913] px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-600/20 text-blue-400">
              <Dna className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white">Initialize Career DNA</h1>
              <p className="text-xs text-slate-400">
                Step {step} of 4 · Saved directly to your local CareerOS workspace
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handlePrefillDemo}>
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              Prefill Demo (Arjun)
            </Button>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              Back
            </Button>
          </div>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2">
          {['Academics', 'Goals & Track', 'Skill Baseline', 'Study Time'].map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <div key={label} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    done ? 'bg-emerald-500' : active ? 'bg-blue-500' : 'bg-slate-800'
                  }`}
                />
                <div
                  className={`text-[11px] font-medium ${
                    active ? 'text-blue-300' : done ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {num}. {label}
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <Card className="p-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Academic Background</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Used to calibrate internship eligibility, semester pacing, and academic readiness.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-300">Full Name *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Arjun Sharma"
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-300">College / Institute</span>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g., NIT / Tier-2 Engineering College"
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-300">Degree</span>
                  <select
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="B.Tech">B.Tech</option>
                    <option value="B.E.">B.E.</option>
                    <option value="B.Sc CS">B.Sc CS</option>
                    <option value="BCA">BCA</option>
                    <option value="M.Tech">M.Tech</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-300">Branch</span>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="AI & DS">AI &amp; DS</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="Mechanical">Mechanical</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-300">Current Year</span>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="First year">First year</option>
                    <option value="Second year">Second year</option>
                    <option value="Third year">Third year</option>
                    <option value="Final year">Final year</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-300">Current CGPA (out of 10)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Career Interests &amp; Primary Goal</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Determines track suitability, roadmap milestones, and skill gap priorities.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-300">Engineering Interests</div>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((opt) => {
                    const selected = interests.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleInterest(opt)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-blue-500 bg-blue-600/20 text-blue-200'
                            : 'border-slate-700 bg-[#080D1A] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-300">Target Career Track</div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CAREER_TRACKS.map((track) => {
                    const active = targetTrackId === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setTargetTrackId(track.id)}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-blue-500 bg-blue-600/10'
                            : 'border-slate-800 bg-[#080D1A] hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{track.title}</span>
                          {active && <Badge tone="blue">Selected</Badge>}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{track.tagline}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-slate-300">Primary Career Goal *</span>
                <input
                  type="text"
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value)}
                  placeholder="e.g., Secure a backend development internship"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Skills &amp; Proficiency</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Add your current languages, frameworks, or CS fundamentals and adjust proficiency.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400">Quick-add common skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_PRESETS.map((preset) => {
                    const already = skills.some(
                      (s) => s.name.toLowerCase() === preset.name.toLowerCase()
                    );
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        disabled={already}
                        onClick={() => addPresetSkill(preset)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#080D1A] px-2.5 py-1 text-xs text-slate-300 hover:border-blue-500/50 hover:text-white disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleAddCustomSkill} className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  placeholder="Custom skill (e.g., Docker, Java)"
                  className="rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none sm:col-span-5"
                />
                <select
                  value={customSkillCategory}
                  onChange={(e) => setCustomSkillCategory(e.target.value as SkillCategory)}
                  className="rounded-lg border border-slate-700 bg-[#080D1A] px-2.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none sm:col-span-4"
                >
                  <option value="Languages">Languages</option>
                  <option value="Backend & APIs">Backend &amp; APIs</option>
                  <option value="Databases">Databases</option>
                  <option value="AI & Data">AI &amp; Data</option>
                  <option value="Web & Frontend">Web &amp; Frontend</option>
                  <option value="CS Fundamentals">CS Fundamentals</option>
                </select>
                <Button type="submit" variant="secondary" size="sm" className="sm:col-span-3">
                  Add Skill
                </Button>
              </form>

              <div className="space-y-2.5">
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-[#080D1A] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{skill.name}</span>
                        <Badge tone="slate">{skill.level}</Badge>
                      </div>
                      <span className="text-[11px] text-slate-400">{skill.category}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={skill.proficiency}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSkills((prev) =>
                            prev.map((item) =>
                              item.id === skill.id
                                ? { ...item, proficiency: val, level: levelFromProficiency(val) }
                                : item
                            )
                          );
                        }}
                        className="w-28 accent-blue-500"
                      />
                      <span className="w-10 text-right font-mono text-xs text-blue-300">
                        {skill.proficiency}%
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${skill.name}`}
                        onClick={() => setSkills((prev) => prev.filter((item) => item.id !== skill.id))}
                        className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Daily Learning Bandwidth &amp; Career DNA Summary
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Be realistic — CareerOS schedules your roadmap milestones around this daily time.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080D1A] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    Available study time per day
                  </span>
                  <span className="font-mono text-lg font-semibold text-blue-400">
                    {dailyStudyHours} hrs / day
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={6}
                  step={0.5}
                  value={dailyStudyHours}
                  onChange={(e) => setDailyStudyHours(Number(e.target.value))}
                  className="mt-3 w-full accent-blue-500"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>0.5 hr (Light)</span>
                  <span>2 hrs (Consistent)</span>
                  <span>6 hrs (Intensive)</span>
                </div>
              </div>

              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs space-y-2">
                <div className="font-semibold text-blue-200">Ready to Generate Career DNA</div>
                <div className="grid gap-2 text-slate-300 sm:grid-cols-2">
                  <div>
                    <span className="text-slate-400">Student:</span> {name} ({degree} {branch},{' '}
                    {year})
                  </div>
                  <div>
                    <span className="text-slate-400">CGPA:</span> {cgpa}
                  </div>
                  <div>
                    <span className="text-slate-400">Goal:</span> {primaryGoal}
                  </div>
                  <div>
                    <span className="text-slate-400">Skills Logged:</span> {skills.length} skills
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
            <Button
              variant="ghost"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            {step < 4 ? (
              <Button onClick={handleNext}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleFinish}>
                <Check className="h-4 w-4" />
                Save Career DNA &amp; Open Dashboard
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
