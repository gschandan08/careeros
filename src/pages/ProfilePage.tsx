import React, { useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckSquare,
  Copy,
  Database,
  Download,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { INTERVIEW_PREP_QUESTIONS } from '../data/demoPersona';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AchievementItem, AppRoute, PersonalDetails } from '../types/career';
import { ProfessionalPractice } from '../components/practice/ProfessionalPractice';
import { safeWebUrl } from '../guidance/practice';
import { STAGES, STREAMS } from '../guidance/types';
import { generateLinkedInCopy, generateResumeMarkdown } from '../utils/careerCalculations';

interface ProfilePageProps {
  onNavigate: (route: AppRoute) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-400';

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const {
    dna,
    targetTrack,
    readiness,
    updateBasicProfile,
    addAchievement,
    deleteAchievement,
    toggleInterviewCheck,
    importCareerDNA,
    resetToBlankProfile,
    loadDemoPersona,
  } = useCareerDNA();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'resume' | 'linkedin' | null>(null);

  const [editing, setEditing] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [name, setName] = useState(dna.name);
  const [degree, setDegree] = useState(dna.academic.degree);
  const [branch, setBranch] = useState(dna.academic.branch);
  const [year, setYear] = useState(dna.academic.year);
  const [cgpa, setCgpa] = useState(String(dna.academic.cgpa));
  const [institution, setInstitution] = useState(dna.academic.institution);
  const [goal, setGoal] = useState(dna.primaryGoal);
  const [studyHours, setStudyHours] = useState(String(dna.dailyStudyHours));

  // Personal details (stored strictly locally in localStorage)
  const [email, setEmail] = useState(dna.personalDetails?.email ?? '');
  const [phone, setPhone] = useState(dna.personalDetails?.phone ?? '');
  const [location, setLocation] = useState(dna.personalDetails?.location ?? '');
  const [headline, setHeadline] = useState(dna.personalDetails?.headline ?? '');
  const [bio, setBio] = useState(dna.personalDetails?.bio ?? '');
  const [githubUrl, setGithubUrl] = useState(dna.personalDetails?.githubUrl ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(dna.personalDetails?.linkedinUrl ?? '');
  const [portfolioUrl, setPortfolioUrl] = useState(dna.personalDetails?.portfolioUrl ?? '');
  const [modePreference, setModePreference] = useState<PersonalDetails['modePreference']>(
    dna.personalDetails?.modePreference ?? 'flexible'
  );
  const [targetDate, setTargetDate] = useState(dna.personalDetails?.targetDate ?? '');

  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] = useState<AchievementItem['category']>('Technical');
  const [achDate, setAchDate] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [showAchForm, setShowAchForm] = useState(false);

  const openEditor = () => {
    setName(dna.name);
    setDegree(dna.academic.degree);
    setBranch(dna.academic.branch);
    setYear(dna.academic.year);
    setCgpa(String(dna.academic.cgpa));
    setInstitution(dna.academic.institution);
    setGoal(dna.primaryGoal);
    setStudyHours(String(dna.dailyStudyHours));
    setEmail(dna.personalDetails?.email ?? '');
    setPhone(dna.personalDetails?.phone ?? '');
    setLocation(dna.personalDetails?.location ?? '');
    setHeadline(dna.personalDetails?.headline ?? '');
    setBio(dna.personalDetails?.bio ?? '');
    setGithubUrl(dna.personalDetails?.githubUrl ?? '');
    setLinkedinUrl(dna.personalDetails?.linkedinUrl ?? '');
    setPortfolioUrl(dna.personalDetails?.portfolioUrl ?? '');
    setModePreference(dna.personalDetails?.modePreference ?? 'flexible');
    setTargetDate(dna.personalDetails?.targetDate ?? '');
    setProfileError('');
    setEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if ([githubUrl, linkedinUrl, portfolioUrl].some((url) => url.trim() && !safeWebUrl(url))) {
      setProfileError('Use http or https profile links without embedded credentials.');
      return;
    }
    const parsedCgpa = Math.max(0, Math.min(10, Number.isFinite(Number(cgpa)) ? Number(cgpa) : dna.academic.cgpa));
    const parsedHours = Math.max(0.5, Math.min(12, Number(studyHours) || dna.dailyStudyHours));
    updateBasicProfile({
      name: name.trim() || dna.name,
      primaryGoal: goal.trim() || dna.primaryGoal,
      dailyStudyHours: parsedHours,
      academic: {
        degree: degree.trim() || dna.academic.degree,
        branch: branch.trim() || dna.academic.branch,
        year,
        cgpa: parsedCgpa,
        institution: institution.trim(),
      },
      personalDetails: {
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        location: location.trim() || undefined,
        headline: headline.trim() || undefined,
        bio: bio.trim() || undefined,
        githubUrl: githubUrl.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        portfolioUrl: portfolioUrl.trim() || undefined,
        modePreference,
        targetDate: targetDate || undefined,
      },
    });
    setEditing(false);
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim()) return;
    addAchievement({
      title: achTitle.trim(),
      category: achCategory,
      dateLabel: achDate.trim(),
      description: achDesc.trim() || 'Recorded in Career DNA.',
    });
    setAchTitle('');
    setAchDesc('');
    setShowAchForm(false);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(dna, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careeros-dna-${(dna.name || 'student').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        const res = importCareerDNA(parsed);
        if (res.ok) {
          setImportFeedback('Career DNA backup imported and saved locally.');
        } else {
          setImportFeedback(res.error ?? 'Could not import JSON file.');
        }
      } catch {
        setImportFeedback('Selected file is not valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resumeMarkdown = generateResumeMarkdown(dna, readiness);
  const linkedinCopy = generateLinkedInCopy(dna);

  const handleCopy = async (text: string, key: 'resume' | 'linkedin') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setImportFeedback('Clipboard access is unavailable. Select the draft text or download the resume instead.');
    }
  };

  const handleDownloadResumeMd = () => {
    const blob = new Blob([resumeMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(dna.name || 'student').toLowerCase().replace(/\s+/g, '-')}-resume.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const trackQuestions = INTERVIEW_PREP_QUESTIONS.filter(
    (q) => q.trackId === dna.targetTrackId || q.trackId === 'general'
  );
  const checkedIds = dna.interviewCheckedIds ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Career Profile & Local Data"
        subtitle="Manage your personal details privately in localStorage, export a Markdown resume, and prep for interviews."
        action={
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportJSON}>
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </Button>
          </div>
        }
      />

      {importFeedback && (
        <div role="status"><Card className="p-3 text-xs text-zinc-700 dark:text-zinc-300">{importFeedback}</Card></div>
      )}

      {/* Identity & Local Personal Details Card */}
      <Card className="p-6">
        {!editing ? (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                    {dna.name || 'Student'}
                  </h2>
                  <Badge tone="blue">{readiness.overallScore}/100 Readiness</Badge>
                  <Badge tone={dna.isDemoPersona ? 'amber' : 'emerald'}>
                    <Database className="h-3 w-3" />
                    {dna.isDemoPersona ? 'Demo Persona' : 'Personal · Local Only'}
                  </Badge>
                </div>

                {dna.guidance && <div className="flex flex-wrap gap-2"><Badge tone="slate">{STAGES[dna.guidance.stage]}</Badge><Badge tone="slate">{STREAMS[dna.guidance.stream]}</Badge><button type="button" onClick={() => onNavigate('discover')} className="text-xs text-indigo-700 underline dark:text-indigo-300">Review education preferences in Discover</button></div>}

                {dna.personalDetails?.headline && (
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {dna.personalDetails.headline}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    {dna.academic.degree} {dna.academic.branch} · {dna.academic.year}
                    {dna.academic.institution ? ` · ${dna.academic.institution}` : ''}
                  </span>
                  <span>
                    CGPA:{' '}
                    <strong className="font-mono text-zinc-950 dark:text-zinc-100">
                      {dna.academic.cgpa > 0 ? dna.academic.cgpa.toFixed(1) : 'Not provided'}
                    </strong>
                  </span>
                  <span>
                    Study:{' '}
                    <strong className="font-mono text-zinc-950 dark:text-zinc-100">
                      {dna.dailyStudyHours}h/day
                    </strong>
                  </span>
                </div>

                {/* Personal Details Strip */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {dna.personalDetails?.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {dna.personalDetails.location}
                    </span>
                  )}
                  {dna.personalDetails?.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {dna.personalDetails.email}
                    </span>
                  )}
                  {dna.personalDetails?.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {dna.personalDetails.phone}
                    </span>
                  )}
                  {safeWebUrl(dna.personalDetails?.githubUrl) && (
                    <a
                      href={safeWebUrl(dna.personalDetails?.githubUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                  {safeWebUrl(dna.personalDetails?.linkedinUrl) && (
                    <a
                      href={safeWebUrl(dna.personalDetails?.linkedinUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      LinkedIn
                    </a>
                  )}
                  {safeWebUrl(dna.personalDetails?.portfolioUrl) && (
                    <a
                      href={safeWebUrl(dna.personalDetails?.portfolioUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Portfolio
                    </a>
                  )}
                </div>

                {dna.personalDetails?.bio && (
                  <p className="pt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {dna.personalDetails.bio}
                  </p>
                )}

                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Target Goal:{' '}
                  <span className="font-medium text-zinc-900 dark:text-zinc-200">
                    {dna.primaryGoal}
                  </span>{' '}
                  · Track:{' '}
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    {targetTrack.title}
                  </span>
                </p>
              </div>

              <Button variant="secondary" size="sm" onClick={openEditor}>
                <Pencil className="h-3.5 w-3.5" />
                Edit Personal Details
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Edit Personal &amp; Academic Details (Saved Locally)
              </h2>
              <Badge tone="emerald">Private to this browser</Badge>
            </div>

            {profileError && <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">{profileError}</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Institution</span>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Degree</span>
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Branch</span>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Academic Year</span>
                <input type="text" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Class, year, semester, or completed stage" className={INPUT_CLASS} />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">CGPA</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Hours / Day</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="12"
                    value={studyHours}
                    onChange={(e) => setStudyHours(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Phone</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">City / Location</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Hyderabad, India"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Work Mode &amp; Target Date
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Preferred work mode"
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
                  <input
                    type="date"
                    aria-label="Personal career target date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">GitHub URL</span>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">LinkedIn URL</span>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Portfolio URL</span>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Headline</span>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Your current education, interests, and career direction"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Short Bio</span>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Short summary used in your generated resume & LinkedIn copy"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Primary Career Goal
                </span>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                <Save className="h-3.5 w-3.5" />
                Save Personal Details
              </Button>
            </div>
          </form>
        )}
      </Card>

      {/* Resume & LinkedIn Identity Builder */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Resume Markdown Draft
              </h2>
            </div>
            <div className="flex gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void handleCopy(resumeMarkdown, 'resume')}
              >
                {copiedKey === 'resume' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'resume' ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="secondary" size="sm" onClick={handleDownloadResumeMd}>
                <Download className="h-3.5 w-3.5" />
                .md
              </Button>
            </div>
          </div>
          <pre
            tabIndex={0}
            aria-label="Resume Markdown draft"
            className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] leading-relaxed text-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
          >
            {resumeMarkdown}
          </pre>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                LinkedIn Headline &amp; About Draft
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  void handleCopy(`${linkedinCopy.headline}\n\n${linkedinCopy.about}`, 'linkedin')
                }
              >
                {copiedKey === 'linkedin' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'linkedin' ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <div className="mt-3 space-y-3">
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Headline
                </div>
                <p className="mt-1 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {linkedinCopy.headline}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  About
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {linkedinCopy.about}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 text-xs dark:border-zinc-800">
            <span className="text-zinc-500 dark:text-zinc-400">
              {dna.skills.length} skills · {dna.projects.length} projects synced
            </span>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Update Projects →
            </button>
          </div>
        </Card>
      </div>

      <ProfessionalPractice />
      {/* Track Interview Prep Checklist */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Interview Readiness Checklist ({targetTrack.title})
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Check off prompts as you prepare crisp spoken explanations and project walkthroughs.
            </p>
          </div>
          <Badge tone="blue" className="font-mono">
            {trackQuestions.filter((q) => checkedIds.includes(q.id)).length}/{trackQuestions.length}{' '}
            practiced
          </Badge>
        </div>

        <div className="mt-4 space-y-2.5">
          {trackQuestions.map((q) => {
            const done = checkedIds.includes(q.id);
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={done}
                onClick={() => toggleInterviewCheck(q.id)}
                className="flex w-full items-start gap-3 rounded-lg border border-zinc-200 p-3 text-left transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                {done ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="slate">{q.category}</Badge>
                    <span
                      className={`text-xs font-medium ${
                        done
                          ? 'text-zinc-400 line-through dark:text-zinc-500'
                          : 'text-zinc-950 dark:text-zinc-100'
                      }`}
                    >
                      {q.question}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">Tip: {q.tip}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Achievements */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Achievements ({dna.achievements.length})
            </h2>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setShowAchForm((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            Add Achievement
          </Button>
        </div>

        {showAchForm && (
          <form
            onSubmit={handleAddAchievement}
            className="mt-4 grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50 sm:grid-cols-3"
          >
            <input
              type="text"
              aria-label="Achievement title"
              required
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              placeholder="Achievement title (e.g., Top 10 in Campus Hackathon)"
              className={`${INPUT_CLASS} sm:col-span-2`}
            />
            <select
              aria-label="Achievement category"
              value={achCategory}
              onChange={(e) => setAchCategory(e.target.value as AchievementItem['category'])}
              className={INPUT_CLASS}
            >
              <option value="Technical">Technical</option>
              <option value="Academic">Academic</option>
              <option value="Competition">Competition</option>
              <option value="Community">Community</option>
            </select>
            <input
              type="text"
              aria-label="Achievement date or semester"
              value={achDate}
              onChange={(e) => setAchDate(e.target.value)}
              placeholder="Date / Semester"
              className={INPUT_CLASS}
            />
            <input
              type="text"
              aria-label="Achievement outcome summary"
              value={achDesc}
              onChange={(e) => setAchDesc(e.target.value)}
              placeholder="Short outcome summary"
              className={`${INPUT_CLASS} sm:col-span-2`}
            />
            <div className="flex justify-end gap-2 sm:col-span-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAchForm(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save
              </Button>
            </div>
          </form>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {dna.achievements.map((ach) => (
            <div
              key={ach.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="slate">{ach.category}</Badge>
                  <span className="text-[11px] text-zinc-500">{ach.dateLabel}</span>
                </div>
                <div className="mt-2 font-semibold text-zinc-950 dark:text-zinc-100">
                  {ach.title}
                </div>
                <p className="mt-1 text-zinc-600 dark:text-zinc-400">{ach.description}</p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${ach.title}`}
                onClick={() => deleteAchievement(ach.id)}
                className="rounded-md p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Local Data Reset Controls */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Local Storage Management
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              All personal data lives under <code className="font-mono">careeros_career_dna_v1</code>{' '}
              in this browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                loadDemoPersona();
                setEditing(false);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Load Demo Persona
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                resetToBlankProfile();
                setEditing(false);
                onNavigate('onboarding');
              }}
            >
              Start Fresh Blank Profile
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
