import { ExternalLink, GraduationCap } from 'lucide-react';
import { evaluateRoute } from '../../guidance/engine';
import { STAGES, STREAMS } from '../../guidance/types';
import type { CareerEntry, GuidanceProfile } from '../../guidance/types';
import type { AppRoute } from '../../types/career';
import { Badge, Button, Card } from '../ui/Card';

interface GoalPathwayProps {
  career: CareerEntry;
  profile: GuidanceProfile;
  routeId?: string;
  onSelectRoute: (routeId: string) => void;
  onNavigate?: (route: AppRoute) => void;
}

export function GoalPathway({
  career,
  profile,
  routeId,
  onSelectRoute,
  onNavigate,
}: GoalPathwayProps) {
  const selected = career.routes.find((route) => route.id === routeId) ?? career.routes[0];
  if (!selected) return null;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge tone="blue">
            <GraduationCap className="h-3 w-3" />
            Education &amp; Career Pathways
          </Badge>
          <h2 className="mt-2 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Routes towards {career.title}
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {STAGES[profile.stage]} · {STREAMS[profile.stream]} · {career.domain}
          </p>
        </div>
        {onNavigate && (
          <Button size="sm" variant="secondary" onClick={() => onNavigate('discover')}>
            Compare other careers
          </Button>
        )}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        Compare qualifications, prerequisites and full education durations. Guidance is not an
        admission decision. Alternative routes may lead to different roles or scopes of practice,
        not equivalent professional licences. Your selection is saved to Career DNA; existing
        completed and custom milestones are retained.
      </p>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          Choose an education route
        </legend>
        <div className="mt-2 grid gap-3 lg:grid-cols-2">
          {career.routes.map((route) => {
            const evaluation = evaluateRoute(profile, route);
            const chosen = selected.id === route.id;
            return (
              <div
                key={route.id}
                className={`rounded-xl border p-4 ${chosen ? 'border-indigo-600 bg-indigo-50/50 dark:border-indigo-400 dark:bg-indigo-950/30' : 'border-zinc-200 dark:border-zinc-800'}`}
              >
                <label className="flex cursor-pointer items-start gap-3 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  <input
                    type="radio"
                    name="goal-education-route"
                    value={route.id}
                    checked={chosen}
                    onChange={() => onSelectRoute(route.id)}
                    className="mt-1 accent-indigo-600"
                  />
                  <span>{route.title}</span>
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone="slate">{route.duration}</Badge>
                  <Badge tone="blue">{evaluation.label}</Badge>
                  {route.regulated && <Badge tone="slate">Regulated practice</Badge>}
                </div>
                <dl className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <div>
                    <dt className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Qualification
                    </dt>
                    <dd>{route.qualification}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Entry stage / subjects
                    </dt>
                    <dd>
                      {STAGES[route.entryStage]} ·{' '}
                      {route.subjects.join(', ') || 'Verify programme-specific requirements'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Exams / selection
                    </dt>
                    <dd>
                      {route.exams.join('; ') ||
                        'No common examination listed; verify institution selection rules.'}
                    </dd>
                  </div>
                </dl>
                {evaluation.reasons.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-zinc-600 dark:text-zinc-400">
                    {evaluation.reasons.map((reason, index) => (
                      <li key={`${route.id}-${index}`}>{reason}</li>
                    ))}
                  </ul>
                )}
                <a
                  href={route.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-indigo-700 underline underline-offset-2 dark:text-indigo-300"
                >
                  Verify with {route.source.title}
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-zinc-800" aria-live="polite">
        <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          Selected route: {selected.title}
        </h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
          {selected.steps.map((step, index) => (
            <li key={`${selected.id}-step-${index}`}>{step}</li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
          Full route duration: {selected.duration}. Preparation hours and weeks below do not replace
          required academic study, supervised training or registration.
        </p>
        {selected.regulated && (
          <p className="mt-2 text-xs font-medium text-amber-800 dark:text-amber-200">
            Verify recognised qualifications and the regulator’s registration requirements before
            professional practice.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {onNavigate && (
            <>
              <Button size="sm" variant="secondary" onClick={() => onNavigate('learn')}>
                Start core learning
              </Button>
              <Button size="sm" variant="secondary" onClick={() => onNavigate('projects')}>
                Explore project practice
              </Button>
              <Button size="sm" variant="secondary" onClick={() => onNavigate('opportunities')}>
                Explore opportunity directories
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
