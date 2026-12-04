import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Database, Plus, Sparkles, X } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { ARJUN_DEMO_PERSONA, CAREER_TRACKS } from '../data/demoPersona';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { PersonalDetails, SkillCategory, SkillItem } from '../types/career';
import { levelFromProficiency } from '../utils/careerCalculations';

interface OnboardingPageProps {
  onComplete: () => void;
  onCancel: () => void;
}

const INTEREST_OPTIONS = [
  'Backend Development',
  'AI',
  'Data',
  'Full-Stack Web',
  'UI & Frontend',
  'Systems',
  'Cloud',
  'DevOps',
  'APIs',
  'Product Engineering',
];

const QUICK_SKILLS: { name: string; category: SkillCategory }[] = [
  { name: 'Python', category: 'Languages' },
  { name: 'C', category: 'Languages' },
  { name: 'JavaScript / TypeScript', category: 'Web & Frontend' },
  { name: 'HTML', category: 'Web & Frontend' },
  { name: 'CSS', category: 'Web & Frontend' },
  { name: 'SQL & Databases', category: 'Databases' },
  { name: 'REST APIs (FastAPI / Node)', category: 'Backend & APIs' },
  { name: 'Git & Linux', category: 'CS Fundamentals' },
  { name: 'Data Structures & Algorithms', category: 'CS Fundamentals' },
  { name: 'Machine Learning Foundations', category: 'AI & Data' },
  { name: 'Docker & Containers', category: 'CS Fundamentals' },
];

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-400';

export function OnboardingPage({ onComplete, onCancel }: OnboardingPageProps) {
  const { dna, completeOnboarding } = useCareerDNA();

  const [step, setStep] = useState(1);

  const [name, setName] = useState(dna.isDemoPersona ? '' : dna.name);
  const [degree, setDegree] = useState(dna.academic.degree || 'B.Tech');
  const [branch, setBranch] = useState(dna.academic.branch || 'CSE');
  const [year, setYear] = useState(dna.academic.year || 'Second year');
  const [cgpa, setCgpa] = useState(String(dna.academic.cgpa || 7.5));
  const [institution, setInstitution] = useState(
    dna.isDemoPersona ? '' : dna.academic.institution
  );
  const [email, setEmail] = useState(dna.isDemoPersona ? '' : (dna.personalDetails?.email ?? ''));
  const [phone, setPhone] = useState(dna.isDemoPersona ? '' : (dna.personalDetails?.phone ?? ''));
  const [location, setLocation] = useState(
    dna.isDemoPersona ? '' : (dna.personalDetails?.location ?? '')
  );
  const [githubUrl, setGithubUrl] = useState(
    dna.isDemoPersona ? '' : (dna.personalDetails?.githubUrl ?? '')
  );
  const [linkedinUrl, setLinkedinUrl] = useState(
    dna.isDemoPersona ? '' : (dna.personalDetails?.linkedinUrl ?? '')
  );

  const [interests, setInterests] = useState<string[]>(dna.interests);
  const [targetTrackId, setTargetTrackId] = useState(dna.targetTrackId);
  const [primaryGoal, setPrimaryGoal] = useState(dna.isDemoPersona ? '' : dna.primaryGoal);
  const [dailyStudyHours, setDailyStudyHours] = useState(dna.dailyStudyHours || 2);
  const [targetDate, setTargetDate] = useState(dna.personalDetails?.targetDate ?? '');
  const [modePreference, setModePreference] = useState<PersonalDetails['modePreference']>(
    dna.personalDetails?.modePreference ?? 'flexible'
  );

  const [skills, setSkills] = useState<SkillItem[]>(
    dna.isDemoPersona
      ? [
          {
            id: 'sk-init-python',
            name: 'Python',
            category: 'Languages',
            level: 'Beginner',
            proficiency: 40,
            notes: '',
          },
        ]
      : dna.skills
  );
  const [customSkillName, setCustomSkillName] = useState('');

  const handlePrefillDemo = () => {
    setName(ARJUN_DEMO_PERSONA.name);
    setDegree(ARJUN_DEMO_PERSONA.academic.degree);
    setBranch(ARJUN_DEMO_PERSONA.academic.branch);
    setYear(ARJUN_DEMO_PERSONA.academic.year);
    setCgpa(String(ARJUN_DEMO_PERSONA.academic.cgpa));
    setInstitution(ARJUN_DEMO_PERSONA.academic.institution);
    setLocation(ARJUN_DEMO_PERSONA.personalDetails?.location ?? 'Hyderabad, India');
    setInterests(ARJUN_DEMO_PERSONA.interests);
    setTargetTrackId(ARJUN_DEMO_PERSONA.targetTrackId);
    setPrimaryGoal(ARJUN_DEMO_PERSONA.primaryGoal);
    setDailyStudyHours(ARJUN_DEMO_PERSONA.dailyStudyHours);
    setSkills(ARJUN_DEMO_PERSONA.skills);
  };

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleQuickSkill = (nameToToggle: string, category: SkillCategory) => {
    const exists = skills.some((s) => s.name.toLowerCase() === nameToToggle.toLowerCase());
    if (exists) {
      setSkills((prev) => prev.filter((s) => s.name.toLowerCase() !== nameToToggle.toLowerCase()));
    } else {
      setSkills((prev) => [
        ...prev,
        {
          id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: nameToToggle,
          category,
          level: 'Beginner',
          proficiency: 40,
          notes: '',
        },
      ]);
    }
  };

  const addCustomSkill = () => {
    const trimmed = customSkillName.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setCustomSkillName('');
      return;
    }
    setSkills((prev) => [
      ...prev,
      {
        id: `sk-${Date.now()}`,
        name: trimmed,
        category: 'Languages',
        level: 'Beginner',
        proficiency: 40,
        notes: '',
      },
    ]);
    setCustomSkillName('');
  };

  const updateSkillProf = (id: string, value: number) => {
    setSkills((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, proficiency: value, level: levelFromProficiency(value) } : s
      )
    );
  };

  const handleFinish = () => {
    const parsedCgpa = Math.max(0, Math.min(10, Number(cgpa) || 7.5));
    const selectedTrack = CAREER_TRACKS.find((t) => t.id === targetTrackId) ?? CAREER_TRACKS[0];
    completeOnboarding({
      name: name.trim() || 'Student',
      degree: degree.trim() || 'B.Tech',
      branch: branch.trim() || 'CSE',
      year,
      cgpa: parsedCgpa,
      institution: institution.trim(),
      personalDetails: {
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        location: location.trim() || undefined,
        githubUrl: githubUrl.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        modePreference,
        targetDate: targetDate || undefined,
      },
      interests: interests.length > 0 ? interests : [selectedTrack.idealForInterests[0]],
      primaryGoal: primaryGoal.trim() || `Secure an internship in ${selectedTrack.title}`,
      targetTrackId: selectedTrack.id,
      dailyStudyHours,
      skills,
    });
    onComplete();
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Step {step} of 3</div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handlePrefillDemo}>
              <Sparkles className="h-3.5 w-3.5" />
              Prefill Demo
            </Button>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-10 focus:outline-none sm:px-6">
        <div className="mb-8 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                s <= step
                  ? 'bg-indigo-600 dark:bg-indigo-400'
                  : 'bg-zinc-200 dark:bg-zinc-800'
              }`}
            />
          ))}
        </div>

        <Card className="p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <Badge tone="emerald">
                  <Database className="h-3 w-3" />
                  Stored locally in your browser
                </Badge>
                <h1 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Personal &amp; Academic Baseline
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Your personal contact details stay strictly on this device for your profile,
                  resume export, and tracking—they are stripped before any AI call.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onb-name" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Full Name
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="onb-institution" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Institution / College
                  </label>
                  <input
                    id="onb-institution"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g., NIT Warangal / VNR VJIET"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="onb-degree" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Education Stage / Degree
                  </label>
                  <select id="onb-degree" value={degree} onChange={(e) => setDegree(e.target.value)} className={INPUT_CLASS}>
                    <option value="Class 10">Class 10 (Board / Stream Selection)</option>
                    <option value="Intermediate (PCM / MPC)">Intermediate (11th–12th · PCM / MPC)</option>
                    <option value="Intermediate (BiPC / Commerce)">Intermediate (11th–12th · BiPC / Commerce)</option>
                    <option value="Polytechnic Diploma">Polytechnic Diploma (3-Year)</option>
                    <option value="B.Tech">B.Tech</option>
                    <option value="B.E.">B.E.</option>
                    <option value="B.Sc">B.Sc</option>
                    <option value="BCA">BCA</option>
                    <option value="M.Tech">M.Tech</option>
                    <option value="MCA">MCA</option>
                    <option value="PhD">PhD / Doctoral Research</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="onb-branch" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Branch / Specialization
                  </label>
                  <input
                    id="onb-branch"
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g., CSE, ECE, IT, AI & DS"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="onb-year" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Year of Study
                  </label>
                  <select id="onb-year" value={year} onChange={(e) => setYear(e.target.value)} className={INPUT_CLASS}>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11 / Inter 1st Year</option>
                    <option value="Class 12">Class 12 / Inter 2nd Year</option>
                    <option value="First year">First year</option>
                    <option value="Second year">Second year</option>
                    <option value="Third year">Third year</option>
                    <option value="Final year">Final year</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="onb-cgpa" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Current CGPA (0–10)
                  </label>
                  <input
                    id="onb-cgpa"
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
                <div className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Optional Personal Details (Local Only · Used for Resume &amp; Profile)
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="onb-email" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Email
                    </label>
                    <input
                      id="onb-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@college.edu"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="onb-phone" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Phone
                    </label>
                    <input
                      id="onb-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="onb-location" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      City / Location
                    </label>
                    <input
                      id="onb-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Hyderabad, Bengaluru, Pune"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="onb-github" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      GitHub Profile URL
                    </label>
                    <input
                      id="onb-github"
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="onb-linkedin" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      LinkedIn Profile URL
                    </label>
                    <input
                      id="onb-linkedin"
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Direction, Goal &amp; Study Capacity
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Pick a starting career track—you can switch or run the Career Clarity Quiz anytime.
                </p>
              </div>

              <div>
                <div className="mb-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Areas of Interest
                </div>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const selected = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleInterest(item)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Target Engineering Track
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CAREER_TRACKS.map((track) => {
                    const active = targetTrackId === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTargetTrackId(track.id)}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-indigo-600 bg-indigo-50/60 dark:border-indigo-400 dark:bg-indigo-500/10'
                            : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                            {track.title}
                          </span>
                          {active && <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                          {track.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="onb-goal" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Primary Career Goal
                  </label>
                  <input
                    id="onb-goal"
                    type="text"
                    value={primaryGoal}
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                    placeholder="e.g., Land a summer backend internship in 2027"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="onb-study-hours" className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    <span>Daily Study Capacity</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">
                      {dailyStudyHours}h/day ({dailyStudyHours * 5}h/wk)
                    </span>
                  </label>
                  <input
                    id="onb-study-hours"
                    type="range"
                    min="0.5"
                    max="6"
                    step="0.5"
                    value={dailyStudyHours}
                    onChange={(e) => setDailyStudyHours(Number(e.target.value))}
                    className="w-full accent-indigo-600 dark:accent-indigo-400"
                  />
                </div>
                <div>
                  <label htmlFor="onb-work-mode" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Work Mode Preference
                  </label>
                  <select
                    id="onb-work-mode"
                    value={modePreference ?? 'flexible'}
                    onChange={(e) =>
                      setModePreference(e.target.value as PersonalDetails['modePreference'])
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="flexible">Flexible</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">Onsite</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="onb-target-date" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Optional Target Date (for Roadmap Feasibility Check)
                  </label>
                  <input
                    id="onb-target-date"
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Current Skills (Self-Reported)
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Select skills you have already practiced. Unselected skills remain honest
                  &ldquo;unknowns&rdquo; rather than assuming zero.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_SKILLS.map((sk) => {
                  const selected = skills.some(
                    (item) => item.name.toLowerCase() === sk.name.toLowerCase()
                  );
                  return (
                    <button
                      key={sk.name}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleQuickSkill(sk.name, sk.category)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {sk.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Add another skill"
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                  placeholder="Add another skill (e.g., Java, React, C++)"
                  className={INPUT_CLASS}
                />
                <Button type="button" variant="secondary" onClick={addCustomSkill}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              {skills.length > 0 && (
                <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                          {skill.name}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {skill.level} · {skill.proficiency}% self-reported
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          aria-label={`${skill.name} self-reported proficiency percentage`}
                          min="10"
                          max="95"
                          step="5"
                          value={skill.proficiency}
                          onChange={(e) => updateSkillProf(skill.id, Number(e.target.value))}
                          className="w-36 accent-indigo-600 dark:accent-indigo-400"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSkills((prev) => prev.filter((item) => item.id !== skill.id))
                          }
                          aria-label={`Remove ${skill.name}`}
                          className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <Button
              type="button"
              variant="ghost"
              onClick={() => (step === 1 ? onCancel() : setStep((s) => s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              {step === 1 ? 'Cancel' : 'Previous'}
            </Button>

            {step < 3 ? (
              <Button type="button" onClick={() => setStep((s) => s + 1)}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" onClick={handleFinish}>
                Save Career DNA Locally
                <Check className="h-4 w-4" />
              </Button>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
