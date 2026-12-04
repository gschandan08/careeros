import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, GitCompare, LayoutGrid, Loader2, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { AiDataNotice } from '../components/ui/AiDataNotice';
import { GuidanceForm, GUIDANCE_INPUT_CLASS } from '../components/guidance/GuidanceForm';
import { DiscoveryCareerCard, DiscoveryRoutes } from '../components/guidance/DiscoveryCareerCard';
import { StreamLab } from '../components/guidance/StreamLab';
import { DiscoveryLegacy } from '../components/guidance/DiscoveryLegacy';
import { CATALOG, findCareer } from '../guidance/catalog';
import { getGuidance, rankCareers } from '../guidance/engine';
import {
  applyQuickRatings,
  inferQuickRatings,
  QUICK_QUESTIONS,
  QUICK_SUBJECTS,
  RATING_LABELS,
} from '../guidance/quickFinder';
import { STAGES, STREAMS, type GuidanceProfile } from '../guidance/types';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { discoverCareers } from '../services/ai/engines';
import type { CareerDiscoveryResult, EngineRun } from '../services/ai/types';
import type { AppRoute } from '../types/career';

interface DiscoverPageProps {
  onNavigate: (route: AppRoute) => void;
}

type DiscoverTab = 'quick' | 'compare' | 'browse';

const DOMAINS = [...new Set(CATALOG.map((career) => career.domain))].sort();

const BUDGET_OPTIONS: { value: GuidanceProfile['budget']; label: string }[] = [
  { value: 'unspecified', label: 'Not sure' },
  { value: 'cost-sensitive', label: 'Low-cost / Govt' },
  { value: 'flexible', label: 'Flexible' },
];

const YEAR_OPTIONS: { value: number | undefined; label: string }[] = [
  { value: undefined, label: 'Any' },
  { value: 2, label: 'Up to 2 yrs' },
  { value: 4, label: 'Up to 4 yrs' },
  { value: 6, label: 'Up to 6 yrs' },
];

export function DiscoverPage({ onNavigate }: DiscoverPageProps) {
  const { dna, updateGuidance, selectTargetTrack } = useCareerDNA();
  const profile = useMemo(() => getGuidance(dna), [dna]);
  const hasEvidence =
    profile.interests.length + profile.strengths.length + profile.subjects.length > 0;

  const [tab, setTab] = useState<DiscoverTab>('quick');
  const [draft, setDraft] = useState<GuidanceProfile>(() => getGuidance(dna));
  const [ratings, setRatings] = useState<Record<string, number>>(() =>
    inferQuickRatings(getGuidance(dna))
  );
  const [showResults, setShowResults] = useState<boolean>(hasEvidence);
  const [editingForm, setEditingForm] = useState<boolean>(!hasEvidence);
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('all');
  const [comparison, setComparison] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [aiRun, setAiRun] = useState<EngineRun<CareerDiscoveryResult> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const resultsRef = useRef<HTMLElement | null>(null);

  const ranked = useMemo(() => rankCareers(profile), [profile]);
  const top3 = ranked.slice(0, 3);
  const filtered = ranked.filter(
    ({ career }) =>
      (domain === 'all' || career.domain === domain) &&
      `${career.title} ${career.domain} ${career.description}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  const chosen = comparison.map(findCareer).filter((career) => career !== undefined);
  const currentCareer = findCareer(dna.targetTrackId);

  const select = (id: string) => {
    selectTargetTrack(id, true);
    setNotice(
      `Selected ${findCareer(id)?.title ?? 'exploration'} as your direction. Your roadmap and learning plan are updated.`
    );
  };

  const selectAndOpenRoadmap = (id: string) => {
    selectTargetTrack(id, true);
    onNavigate('roadmap');
  };

  const compare = (id: string) => {
    if (comparison.includes(id)) {
      setComparison(comparison.filter((item) => item !== id));
      return;
    }
    if (comparison.length >= 3) {
      setNotice('Compare up to three careers at once. Remove one to add another.');
      return;
    }
    setComparison([...comparison, id]);
    setNotice(`Added ${findCareer(id)?.title ?? 'career'} to Compare.`);
  };

  const compareTop3 = () => {
    setComparison(top3.map((item) => item.career.id));
    setTab('compare');
  };

  const toggleQuickSubject = (subject: string) => {
    const exists = draft.subjects.some((s) => s.toLowerCase() === subject.toLowerCase());
    setDraft({
      ...draft,
      subjects: exists
        ? draft.subjects.filter((s) => s.toLowerCase() !== subject.toLowerCase())
        : [...draft.subjects, subject],
    });
  };

  const handleSubmitQuickFinder = () => {
    const merged = applyQuickRatings(draft, ratings);
    setDraft(merged);
    updateGuidance(merged);
    setAiRun(null);
    setShowResults(true);
    setEditingForm(false);
    setNotice('Updated your top 3 matches based on your quick check-in.');
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const runAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      setAiRun(await discoverCareers(dna));
    } catch {
      setAiError(
        'AI help is unavailable. The explained catalogue recommendations and route checks still work.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const ratedCount = Object.keys(ratings).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Career Discovery"
        subtitle="Answer 8 quick questions to see your top 3 Indian career paths in under 5 minutes."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {currentCareer && (
              <Badge tone="emerald">Goal: {currentCareer.title}</Badge>
            )}
            <Button size="sm" onClick={() => onNavigate('roadmap')}>
              Open Roadmap <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        }
      />

      {/* Clean 3-tab navigation */}
      <div
        role="tablist"
        aria-label="Discovery views"
        className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'quick'}
          onClick={() => setTab('quick')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            tab === 'quick'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          <Compass className="h-4 w-4" />
          01 Quick Finder
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'compare'}
          onClick={() => setTab('compare')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            tab === 'compare'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          <GitCompare className="h-4 w-4" />
          02 Compare &amp; What-If{chosen.length > 0 ? ` (${chosen.length})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'browse'}
          onClick={() => setTab('browse')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            tab === 'browse'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          03 Browse All {CATALOG.length}
        </button>
      </div>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-sm text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200"
        >
          {notice}
        </p>
      )}

      {/* TAB 1: QUICK 5-MINUTE FINDER */}
      {tab === 'quick' && (
        <div className="space-y-6">
          {/* Show Top 3 right away when results are ready */}
          {showResults && (
            <section ref={resultsRef} aria-labelledby="top-matches-title" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    id="top-matches-title"
                    className="text-lg font-semibold text-zinc-950 dark:text-zinc-50"
                  >
                    Your Top 3 Matches
                  </h2>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Starting hypotheses based on your answers — pick one to build your roadmap, or
                    compare side by side.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditingForm((prev) => !prev)}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {editingForm ? 'Hide check-in form' : 'Edit my answers'}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={compareTop3}>
                    Compare Top 3
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {top3.map(({ career, score, reasons }, idx) => (
                  <DiscoveryCareerCard
                    key={career.id}
                    career={career}
                    score={score}
                    reasons={reasons}
                    profile={profile}
                    rank={idx + 1}
                    selected={dna.targetTrackId === career.id}
                    compared={comparison.includes(career.id)}
                    onSelect={() => select(career.id)}
                    onSelectAndOpenRoadmap={() => selectAndOpenRoadmap(career.id)}
                    onCompare={() => compare(career.id)}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                <span>
                  Want to see other options? No stream filter hides any of our {CATALOG.length}{' '}
                  careers.
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setTab('browse')}>
                    Browse all {CATALOG.length} careers <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  {dna.targetTrackId !== 'exploring' && (
                    <Button size="sm" variant="ghost" onClick={() => select('exploring')}>
                      Keep exploring without a fixed goal
                    </Button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Clean 2-Minute Check-in Form */}
          {editingForm && (
            <Card className="space-y-6 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Badge tone="blue">Takes ~2 minutes</Badge>
                  <h2 className="mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                    Quick Career Check-in
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Pick your stage, rate 8 everyday activities from 1 (not me) to 5 (love it), and
                    add basic constraints.
                  </p>
                </div>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {ratedCount}/{QUICK_QUESTIONS.length} rated
                </span>
              </div>

              {/* 1. Stage & Stream */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="quick-stage" className="mb-1.5 block text-xs font-medium">
                    Current educational stage
                  </label>
                  <select
                    id="quick-stage"
                    className={GUIDANCE_INPUT_CLASS}
                    value={draft.stage}
                    onChange={(event) =>
                      setDraft({ ...draft, stage: event.target.value as GuidanceProfile['stage'] })
                    }
                  >
                    {Object.entries(STAGES).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="quick-stream" className="mb-1.5 block text-xs font-medium">
                    Academic stream (or Undecided)
                  </label>
                  <select
                    id="quick-stream"
                    className={GUIDANCE_INPUT_CLASS}
                    value={draft.stream}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        stream: event.target.value as GuidanceProfile['stream'],
                      })
                    }
                  >
                    {Object.entries(STREAMS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 2. 8 Everyday Activities (1–5 Rating Pills) */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Rate how much you enjoy these activities
                </h3>
                <div className="space-y-3">
                  {QUICK_QUESTIONS.map((q, index) => {
                    const current = ratings[q.id];
                    return (
                      <fieldset
                        key={q.id}
                        className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800"
                      >
                        <legend className="px-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {index + 1}. {q.prompt}
                        </legend>
                        <div className="mt-2.5 grid grid-cols-5 gap-1.5 sm:gap-2">
                          {RATING_LABELS.map((opt) => {
                            const selected = current === opt.value;
                            return (
                              <label
                                key={opt.value}
                                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border px-1.5 py-2 text-center text-xs transition-colors focus-within:ring-2 focus-within:ring-indigo-500 ${
                                  selected
                                    ? 'border-indigo-600 bg-indigo-600 font-semibold text-white dark:border-indigo-400 dark:bg-indigo-500 dark:text-white'
                                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-500'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`quick-q-${q.id}`}
                                  value={opt.value}
                                  checked={selected}
                                  onChange={() =>
                                    setRatings((prev) => ({ ...prev, [q.id]: opt.value }))
                                  }
                                  className="sr-only"
                                />
                                <span className="text-sm leading-none">{opt.short}</span>
                                <span className="mt-1 hidden text-[11px] opacity-90 sm:inline">
                                  {opt.label}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    );
                  })}
                </div>
              </div>

              {/* 3. Practical Constraints & Common Subjects */}
              <div className="grid gap-5 border-t border-zinc-200 pt-5 dark:border-zinc-800 lg:grid-cols-2">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Education budget comfort
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_OPTIONS.map((opt) => {
                      const active = draft.budget === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setDraft({ ...draft, budget: opt.value })}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                              : 'border-zinc-200 text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Max further study before earning (optional)
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {YEAR_OPTIONS.map((opt) => {
                      const active = draft.maxYears === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setDraft({ ...draft, maxYears: opt.value })}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                              : 'border-zinc-200 text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="space-y-2 lg:col-span-2">
                  <legend className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Subjects you have studied or are studying (optional)
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SUBJECTS.map((subject) => {
                      const active = draft.subjects.some(
                        (s) => s.toLowerCase() === subject.toLowerCase()
                      );
                      return (
                        <button
                          key={subject}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleQuickSubject(subject)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                              : 'border-zinc-200 text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {subject}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              {/* Optional Fine-tune Drawer */}
              <details className="rounded-lg border border-zinc-200 p-3.5 dark:border-zinc-800">
                <summary className="cursor-pointer text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Fine-tune detailed subjects, strengths &amp; custom limits (optional)
                </summary>
                <div className="mt-4">
                  <GuidanceForm
                    value={draft}
                    onChange={setDraft}
                    section="assessment"
                    prefix="discover"
                  />
                </div>
              </details>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Self-report guide, not a psychometric test. Saved only in your browser.
                </p>
                <Button size="lg" onClick={handleSubmitQuickFinder}>
                  See My Top 3 Matches <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* TAB 2: COMPARE & WHAT-IF */}
      {tab === 'compare' && (
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">
                  Side-by-Side Comparison ({chosen.length}/3)
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Compare routes, entrance exams, and duration across up to three careers.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {chosen.length === 0 && (
                  <Button size="sm" onClick={compareTop3}>
                    Load my Top 3 matches
                  </Button>
                )}
                {chosen.length > 0 && (
                  <Button variant="secondary" size="sm" onClick={() => setComparison([])}>
                    Clear comparison
                  </Button>
                )}
              </div>
            </div>

            {chosen.length === 0 ? (
              <p className="mt-4 rounded-lg bg-zinc-50 p-4 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                No careers shortlisted yet. Load your Top 3 matches above or click{' '}
                <strong>Compare career</strong> on any card.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                {chosen.map((career) => (
                  <section
                    key={career.id}
                    className="min-w-0 space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                  >
                    <div>
                      <Badge>{career.domain}</Badge>
                      <h3 className="mt-2 font-semibold">{career.title}</h3>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                        {career.description}
                      </p>
                    </div>
                    <DiscoveryRoutes career={career} profile={profile} />
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button
                        size="sm"
                        className="max-w-full whitespace-normal"
                        onClick={() => selectAndOpenRoadmap(career.id)}
                        disabled={dna.targetTrackId === career.id}
                      >
                        {dna.targetTrackId === career.id ? 'Active Goal' : `Choose ${career.title}`}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => compare(career.id)}>
                        Remove
                      </Button>
                    </div>
                  </section>
                ))}
              </div>
            )}
          </Card>

          <StreamLab profile={profile} goal={dna.targetTrackId} />
        </div>
      )}

      {/* TAB 3: BROWSE ALL 29 CAREERS */}
      {tab === 'browse' && (
        <div className="space-y-6">
          <section className="space-y-4" aria-labelledby="catalogue-title">
            <div>
              <h2 id="catalogue-title" className="text-base font-semibold">
                All career domains ({CATALOG.length})
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Search or filter freely across every Indian stream and domain. No stream filter
                hides careers.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="career-search" className="mb-1 block text-xs font-medium">
                  Search careers
                </label>
                <input
                  id="career-search"
                  className={GUIDANCE_INPUT_CLASS}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Career, domain or activity"
                />
              </div>
              <div>
                <label htmlFor="career-domain" className="mb-1 block text-xs font-medium">
                  Domain
                </label>
                <select
                  id="career-domain"
                  className={GUIDANCE_INPUT_CLASS}
                  value={domain}
                  onChange={(event) => setDomain(event.target.value)}
                >
                  <option value="all">All domains ({CATALOG.length})</option>
                  {DOMAINS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map(({ career, score, reasons }) => (
                <DiscoveryCareerCard
                  key={career.id}
                  career={career}
                  score={score}
                  reasons={reasons}
                  profile={profile}
                  selected={dna.targetTrackId === career.id}
                  compared={comparison.includes(career.id)}
                  onSelect={() => select(career.id)}
                  onCompare={() => compare(career.id)}
                />
              ))}
            </div>
          </section>

          {/* Optional AI Discovery Help tucked cleanly at the bottom */}
          <Card className="p-5">
            <details>
              <summary className="cursor-pointer text-sm font-semibold">
                Optional AI discovery explanation
              </summary>
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    AI explains saved context; deterministic route checks remain authoritative.
                  </p>
                  <Button size="sm" onClick={runAI} disabled={aiLoading}>
                    {aiLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {aiLoading ? 'Analyzing Career DNA…' : 'Run AI Career Discovery'}
                  </Button>
                </div>
                <AiDataNotice />
                {aiError && (
                  <p role="alert" className="text-sm">
                    {aiError}
                  </p>
                )}
                {aiRun && (
                  <div className="space-y-3">
                    <Badge tone={aiRun.source === 'ai' ? 'emerald' : 'slate'}>
                      {aiRun.source === 'ai' ? 'Validated AI output' : 'Deterministic fallback'}
                    </Badge>
                    {aiRun.message && <p className="text-xs">{aiRun.message}</p>}
                    <p className="text-sm">{aiRun.data.summary}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {aiRun.data.recommendations.map((recommendation) => {
                        const career = findCareer(recommendation.track_id);
                        if (!career) return null;
                        return (
                          <div
                            key={career.id}
                            className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
                          >
                            <h3 className="text-sm font-semibold">{career.title}</h3>
                            <p className="mt-2 text-xs">{recommendation.fit_summary}</p>
                            <p className="mt-2 text-xs">Try: {recommendation.experiment}</p>
                            <Button
                              size="sm"
                              className="mt-3"
                              onClick={() => select(career.id)}
                              disabled={dna.targetTrackId === career.id}
                            >
                              Select Direction
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </details>
          </Card>

          <DiscoveryLegacy onNavigate={onNavigate} />
        </div>
      )}
    </div>
  );
}
