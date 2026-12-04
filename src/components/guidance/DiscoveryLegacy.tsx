import { useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Compass, Loader2, Sparkles } from 'lucide-react';
import { AiDataNotice } from '../ui/AiDataNotice';
import { Badge, Button, Card, SectionHeader } from '../ui/Card';
import { CAREER_TRACKS, DISCOVERY_QUIZ_QUESTIONS } from '../../data/demoPersona';
import { getGuidance } from '../../guidance/engine';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import { discoverCareers } from '../../services/ai/engines';
import type { CareerDiscoveryResult, EngineRun } from '../../services/ai/types';
import type { AppRoute } from '../../types/career';

interface DiscoveryLegacyProps {
  onNavigate: (route: AppRoute) => void;
}

export function DiscoveryLegacy({ onNavigate }: DiscoveryLegacyProps) {
  const { dna, trackSuitabilities, selectTargetTrack, saveQuizAnswers, updateGuidance } =
    useCareerDNA();

  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>(dna.quizAnswers ?? {});
  const [quizSaved, setQuizSaved] = useState(false);

  const [aiRun, setAiRun] = useState<EngineRun<CareerDiscoveryResult> | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const handleSelectQuizOption = (questionId: string, optionId: string) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setQuizSaved(false);
  };

  const handleSaveQuiz = () => {
    const derived = new Set<string>();
    for (const question of DISCOVERY_QUIZ_QUESTIONS) {
      const chosenId = quizAnswers[question.id];
      const option = question.options.find((opt) => opt.id === chosenId);
      if (option) {
        option.interests.forEach((tag) => derived.add(tag));
      }
    }
    const interests = Array.from(new Set([...dna.interests, ...derived]));
    saveQuizAnswers(quizAnswers, interests);
    updateGuidance({ ...getGuidance(dna), interests });
    setQuizSaved(true);
  };

  const handleRunDiscoveryAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const result = await discoverCareers(dna);
      setAiRun(result);
    } catch {
      setAiError(
        'Technical AI discovery is unavailable. The saved quiz and track cards still work.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const answeredCount = Object.keys(quizAnswers).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Technical Career Discovery"
        subtitle="Optional legacy tool: compares the four original technical tracks only. This is not a universal career assessment."
        action={
          <Button size="sm" onClick={handleRunDiscoveryAI} disabled={aiLoading}>
            {aiLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {aiLoading ? 'Analyzing Career DNA…' : 'Run AI Career Discovery'}
          </Button>
        }
      />
      <AiDataNotice />
      {aiError && (
        <p role="alert" className="text-sm">
          {aiError}
        </p>
      )}

      {aiRun && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Career Discovery Shortlist
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={aiRun.source === 'ai' ? 'emerald' : 'slate'}>
                {aiRun.source === 'ai' ? 'Validated AI output' : 'Deterministic Fallback'}
              </Badge>
              <Badge tone="blue" className="font-mono">
                Profile {aiRun.data.profile_completeness}%
              </Badge>
            </div>
          </div>

          {aiRun.message && (
            <p className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              {aiRun.message}
            </p>
          )}

          <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {aiRun.data.summary}
          </p>

          {aiRun.data.recommendations.length > 0 && (
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {aiRun.data.recommendations
                .filter((rec) =>
                  [
                    'backend-engineering',
                    'ai-ml-systems',
                    'fullstack-product',
                    'cloud-devops',
                  ].includes(rec.track_id)
                )
                .map((rec) => {
                  const track = CAREER_TRACKS.find((t) => t.id === rec.track_id);
                  const isSelected = dna.targetTrackId === rec.track_id;
                  return (
                    <div
                      key={rec.track_id}
                      className="flex flex-col justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="slate">#{rec.rank}</Badge>
                          <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            {rec.fit_score}/100 · {rec.confidence}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {track?.title ?? rec.track_id}
                        </div>
                        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {rec.fit_summary}
                        </p>
                        <div className="rounded-lg bg-zinc-50 p-2.5 text-[11px] text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                          <span className="font-medium text-zinc-900 dark:text-zinc-200">
                            Mini-experiment:{' '}
                          </span>
                          {rec.experiment}
                        </div>
                      </div>
                      <Button
                        variant={isSelected ? 'secondary' : 'primary'}
                        size="sm"
                        className="mt-4 w-full"
                        onClick={() => selectTargetTrack(rec.track_id, true)}
                        disabled={isSelected}
                      >
                        {isSelected ? 'Active Direction' : 'Adopt This Track'}
                      </Button>
                    </div>
                  );
                })}
            </div>
          )}

          {aiRun.data.clarifying_questions.length > 0 && (
            <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Questions to sharpen fit:
              </div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-zinc-600 dark:text-zinc-400">
                {aiRun.data.clarifying_questions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Career Clarity Quiz ({answeredCount}/{DISCOVERY_QUIZ_QUESTIONS.length})
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Answer 4 quick preference questions to refine your Career DNA interests and re-rank
              track fit immediately.
            </p>
          </div>
          <Button
            size="sm"
            variant={quizSaved ? 'secondary' : 'primary'}
            onClick={handleSaveQuiz}
            disabled={answeredCount === 0}
          >
            {quizSaved ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Interests Updated
              </>
            ) : (
              'Apply Quiz to Career DNA'
            )}
          </Button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {DISCOVERY_QUIZ_QUESTIONS.map((q, idx) => (
            <div key={q.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                {idx + 1}. {q.question}
              </div>
              <div className="mt-3 space-y-1.5">
                {q.options.map((opt) => {
                  const chosen = quizAnswers[q.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={chosen}
                      onClick={() => handleSelectQuizOption(q.id, opt.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        chosen
                          ? 'border-indigo-600 bg-indigo-50 font-medium text-indigo-800 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-200'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {chosen && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            All Engineering Tracks
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Ranked by live Career DNA alignment
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {trackSuitabilities
            .filter((item) =>
              [
                'backend-engineering',
                'ai-ml-systems',
                'fullstack-product',
                'cloud-devops',
              ].includes(item.track.id)
            )
            .map((item) => {
              const isTarget = dna.targetTrackId === item.track.id;
              return (
                <Card key={item.track.id} className="flex flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                            {item.track.title}
                          </h3>
                          {isTarget && <Badge tone="blue">Active</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {item.track.tagline}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                        {item.suitabilityScore}%
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.explanation}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {item.track.requiredSkills.map((sk) => {
                        const matched = item.matchedSkills.includes(sk.name);
                        return (
                          <Badge key={sk.name} tone={matched ? 'emerald' : 'slate'}>
                            {sk.name}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.matchedSkills.length}/{item.track.requiredSkills.length} baseline skills
                    </span>
                    {isTarget ? (
                      <Button variant="secondary" size="sm" onClick={() => onNavigate('roadmap')}>
                        Open Roadmap
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => selectTargetTrack(item.track.id, true)}
                      >
                        Select Direction
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
        </div>
      </div>
    </div>
  );
}
