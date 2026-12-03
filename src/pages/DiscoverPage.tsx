import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, LoaderCircle, Sparkles } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { AppRoute } from '../types/career';
import { findMatchingSkillProficiency } from '../utils/careerCalculations';
import { discoverCareers } from '../services/ai/engines';
import type { CareerDiscoveryResult, EngineRun } from '../services/ai/types';

interface DiscoverPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function DiscoverPage({ onNavigate }: DiscoverPageProps) {
  const { dna, trackSuitabilities, selectTargetTrack } = useCareerDNA();
  const [aiResult, setAiResult] = useState<EngineRun<CareerDiscoveryResult> | null>(null);
  const [resultVersion, setResultVersion] = useState('');
  const [loading, setLoading] = useState(false);

  const runDiscovery = async () => {
    setLoading(true);
    const requestedVersion = dna.updatedAt;
    try {
      const result = await discoverCareers(dna);
      setAiResult(result);
      setResultVersion(requestedVersion);
    } finally {
      setLoading(false);
    }
  };
  const showAiResult = aiResult !== null && resultVersion === dna.updatedAt;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Discover Engineering Directions
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Suitability scores are dynamically calculated from {dna.name || 'your'} skills,
            interests ({dna.interests.join(', ') || 'none selected'}), and target readiness.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => onNavigate('roadmap')}>
          View Active Roadmap
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <Card className="border-violet-500/20 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-300" />
              AI Career Discovery
            </div>
            <p className="mt-1 text-xs text-slate-400">An explainable shortlist based on your saved Career DNA. Scores are relative fit estimates, not probabilities.</p>
          </div>
          <Button size="sm" disabled={loading} onClick={() => void runDiscovery()}>
            {loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {loading ? 'Analyzing…' : showAiResult ? 'Refresh shortlist' : 'Explore with AI'}
          </Button>
        </div>
        {showAiResult && aiResult && (
          <div className="mt-4 space-y-3 border-t border-slate-800 pt-4" aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={aiResult.source === 'gemini' ? 'violet' : 'slate'}>{aiResult.source === 'gemini' ? 'Gemini response validated' : 'Deterministic fallback'}</Badge>
              <span className="text-xs text-slate-400">Profile completeness estimate: {aiResult.data.profile_completeness}%</span>
            </div>
            {aiResult.message && <p className="text-xs text-amber-200">{aiResult.message}</p>}
            <p className="text-xs leading-relaxed text-slate-300">{aiResult.data.summary}</p>
            {aiResult.data.recommendations.length > 0 ? (
              <div className="grid gap-3 lg:grid-cols-3">
                {aiResult.data.recommendations.map((item) => {
                  const track = trackSuitabilities.find((candidate) => candidate.track.id === item.track_id)?.track;
                  if (!track) return null;
                  return (
                    <div key={item.track_id} className="rounded-lg border border-slate-800 bg-[#080D1A] p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-white">{item.rank}. {track.title}</div>
                          <div className="mt-1 text-[10px] uppercase tracking-wide text-slate-500">Fit estimate · {item.confidence} confidence</div>
                        </div>
                        <span className="font-mono text-sm text-violet-300">{item.fit_score}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.fit_summary}</p>
                      {item.unknowns.length > 0 && <p className="mt-2 text-[11px] text-slate-400">Unknowns: {item.unknowns.join('; ')}</p>}
                      <p className="mt-2 text-[11px] text-blue-200">Try: {item.experiment}</p>
                      {item.track_id !== dna.targetTrackId && (
                        <Button className="mt-3 w-full" size="sm" variant="secondary" onClick={() => selectTargetTrack(item.track_id, false)}>
                          <Compass className="h-3.5 w-3.5" /> Set as target
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-slate-800 bg-[#080D1A] p-3">
                <Badge tone="amber">More information needed</Badge>
                <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-300">
                  {aiResult.data.clarifying_questions.map((question) => <li key={question}>{question}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {trackSuitabilities.map(({ track, suitabilityScore, gapSkills, explanation }) => {
          const isCurrentTarget = dna.targetTrackId === track.id;
          return (
            <Card
              key={track.id}
              className={`flex flex-col justify-between p-5 ${
                isCurrentTarget ? 'border-blue-500/50 bg-[#101930]' : ''
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-white">{track.title}</h2>
                      {isCurrentTarget && (
                        <Badge tone="blue">
                          <CheckCircle2 className="h-3 w-3" />
                          Active Target
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{track.tagline}</p>
                  </div>

                  <div className="shrink-0 rounded-lg border border-slate-700/80 bg-[#080D1A] px-3 py-1.5 text-right">
                    <div className="font-mono text-lg font-semibold text-blue-400">
                      {suitabilityScore}%
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">
                      Match
                    </div>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">{track.description}</p>

                <div className="rounded-lg border border-slate-800 bg-[#080D1A] p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-violet-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Why this fits your Career DNA
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">{explanation}</p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-300">
                    Required Stack vs. Current Proficiency
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {track.requiredSkills.map((req) => {
                      const owned = findMatchingSkillProficiency(dna, req.name);
                      const met = owned >= req.targetProficiency;
                      const partial = owned > 0 && !met;
                      return (
                        <Badge key={req.name} tone={met ? 'emerald' : partial ? 'blue' : 'slate'}>
                          {req.name}
                          <span className="font-mono opacity-80">
                            {owned > 0 ? `${owned}%` : '0%'} / {req.targetProficiency}%
                          </span>
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                <div className="text-[11px] text-slate-400">
                  <span className="font-medium text-slate-300">Market context:</span>{' '}
                  {track.demandNote}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <span className="text-xs text-slate-400">
                  {gapSkills.length > 0
                    ? `${gapSkills.length} skill gap(s) identified`
                    : 'All core baseline skills covered'}
                </span>
                {isCurrentTarget ? (
                  <Button variant="secondary" size="sm" onClick={() => onNavigate('learn')}>
                    Close Gaps in Learn
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => selectTargetTrack(track.id, true)}>
                    <Compass className="h-3.5 w-3.5" />
                    Set as Target Direction
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
