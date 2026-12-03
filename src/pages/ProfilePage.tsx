import React, { useState } from 'react';
import { Award, Download, GraduationCap, Pencil, Plus, RotateCcw, Save } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AchievementItem, AppRoute } from '../types/career';
import { getTargetTrack } from '../utils/careerCalculations';

interface ProfilePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { dna, readiness, updateBasicProfile, addAchievement, loadDemoPersona } = useCareerDNA();
  const track = getTargetTrack(dna);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(dna.name);
  const [year, setYear] = useState(dna.academic.year);
  const [cgpa, setCgpa] = useState(String(dna.academic.cgpa));
  const [goal, setGoal] = useState(dna.primaryGoal);
  const [studyHours, setStudyHours] = useState(String(dna.dailyStudyHours));

  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] = useState<AchievementItem['category']>('Technical');
  const [achDate, setAchDate] = useState('Semester 3');
  const [achDesc, setAchDesc] = useState('');
  const [showAchForm, setShowAchForm] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCgpa = Math.max(0, Math.min(10, Number(cgpa) || dna.academic.cgpa));
    const parsedHours = Math.max(0.5, Math.min(8, Number(studyHours) || dna.dailyStudyHours));
    updateBasicProfile({
      name: name.trim() || dna.name,
      primaryGoal: goal.trim() || dna.primaryGoal,
      dailyStudyHours: parsedHours,
      academic: {
        year,
        cgpa: parsedCgpa,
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
      dateLabel: achDate.trim() || 'Current Semester',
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Career Profile</h1>
          <p className="mt-1 text-sm text-slate-400">
            Unified professional snapshot backed by your shared Career DNA state.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportJSON}>
            <Download className="h-3.5 w-3.5" />
            Export DNA JSON
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              loadDemoPersona();
              setEditing(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </Button>
        </div>
      </div>

      {/* Identity Header Card */}
      <Card className="p-6">
        {!editing ? (
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold text-white">{dna.name || 'Student'}</h2>
                <Badge tone="blue">{readiness.overallScore}/100 Readiness</Badge>
                {dna.isDemoPersona && <Badge tone="violet">Demo Persona</Badge>}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-blue-400" />
                  {dna.academic.degree} {dna.academic.branch} · {dna.academic.year}
                </span>
                <span>
                  CGPA: <strong className="font-mono text-white">{dna.academic.cgpa.toFixed(1)}</strong>
                </span>
                <span>
                  Study Budget:{' '}
                  <strong className="font-mono text-white">{dna.dailyStudyHours} hrs/day</strong>
                </span>
              </div>

              <p className="text-xs text-slate-400">
                Target Goal: <span className="text-slate-200">{dna.primaryGoal}</span> · Track:{' '}
                <span className="text-blue-300">{track.title}</span>
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {dna.interests.map((interest) => (
                  <Badge key={interest} tone="slate">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setName(dna.name);
                setYear(dna.academic.year);
                setCgpa(String(dna.academic.cgpa));
                setGoal(dna.primaryGoal);
                setStudyHours(String(dna.dailyStudyHours));
                setEditing(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="text-slate-300">Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-slate-300">Academic Year</span>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="First year">First year</option>
                  <option value="Second year">Second year</option>
                  <option value="Third year">Third year</option>
                  <option value="Final year">Final year</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-slate-300">CGPA</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-slate-300">Daily Study Hours</span>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="8"
                  value={studyHours}
                  onChange={(e) => setStudyHours(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-xs sm:col-span-2">
                <span className="text-slate-300">Primary Career Goal</span>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                <Save className="h-3.5 w-3.5" />
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Card>

      {/* Skills + Projects Snapshot */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Verified Skills ({dna.skills.length})</h2>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Manage in Learn
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {dna.skills.map((sk) => (
              <Badge key={sk.id} tone={sk.proficiency >= 60 ? 'blue' : 'slate'}>
                {sk.name} · <span className="font-mono">{sk.proficiency}%</span>
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Projects Showcase ({dna.projects.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Manage Projects
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {dna.projects.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-slate-800 bg-[#080D1A] px-3 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-white">{p.title}</span>
                  <Badge tone={p.status === 'Completed' ? 'emerald' : 'blue'}>{p.complexity}</Badge>
                </div>
                <p className="mt-1 text-slate-400">{p.skillsDemonstrated.join(' · ')}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Achievements */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-white">Achievements &amp; Milestones</h2>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setShowAchForm((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            Add Achievement
          </Button>
        </div>

        {showAchForm && (
          <form
            onSubmit={handleAddAchievement}
            className="mt-4 grid gap-3 rounded-xl border border-slate-800 bg-[#080D1A] p-4 sm:grid-cols-3"
          >
            <input
              type="text"
              required
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              placeholder="Achievement title (e.g., Top 10 in Campus Hackathon)"
              className="rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none sm:col-span-2"
            />
            <select
              value={achCategory}
              onChange={(e) => setAchCategory(e.target.value as AchievementItem['category'])}
              className="rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="Technical">Technical</option>
              <option value="Academic">Academic</option>
              <option value="Competition">Competition</option>
              <option value="Community">Community</option>
            </select>
            <input
              type="text"
              value={achDate}
              onChange={(e) => setAchDate(e.target.value)}
              placeholder="Date / Semester"
              className="rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
            <input
              type="text"
              value={achDesc}
              onChange={(e) => setAchDesc(e.target.value)}
              placeholder="Short outcome summary"
              className="rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none sm:col-span-2"
            />
            <div className="flex justify-end gap-2 sm:col-span-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAchForm(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save Achievement
              </Button>
            </div>
          </form>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {dna.achievements.map((ach) => (
            <div
              key={ach.id}
              className="rounded-xl border border-slate-800 bg-[#080D1A] p-3.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge tone="violet">{ach.category}</Badge>
                <span className="text-[11px] text-slate-500">{ach.dateLabel}</span>
              </div>
              <div className="mt-2 font-semibold text-white">{ach.title}</div>
              <p className="mt-1 text-slate-400">{ach.description}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
