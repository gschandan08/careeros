import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge, Button, Card } from '../ui/Card';
import { evaluateRoute } from '../../guidance/engine';
import type { CareerEntry, GuidanceProfile } from '../../guidance/types';

export function DiscoveryRoutes({
  career,
  profile,
}: {
  career: CareerEntry;
  profile: GuidanceProfile;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        Routes are planning guidance, not an admission decision. Alternative qualifications may lead
        to related roles; they do not confer the same professional licence.
      </p>
      {career.routes.map((route) => {
        const assessment = evaluateRoute(profile, route);
        return (
          <section
            key={route.id}
            className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
          >
            <h4 className="text-sm font-semibold">{route.title}</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone="blue">{assessment.label}</Badge>
              <Badge>{route.duration}</Badge>
              {route.regulated && <Badge tone="amber">Regulated profession</Badge>}
            </div>
            <p className="mt-2 text-xs">Qualification: {route.qualification}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-zinc-600 dark:text-zinc-400">
              {assessment.reasons.map((reason, index) => (
                <li key={index}>{reason}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs">
              Subject requirements:{' '}
              {route.subjects.join(', ') || 'Check provider-specific requirements'}
            </p>
            <p className="mt-1 text-xs">
              Examinations / selection:{' '}
              {route.exams.join(', ') || 'Provider-specific selection; verify with the institution'}
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs">
              {route.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            <a
              href={route.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs font-medium text-indigo-700 underline dark:text-indigo-300"
            >
              Verify requirements: {route.source.title} (opens new tab)
            </a>
          </section>
        );
      })}
    </div>
  );
}

const RANK_LABELS: Record<number, string> = {
  1: '#1 Top Match',
  2: '#2 Strong Fit',
  3: '#3 Worth Exploring',
};

export function DiscoveryCareerCard({
  career,
  score,
  reasons,
  profile,
  selected,
  compared,
  rank,
  onSelect,
  onSelectAndOpenRoadmap,
  onCompare,
}: {
  career: CareerEntry;
  score: number;
  reasons: string[];
  profile: GuidanceProfile;
  selected: boolean;
  compared: boolean;
  rank?: number;
  onSelect: () => void;
  onSelectAndOpenRoadmap?: () => void;
  onCompare: () => void;
}) {
  const primaryRoute = career.routes[0];
  const primaryAssessment = primaryRoute ? evaluateRoute(profile, primaryRoute) : null;
  const visibleReasons = reasons.slice(0, 3);

  return (
    <Card
      className={`flex flex-col p-5 ${
        rank === 1
          ? 'border-indigo-300 ring-1 ring-indigo-200 dark:border-indigo-700 dark:ring-indigo-900/50'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {rank && RANK_LABELS[rank] && (
            <Badge tone={rank === 1 ? 'blue' : 'emerald'}>{RANK_LABELS[rank]}</Badge>
          )}
          <Badge>{career.domain}</Badge>
        </div>
        {selected && (
          <Badge tone="emerald">
            <CheckCircle2 className="h-3 w-3" /> Active goal
          </Badge>
        )}
      </div>

      <h3 className="mt-2.5 text-base font-semibold text-zinc-950 dark:text-zinc-50">
        {career.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {career.description}
      </p>

      {primaryRoute && primaryAssessment && (
        <div className="mt-3 rounded-lg bg-zinc-50 p-3 text-xs dark:bg-zinc-900/80">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              Main route: {primaryRoute.title}
            </span>
            <Badge tone="blue">{primaryAssessment.label}</Badge>
          </div>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            {primaryRoute.duration}
            {primaryRoute.exams.length > 0
              ? ` · Exams: ${primaryRoute.exams.slice(0, 2).join(', ')}`
              : ''}
          </p>
        </div>
      )}

      {visibleReasons.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-zinc-600 dark:text-zinc-400">
          {visibleReasons.map((reason, index) => (
            <li key={index}>{reason}</li>
          ))}
        </ul>
      )}

      <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
        Exploration ordering: {score} (planning guide, not an aptitude score)
      </p>

      <details className="mt-3 rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
        <summary className="cursor-pointer text-xs font-medium text-zinc-800 focus-visible:outline-indigo-500 dark:text-zinc-200">
          All routes, exams &amp; official links ({career.routes.length})
        </summary>
        <div className="mt-3">
          <DiscoveryRoutes career={career} profile={profile} />
        </div>
      </details>

      <details className="mt-2 rounded-lg border border-zinc-200 p-2.5 text-xs dark:border-zinc-800">
        <summary className="cursor-pointer font-medium text-zinc-800 dark:text-zinc-200">
          Try a starter project before choosing
        </summary>
        <div className="mt-2 space-y-1.5 leading-relaxed text-zinc-600 dark:text-zinc-400">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{career.project.title}</p>
          <p>{career.project.task}</p>
          <p>Deliverable: {career.project.deliverable}</p>
          <a
            href={career.resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-medium text-indigo-700 underline dark:text-indigo-300"
          >
            {career.resource.title} (opens new tab)
          </a>
        </div>
      </details>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button
          size="sm"
          variant={selected ? 'secondary' : 'primary'}
          onClick={onSelect}
          disabled={selected}
        >
          {selected ? 'Selected Direction' : 'Select Direction'}
        </Button>
        {onSelectAndOpenRoadmap && !selected && (
          <Button size="sm" variant="secondary" onClick={onSelectAndOpenRoadmap}>
            Choose &amp; Roadmap <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button size="sm" variant="ghost" aria-pressed={compared} onClick={onCompare}>
          {compared ? 'In comparison' : 'Compare career'}
        </Button>
      </div>
    </Card>
  );
}
