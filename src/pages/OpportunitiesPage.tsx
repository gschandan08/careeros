import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Info,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiDataNotice } from '../components/ui/AiDataNotice';
import { OpportunityDiscovery } from '../components/practice/OpportunityDiscovery';
import { OPPORTUNITY_CATEGORIES, deadlineReminder, safeWebUrl } from '../guidance/practice';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { matchOpportunitiesWithAI } from '../services/ai/engines';
import type { EngineRun, OpportunityMatcherResult } from '../services/ai/types';
import type { ApplicationStatus, OpportunityCategory } from '../types/career';

const CATEGORIES: ('All' | OpportunityCategory)[] = ['All', ...OPPORTUNITY_CATEGORIES];

const APP_STATUSES: ApplicationStatus[] = [
  'Saved',
  'Preparing',
  'Applied',
  'Interviewing',
  'Offer',
  'Archived',
];

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-400';

export function OpportunitiesPage() {
  const {
    dna,
    opportunityMatches,
    toggleSavedOpportunity,
    updateApplicationStatus,
    addCustomOpportunity,
    deleteCustomOpportunity,
  } = useCareerDNA();

  const [selectedCategory, setSelectedCategory] = useState<'All' | OpportunityCategory>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const [aiRun, setAiRun] = useState<EngineRun<OpportunityMatcherResult> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiVersion, setAiVersion] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState<OpportunityCategory>('Internship');
  const [mode, setMode] = useState('');
  const [deadline, setDeadline] = useState('');
  const [userUrl, setUserUrl] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [formError, setFormError] = useState('');
  const [summary, setSummary] = useState('');

  const handleRunMatcher = async () => {
    setAiLoading(true);
    const requestedVersion = dna.updatedAt;
    try {
      const result = await matchOpportunitiesWithAI(dna, { includeNonEligible: true });
      setAiRun(result);
      setAiVersion(requestedVersion);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (userUrl.trim() && !safeWebUrl(userUrl)) {
      setFormError('Use an http or https posting URL without embedded credentials.');
      return;
    }
    if (deadline && !deadlineReminder(deadline)) {
      setFormError('Enter a valid calendar date for the personal deadline.');
      return;
    }
    setFormError('');
    addCustomOpportunity({
      title: title.trim(),
      organization: organization.trim() || 'Personal Listing',
      category,
      targetYears: [],
      minCgpa: minCgpa ? Math.max(0, Math.min(10, Number(minCgpa))) : undefined,
      relevantSkills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      relevantTracks: [],
      mode: mode.trim() || 'Unspecified',
      cycleNote: deadline ? `Personal deadline: ${deadline}` : 'Personal tracked opportunity',
      summary: summary.trim() || 'Added manually to your local CareerOS tracker.',
      userUrl: userUrl.trim() || undefined,
      userDeadline: deadline || undefined,
    });
    setTitle('');
    setOrganization('');
    setDeadline('');
    setUserUrl('');
    setMinCgpa('');
    setSummary('');
    setShowAddForm(false);
  };

  const currentAiRun = aiVersion === dna.updatedAt ? aiRun : null;
  const aiById = new Map((currentAiRun?.data.results ?? []).map((item) => [item.opportunity_id, item]));

  const filtered = opportunityMatches.filter((item) => {
    const catOk = selectedCategory === 'All' || item.opportunity.category === selectedCategory;
    const savedOk =
      !savedOnly ||
      dna.savedOpportunityIds.includes(item.opportunity.id) ||
      Boolean(dna.applicationTracker?.[item.opportunity.id]);
    const demoOk = !item.opportunity.isDemoSample || dna.isDemoPersona || dna.savedOpportunityIds.includes(item.opportunity.id) || Boolean(dna.applicationTracker?.[item.opportunity.id]);
    return catOk && savedOk && demoOk;
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Opportunities & Tracker"
        subtitle="Evaluate fit against your Career DNA, add real opportunities you discover, and track application status locally."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Personal Listing
            </Button>
            <Button size="sm" onClick={() => void handleRunMatcher()} disabled={aiLoading}>
              {aiLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {aiLoading ? 'Matching…' : 'Run AI Opportunity Matcher'}
            </Button>
          </div>
        }
      />
      <AiDataNotice />

      {/* Explicit Transparency Notice */}
      <Card className="p-4">
        <div className="flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <strong className="font-medium text-zinc-900 dark:text-zinc-100">
              Honest Data Boundary:
            </strong>{' '}
            The official directory links to discovery portals, not live openings. Legacy listings labeled <em>Demo Sample</em> remain illustrative only, with no active hiring claims. Personal listings and requirements are user-supplied and unverified. Fit estimates are preparation signals, not employer eligibility or job offers. Use <strong>Add Personal Listing</strong> to track a real posting you find.
          </div>
        </div>
      </Card>

      {/* AI Matcher Summary Banner */}
      {currentAiRun && (
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-950 dark:text-zinc-100">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              AI Opportunity Matcher (match-v1) Applied
            </div>
            <Badge tone={currentAiRun.source === 'ai' ? 'emerald' : 'slate'}>
              {currentAiRun.source === 'ai' ? 'AI Generated' : 'Deterministic Fallback'}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{currentAiRun.data.data_caveat}</p>
        </Card>
      )}

      {/* Add Personal Opportunity Form */}
      {showAddForm && (
        <Card className="p-5">
          <form onSubmit={handleAddOpportunity} className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Track a Personal Opportunity Locally
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Copy requirements from the actual posting. Leave CGPA and skills blank if unspecified; your own education and target career do not establish the host’s eligibility rules.</p>
            {formError && <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">{formError}</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="opp-title" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Role / Event Title *
                </label>
                <input
                  id="opp-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Role or event title from the actual posting"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="opp-org" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Organization
                </label>
                <input
                  id="opp-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g., Company or Hackathon Host"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="opp-category" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Category
                </label>
                <select
                  id="opp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
                  className={INPUT_CLASS}
                >
                  {OPPORTUNITY_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="opp-mode" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Mode
                  </label>
                  <input
                    id="opp-mode"
                    type="text"
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    placeholder="Remote / Hybrid"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="opp-cgpa" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Posting min CGPA
                  </label>
                  <input
                    id="opp-cgpa"
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={minCgpa}
                    onChange={(e) => setMinCgpa(e.target.value)}
                    placeholder="7.0"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="opp-deadline" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Deadline (Optional)
                </label>
                <input
                  id="opp-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="opp-url" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Official Posting URL (Optional)
                </label>
                <input
                  id="opp-url"
                  type="url"
                  value={userUrl}
                  onChange={(e) => setUserUrl(e.target.value)}
                  placeholder="https://careers.example.com/..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="opp-skills" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Posting skills (comma-separated)
                </label>
                <input
                  id="opp-skills"
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="opp-summary" className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Notes / Summary
                </label>
                <input
                  id="opp-summary"
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Key requirements, referral contact, or prep notes"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save to Local Tracker
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={savedOnly}
          onClick={() => setSavedOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            savedOnly
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          Saved / Tracked ({dna.savedOpportunityIds.length})
        </button>
      </div>

      <OpportunityDiscovery category={selectedCategory} savedOnly={savedOnly} />

      {/* Opportunity Cards */}
      {filtered.length === 0 ? (
        <Card className="border-dashed p-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
          No listings match your current filter.
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(({ opportunity, matchScore, reasons, gaps }) => {
            const isSaved = dna.savedOpportunityIds.includes(opportunity.id);
            const trackerEntry = dna.applicationTracker?.[opportunity.id];
            const aiMatch = aiById.get(opportunity.id);
            const displayScore = aiMatch ? aiMatch.match_score : matchScore;
            const displayReasons = aiMatch ? aiMatch.match_reasons : reasons;
            const displayGaps = aiMatch ? aiMatch.gaps : gaps;
            const postingUrl = safeWebUrl(opportunity.userUrl);
            const userDeadline = trackerEntry?.deadline ?? opportunity.userDeadline;
            const reminder = !opportunity.isDemoSample ? deadlineReminder(userDeadline) : undefined;

            return (
              <Card key={opportunity.id} hover className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={
                          opportunity.category === 'Internship'
                            ? 'blue'
                            : opportunity.category === 'Hackathon'
                              ? 'violet'
                              : opportunity.category === 'Scholarship'
                                ? 'emerald'
                                : 'slate'
                        }
                      >
                        {opportunity.category}
                      </Badge>
                      {opportunity.isDemoSample ? (
                        <Badge tone="amber">Demo Sample</Badge>
                      ) : (
                        <Badge tone="emerald">Personal Listing</Badge>
                      )}
                      {aiMatch && (
                        <Badge
                          tone={
                            aiMatch.eligibility_status === 'eligible'
                              ? 'emerald'
                              : aiMatch.eligibility_status === 'not_eligible'
                                ? 'rose'
                                : 'slate'
                          }
                        >
                          {aiMatch.eligibility_status.replace('_', ' ')}
                        </Badge>
                      )}
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {opportunity.mode}
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {opportunity.title}
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {opportunity.organization} · {opportunity.cycleNote}
                    </p>
                    <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {opportunity.summary}
                    </p>
                    {postingUrl && (
                      <a
                        href={postingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open Posting Link
                      </a>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-right dark:border-zinc-800 dark:bg-zinc-900">
                      <div className="font-mono text-lg font-semibold text-indigo-600 dark:text-indigo-400">
                        {displayScore}%
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                        Fit Est.
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Application status for ${opportunity.title}`}
                        value={trackerEntry?.status ?? ''}
                        onChange={(e) => {
                          const nextStatus = e.target.value as ApplicationStatus;
                          if (nextStatus) {
                            updateApplicationStatus(opportunity.id, {
                              status: nextStatus,
                              deadline: trackerEntry?.deadline ?? opportunity.userDeadline,
                            });
                          }
                        }}
                        className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                      >
                        <option value="">Track status…</option>
                        {APP_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => toggleSavedOpportunity(opportunity.id)}
                        aria-label={isSaved ? 'Unsave listing' : 'Save listing'}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          isSaved
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {!opportunity.isDemoSample && (
                        <button
                          type="button"
                          onClick={() => deleteCustomOpportunity(opportunity.id)}
                          aria-label={`Delete ${opportunity.title}`}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {!opportunity.isDemoSample && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1 text-xs"><span>Personal deadline for {opportunity.title}</span>
                      <input type="date" value={userDeadline ?? ''} onChange={(event) => updateApplicationStatus(opportunity.id, { status: trackerEntry?.status ?? 'Saved', deadline: event.target.value })} className={INPUT_CLASS} />
                      {reminder && <span className="block text-amber-800 dark:text-amber-300">{reminder.label}</span>}
                    </label>
                    <label className="block space-y-1 text-xs"><span>Application notes for {opportunity.title}</span>
                      <textarea rows={2} maxLength={2000} value={trackerEntry?.notes ?? ''} onChange={(event) => updateApplicationStatus(opportunity.id, { status: trackerEntry?.status ?? 'Saved', notes: event.target.value })} placeholder="Requirements to verify, preparation tasks, or follow-up notes" className={INPUT_CLASS} />
                    </label>
                  </div>
                )}

                {/* Match Breakdown */}
                <div className="mt-4 grid gap-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800 sm:grid-cols-2">
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/40">
                    <div className="font-medium text-emerald-700 dark:text-emerald-400">
                      Alignment Signals
                    </div>
                    <ul className="mt-1.5 space-y-1 text-zinc-600 dark:text-zinc-400">
                      {displayReasons.map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/40">
                    <div className="font-medium text-amber-700 dark:text-amber-400">
                      Gaps &amp; Next Step
                    </div>
                    {displayGaps.length > 0 ? (
                      <ul className="mt-1.5 space-y-1 text-zinc-600 dark:text-zinc-400">
                        {displayGaps.map((g) => (
                          <li key={g}>• {g}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1.5 text-zinc-500 dark:text-zinc-400">
                        No major baseline gaps detected.
                      </p>
                    )}
                    {aiMatch && (
                      <p className="mt-2 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                        Next: {aiMatch.recommended_next_step}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
