import { useMemo, useState } from 'react';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { AiDataNotice } from '../components/ui/AiDataNotice';
import { GuidanceForm, GUIDANCE_INPUT_CLASS } from '../components/guidance/GuidanceForm';
import { DiscoveryCareerCard, DiscoveryRoutes } from '../components/guidance/DiscoveryCareerCard';
import { StreamLab } from '../components/guidance/StreamLab';
import { DiscoveryLegacy } from '../components/guidance/DiscoveryLegacy';
import { CATALOG, findCareer } from '../guidance/catalog';
import { getGuidance, rankCareers } from '../guidance/engine';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { discoverCareers } from '../services/ai/engines';
import type { CareerDiscoveryResult, EngineRun } from '../services/ai/types';
import type { AppRoute } from '../types/career';

interface DiscoverPageProps {
  onNavigate: (route: AppRoute) => void;
}
const DOMAINS = [...new Set(CATALOG.map((career) => career.domain))].sort();

export function DiscoverPage({ onNavigate }: DiscoverPageProps) {
  const { dna, updateGuidance, selectTargetTrack } = useCareerDNA();
  const [draft, setDraft] = useState(() => getGuidance(dna));
  const [saved, setSaved] = useState(false);
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('all');
  const [comparison, setComparison] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [aiRun, setAiRun] = useState<EngineRun<CareerDiscoveryResult> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const profile = getGuidance(dna);
  const ranked = useMemo(() => rankCareers(getGuidance(dna)), [dna]);
  const filtered = ranked.filter(
    ({ career }) =>
      (domain === 'all' || career.domain === domain) &&
      `${career.title} ${career.domain} ${career.description}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );
  const chosen = comparison.map(findCareer).filter((career) => career !== undefined);
  const hasEvidence =
    profile.interests.length + profile.strengths.length + profile.subjects.length > 0;
  const currentCareer = findCareer(dna.targetTrackId);
  const select = (id: string) => {
    selectTargetTrack(id, true);
    setNotice(
      `Selected ${findCareer(id)?.title ?? 'exploration'} as your direction. Your shared roadmap, learning and project guidance will use this goal.`
    );
  };
  const compare = (id: string) => {
    if (comparison.includes(id)) {
      setComparison(comparison.filter((item) => item !== id));
      return;
    }
    if (comparison.length >= 3) {
      setNotice('Compare up to three careers. Remove one to add another.');
      return;
    }
    setComparison([...comparison, id]);
    setNotice('Career added to the comparison above the catalogue.');
  };
  const runAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      setAiRun(await discoverCareers(dna));
    } catch {
      setAiError(
        'AI help is unavailable. The explained catalogue recommendations and route checks below still work.'
      );
    } finally {
      setAiLoading(false);
    }
  };
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Career Discovery"
        subtitle="Explore every domain, understand your preparation options, and choose your own direction."
        action={
          <Button size="sm" onClick={() => onNavigate('roadmap')}>
            Open Roadmap <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        }
      />
      <Card className="space-y-3 p-5">
        <h2 className="text-sm font-semibold">
          Your direction:{' '}
          {currentCareer?.title ??
            (dna.targetTrackId === 'exploring' ? 'Still exploring' : 'Existing technical goal')}
        </h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Recommendations are starting hypotheses, not promises of admission, employment or
          professional registration. Choosing a career is always your decision.
        </p>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => select('exploring')}
          disabled={dna.targetTrackId === 'exploring'}
        >
          Keep exploring without a fixed goal
        </Button>
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-indigo-700 dark:text-indigo-300"
        >
          {notice}
        </p>
      </Card>
      <StreamLab profile={profile} goal={dna.targetTrackId} />
      <Card className="p-5 sm:p-6">
        <details open={!hasEvidence}>
          <summary className="cursor-pointer text-base font-semibold">
            Interests, strengths & subject evidence
          </summary>
          <div className="mt-4 space-y-4">
            <GuidanceForm
              value={draft}
              onChange={(value) => {
                setDraft(value);
                setSaved(false);
              }}
              prefix="discover"
            />
            <Button
              onClick={() => {
                updateGuidance(draft);
                setSaved(true);
                setAiRun(null);
              }}
            >
              {saved
                ? 'Assessment saved to Career DNA'
                : 'Save assessment & refresh recommendations'}
            </Button>
            <p role="status" className="text-xs text-zinc-600 dark:text-zinc-400">
              {saved
                ? 'Saved. Ranked recommendations now use these answers across your workspace.'
                : 'Changes remain a draft until you save. You can leave any self-report question unanswered.'}
            </p>
          </div>
        </details>
      </Card>
      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Optional AI discovery help</h2>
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
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          AI explains saved context; deterministic route checks remain authoritative for planning.
          AI output is schema-validated, not a verified admissions assessment.
        </p>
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
            <ul className="list-disc space-y-1 pl-4 text-xs">
              {aiRun.data.clarifying_questions.map((question, index) => (
                <li key={index}>{question}</li>
              ))}
            </ul>
          </div>
        )}
      </Card>
      {chosen.length > 0 && (
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Compare alternatives ({chosen.length}/3)</h2>
            <Button variant="secondary" size="sm" onClick={() => setComparison([])}>
              Clear comparison
            </Button>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {chosen.map((career) => (
              <section key={career.id} className="min-w-0 space-y-3">
                <h3 className="font-semibold">{career.title}</h3>
                <p className="text-xs">
                  {career.domain} · {career.description}
                </p>
                <DiscoveryRoutes career={career} profile={profile} />
                <Button
                  size="sm"
                  className="max-w-full whitespace-normal"
                  onClick={() => select(career.id)}
                  disabled={dna.targetTrackId === career.id}
                >
                  Select {career.title}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => compare(career.id)}>
                  Remove {career.title}
                </Button>
              </section>
            ))}
          </div>
        </Card>
      )}
      <section className="space-y-4" aria-labelledby="catalogue-title">
        <h2 id="catalogue-title" className="text-base font-semibold">
          All career domains — ranked for exploration
        </h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          {hasEvidence
            ? 'Ranked using your saved self-reported interests, strengths, subject background and constraints. Open each card to inspect the reasons and route requirements.'
            : 'No assessment evidence yet: browse freely. Scores do not establish personal fit until you provide context.'}{' '}
          No stream filter hides careers.
        </p>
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
              Browse domain
            </label>
            <select
              id="career-domain"
              className={GUIDANCE_INPUT_CLASS}
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
            >
              <option value="all">All domains</option>
              {DOMAINS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <p role="status" className="text-xs text-zinc-600 dark:text-zinc-400">
          {filtered.length} of {CATALOG.length} careers shown
        </p>
        {filtered.length === 0 && (
          <p className="text-sm">No matching careers. Clear the search or choose all domains.</p>
        )}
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
      <details className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <summary className="cursor-pointer text-sm font-semibold">
          Optional legacy technical-track quiz & demo tools
        </summary>
        <p className="my-4 text-xs text-zinc-600 dark:text-zinc-400">
          This engineering-specific quiz is retained for existing users and the demo. It is not the
          assessment for other domains; use the subject and interest form above for broad guidance.
        </p>
        <DiscoveryLegacy onNavigate={onNavigate} />
      </details>
    </div>
  );
}
