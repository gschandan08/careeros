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

export function DiscoveryCareerCard({
  career,
  score,
  reasons,
  profile,
  selected,
  compared,
  onSelect,
  onCompare,
}: {
  career: CareerEntry;
  score: number;
  reasons: string[];
  profile: GuidanceProfile;
  selected: boolean;
  compared: boolean;
  onSelect: () => void;
  onCompare: () => void;
}) {
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge>{career.domain}</Badge>
          <h3 className="mt-2 text-base font-semibold">{career.title}</h3>
        </div>
        {selected && <Badge tone="emerald">Active goal</Badge>}
      </div>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{career.description}</p>
      <p className="mt-3 text-xs font-medium">
        Exploration ordering: {score} points — not an aptitude or admission score
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-zinc-600 dark:text-zinc-400">
        {reasons.map((reason, index) => (
          <li key={index}>{reason}</li>
        ))}
      </ul>
      <details className="mt-4 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        <summary className="cursor-pointer text-sm font-medium focus-visible:outline-indigo-500">
          Compare educational routes for {career.title}
        </summary>
        <div className="mt-3">
          <DiscoveryRoutes career={career} profile={profile} />
        </div>
      </details>
      <details className="mt-3 text-xs">
        <summary className="cursor-pointer font-medium">Try the work before choosing</summary>
        <div className="mt-2 space-y-2 leading-relaxed">
          <p className="font-medium">{career.project.title}</p>
          <p>{career.project.task}</p>
          <p>Save evidence: {career.project.deliverable}</p>
          <p>Practice skills: {career.skills.join(', ')}</p>
          <p>Sectors: {career.sectors.join(', ')}</p>
          <p>Possible progression: {career.progression}</p>
          <a
            href={career.resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-700 underline dark:text-indigo-300"
          >
            {career.resource.title} (opens new tab)
          </a>
        </div>
      </details>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Button
          size="sm"
          variant={selected ? 'secondary' : 'primary'}
          onClick={onSelect}
          disabled={selected}
        >
          {selected ? 'Selected Direction' : 'Select Direction'}
        </Button>
        <Button size="sm" variant="secondary" aria-pressed={compared} onClick={onCompare}>
          {compared ? 'Remove from comparison' : 'Compare career'}
        </Button>
      </div>
    </Card>
  );
}
