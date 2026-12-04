import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Database, Plus, Sparkles, X } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { ARJUN_DEMO_PERSONA, CAREER_TRACKS } from '../data/demoPersona';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { PersonalDetails, SkillCategory, SkillItem } from '../types/career';
import { GuidanceForm } from '../components/guidance/GuidanceForm';
import { CATALOG, findCareer } from '../guidance/catalog';
import { getGuidance, rankCareers } from '../guidance/engine';
import { STAGES, type GuidanceProfile } from '../guidance/types';
import { levelFromProficiency } from '../utils/careerCalculations';

interface OnboardingPageProps {
  onComplete: () => void;
  onCancel: () => void;
}

const QUICK_SKILLS: { name: string; category: SkillCategory }[] = [
  { name: 'Communication', category: 'Professional Practice' },
  { name: 'Research Methods', category: 'Professional Practice' },
  { name: 'Drawing & Visual Thinking', category: 'Professional Practice' },
  { name: 'Financial Literacy', category: 'Professional Practice' },
  { name: 'Problem Solving', category: 'Professional Practice' },
  { name: 'Teamwork', category: 'Professional Practice' },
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

  const fresh = dna.isDemoPersona || (!dna.onboardingCompleted && !dna.name.trim() && dna.skills.length === 0 && dna.interests.length === 0);
  const [step, setStep] = useState(1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, [step]);
  const [guidance, setGuidance] = useState<GuidanceProfile>(() => fresh
    ? { stage: 'class10', stream: 'undecided', subjects: [], strengths: [], interests: [], budget: 'unspecified' }
    : getGuidance(dna));

  const [name, setName] = useState(fresh ? '' : dna.name);
  const [degree, setDegree] = useState(fresh ? '' : dna.academic.degree);
  const [branch, setBranch] = useState(fresh ? '' : dna.academic.branch);
  const [year, setYear] = useState(fresh ? '' : dna.academic.year);
  const [cgpa, setCgpa] = useState(fresh ? '' : String(dna.academic.cgpa));
  const [institution, setInstitution] = useState(
    fresh ? '' : dna.academic.institution
  );
  const [email, setEmail] = useState(fresh ? '' : (dna.personalDetails?.email ?? ''));
  const [phone, setPhone] = useState(fresh ? '' : (dna.personalDetails?.phone ?? ''));
  const [location, setLocation] = useState(
    fresh ? '' : (dna.personalDetails?.location ?? '')
  );
  const [githubUrl, setGithubUrl] = useState(
    fresh ? '' : (dna.personalDetails?.githubUrl ?? '')
  );
  const [linkedinUrl, setLinkedinUrl] = useState(
    fresh ? '' : (dna.personalDetails?.linkedinUrl ?? '')
  );

  const [targetTrackId, setTargetTrackId] = useState(fresh ? 'exploring' : dna.targetTrackId);
  const [primaryGoal, setPrimaryGoal] = useState(fresh ? '' : dna.primaryGoal);
  const [dailyStudyHours, setDailyStudyHours] = useState(fresh ? 1 : dna.dailyStudyHours || 1);
  const [targetDate, setTargetDate] = useState(fresh ? '' : dna.personalDetails?.targetDate ?? '');
  const [modePreference, setModePreference] = useState<PersonalDetails['modePreference']>(
    fresh ? 'flexible' : dna.personalDetails?.modePreference ?? 'flexible'
  );

  const [skills, setSkills] = useState<SkillItem[]>(fresh ? [] : dna.skills);
  const [customSkillName, setCustomSkillName] = useState('');
  const selectedCareerForSkills = findCareer(targetTrackId);
  const quickSkills = selectedCareerForSkills
    ? selectedCareerForSkills.skills.map((skillName) => QUICK_SKILLS.find((skill) => skill.name.toLowerCase() === skillName.toLowerCase()) ?? { name: skillName, category: 'Professional Practice' as SkillCategory })
    : QUICK_SKILLS.slice(0, 6);

  const handlePrefillDemo = () => {
    setName(ARJUN_DEMO_PERSONA.name);
    setDegree(ARJUN_DEMO_PERSONA.academic.degree);
    setBranch(ARJUN_DEMO_PERSONA.academic.branch);
    setYear(ARJUN_DEMO_PERSONA.academic.year);
    setCgpa(String(ARJUN_DEMO_PERSONA.academic.cgpa));
    setInstitution(ARJUN_DEMO_PERSONA.academic.institution);
    setEmail(ARJUN_DEMO_PERSONA.personalDetails?.email ?? '');
    setPhone(ARJUN_DEMO_PERSONA.personalDetails?.phone ?? '');
    setGithubUrl(ARJUN_DEMO_PERSONA.personalDetails?.githubUrl ?? '');
    setLinkedinUrl(ARJUN_DEMO_PERSONA.personalDetails?.linkedinUrl ?? '');
    setTargetDate(ARJUN_DEMO_PERSONA.personalDetails?.targetDate ?? '');
    setModePreference(ARJUN_DEMO_PERSONA.personalDetails?.modePreference ?? 'flexible');
    setLocation(ARJUN_DEMO_PERSONA.personalDetails?.location ?? 'Hyderabad, India');
    setGuidance(getGuidance(ARJUN_DEMO_PERSONA));
    setTargetTrackId(ARJUN_DEMO_PERSONA.targetTrackId);
    setPrimaryGoal(ARJUN_DEMO_PERSONA.primaryGoal);
    setDailyStudyHours(ARJUN_DEMO_PERSONA.dailyStudyHours);
    setSkills(ARJUN_DEMO_PERSONA.skills);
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
        category: 'Professional Practice',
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
    const parsedCgpa = Math.max(0, Math.min(10, Number(cgpa) || 0));
    const selectedCareer = findCareer(targetTrackId);
    const selectedTrack = CAREER_TRACKS.find((track) => track.id === targetTrackId);
    completeOnboarding({
      name: name.trim() || 'Student',
      degree: degree.trim() || STAGES[guidance.stage],
      branch: branch.trim(),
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
      interests: guidance.interests,
      guidance,
      primaryGoal: primaryGoal.trim() || (targetTrackId === 'exploring' ? 'Explore suitable education and career options' : `Explore a pathway towards ${selectedCareer?.title ?? selectedTrack?.title ?? 'my selected career'}`),
      targetTrackId,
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
                <h1 ref={headingRef} tabIndex={-1} className="mt-3 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Personal &amp; Academic Baseline
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Start with your own background, or explicitly choose Prefill Demo. Your contact details stay on this device for your profile,
                  resume export, and tracking—they are stripped before any AI call.
                </p>
              </div>

              <GuidanceForm value={guidance} onChange={setGuidance} section="education" prefix="onboarding" />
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
                    placeholder="School, college or training provider (optional)"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="onb-degree" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Current qualification / degree (optional)
                  </label>
                  <select id="onb-degree" value={degree} onChange={(e) => setDegree(e.target.value)} className={INPUT_CLASS}>
                    <option value="">Not specified</option>
                    <option value="ITI">ITI / vocational certificate</option>
                    <option value="BA">BA / arts degree</option>
                    <option value="B.Com">B.Com / commerce degree</option>
                    <option value="Other">Other qualification</option>
                    {!fresh && !["ITI", "BA", "B.Com", "Other", "Class 10", "Intermediate (PCM / MPC)", "Intermediate (BiPC / Commerce)", "Polytechnic Diploma", "B.Tech", "B.E.", "B.Sc", "BCA", "M.Tech", "MCA", "PhD"].includes(dna.academic.degree) && <option value={dna.academic.degree}>{dna.academic.degree}</option>}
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
                    placeholder="e.g., commerce, biology, fine arts, electrical trade"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="onb-year" className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Year of Study
                  </label>
                  <select id="onb-year" value={year} onChange={(e) => setYear(e.target.value)} className={INPUT_CLASS}>
                    <option value="">Not specified</option>
                    {!fresh && !["Class 10", "Class 11", "Class 12", "First year", "Second year", "Third year", "Final year"].includes(dna.academic.year) && <option value={dna.academic.year}>{dna.academic.year}</option>}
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
                    Current CGPA (0–10, optional; leave blank if not applicable)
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
                <h1 ref={headingRef} tabIndex={-1} className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Direction, Goal &amp; Study Capacity
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Reflect on your interests, strengths and actual subject background. Keep exploring or choose a starting direction; you can change it anytime.
                </p>
              </div>

              <GuidanceForm value={guidance} onChange={setGuidance} section="assessment" prefix="onboarding" />
              <div className="space-y-3">
                <label htmlFor="onb-target-career" className="block text-xs font-medium">Target career — your choice, not an automatic assignment</label>
                <select id="onb-target-career" value={targetTrackId} onChange={(event) => setTargetTrackId(event.target.value)} className={INPUT_CLASS}>
                  <option value="exploring">Still exploring / undecided</option>
                  {CATALOG.map((career) => <option key={career.id} value={career.id}>{career.domain} — {career.title}</option>)}
                  {CAREER_TRACKS.filter((track) => !findCareer(track.id)).map((track) => <option key={track.id} value={track.id}>{track.title} (legacy technical track)</option>)}
                </select>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">Explore all domains regardless of your stream. Recommendations are self-report alignment hypotheses, not aptitude scores or admission guarantees.</p>
                {(guidance.interests.length + guidance.strengths.length + guidance.subjects.length > 0) && <div className="space-y-2">
                  <h2 className="text-sm font-medium">Starting options based on your answers</h2>
                  {rankCareers(guidance).slice(0, 3).map(({ career, reasons }) => <div key={career.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"><h3 className="text-sm font-semibold">{career.title}</h3><ul className="mt-1 list-disc pl-4 text-xs text-zinc-600 dark:text-zinc-400">{reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul><Button type="button" size="sm" variant="secondary" className="mt-2" onClick={() => setTargetTrackId(career.id)} disabled={targetTrackId === career.id}>{targetTrackId === career.id ? 'Selected' : `Choose ${career.title}`}</Button></div>)}
                </div>}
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
                    placeholder="e.g., Compare design courses or prepare for a healthcare pathway"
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
                <h1 ref={headingRef} tabIndex={-1} className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Current Skills (Self-Reported)
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  No skills are assumed. Select only skills you have already practiced. Unselected skills remain honest
                  &ldquo;unknowns&rdquo; rather than assuming zero.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {quickSkills.map((sk) => {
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
                  placeholder="Add another skill (e.g., writing, first aid, bookkeeping)"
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
