import { useState } from 'react';
import { CATALOG, findCareer } from '../../guidance/catalog';
import { compareSubjects, evaluateRoute } from '../../guidance/engine';
import {
  STREAMS,
  type EducationRoute,
  type GuidanceProfile,
  type Stream,
} from '../../guidance/types';
import { Card } from '../ui/Card';
import { GUIDANCE_INPUT_CLASS } from './GuidanceForm';

const SUBJECT_EXAMPLES: Record<Stream, string> = {
  undecided: '',
  pcm: 'Mathematics, Physics, Chemistry',
  pcb: 'Biology, Physics, Chemistry',
  mec: 'Mathematics, Economics, Commerce',
  cec: 'Civics, Economics, Commerce',
  hec: 'History, Economics, Civics',
  commerce: '',
  humanities: '',
  arts: '',
  vocational: '',
  other: '',
};
const ordered = [...CATALOG].sort((a, b) => a.title.localeCompare(b.title, 'en'));

function Scenario({
  side,
  profile,
  route,
}: {
  side: string;
  profile: GuidanceProfile;
  route?: EducationRoute;
}) {
  const [stream, setStream] = useState<Stream>('undecided');
  const [subjects, setSubjects] = useState('');
  const possible = {
    ...profile,
    stage: 'intermediate' as const,
    stream,
    subjects: subjects
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  };
  const assessment = route ? evaluateRoute(possible, route) : undefined;
  const evidence = route ? compareSubjects(possible.subjects, route.subjects) : undefined;
  return (
    <fieldset className="min-w-0 space-y-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      <legend className="px-1 text-sm font-semibold">Option {side}</legend>
      <label className="block space-y-1 text-xs">
        <span>Stream to explore ({side})</span>
        <select
          className={GUIDANCE_INPUT_CLASS}
          value={stream}
          onChange={(event) => {
            const next = event.target.value as Stream;
            setStream(next);
            setSubjects(SUBJECT_EXAMPLES[next]);
          }}
        >
          {Object.entries(STREAMS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-xs">
        <span>Possible subjects ({side}), separated by commas</span>
        <input
          value={subjects}
          maxLength={350}
          onChange={(event) => setSubjects(event.target.value)}
          className={GUIDANCE_INPUT_CLASS}
          placeholder="Use the subjects offered by your school"
        />
      </label>
      {assessment && (
        <div aria-live="polite" className="space-y-2 text-xs">
          <p>
            <strong>Planning result:</strong> {assessment.label}
          </p>
          {evidence && (
            <>
              <p>
                Present in this plan:{' '}
                {evidence.confirmed.join(', ') || 'none of the listed subjects'}.
              </p>
              <p>
                Not yet in this plan: {evidence.missing.join(', ') || 'no other listed subject'}.
              </p>
            </>
          )}
        </div>
      )}
    </fieldset>
  );
}

export function StreamLab({ profile, goal }: { profile: GuidanceProfile; goal: string }) {
  const [id, setId] = useState(() => findCareer(goal)?.id ?? '');
  const career = findCareer(id);
  const [routeId, setRouteId] = useState('');
  const route = career?.routes.find((item) => item.id === routeId) ?? career?.routes[0];
  return (
    <Card className="p-5">
      <details>
        <summary className="cursor-pointer text-base font-semibold">
          What if I choose a different stream after Class 10?
        </summary>
        <div className="mt-4 space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            Compare two hypothetical Class 11–12 subject combinations for one route. Common
            abbreviations supply editable examples, not a board's subject list. Add languages and
            electives your school actually offers. Nothing here changes your subjects, goal or
            progress.
          </p>
          <label className="block space-y-1 text-xs">
            <span>Career for stream comparison</span>
            <select
              value={id}
              onChange={(event) => {
                setId(event.target.value);
                setRouteId('');
              }}
              className={GUIDANCE_INPUT_CLASS}
            >
              <option value="">Choose a career to investigate</option>
              {ordered.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          {career && route && (
            <>
              <label className="block space-y-1 text-xs">
                <span>Qualification to compare</span>
                <select
                  value={route.id}
                  onChange={(event) => setRouteId(event.target.value)}
                  className={GUIDANCE_INPUT_CLASS}
                >
                  {career.routes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-xs">
                Listed subject checks:{' '}
                {route.subjects.join(', ') || 'No specific subjects listed; verify programme rules'}
                . Other prerequisites and selection processes still apply.{' '}
                <a
                  className="font-medium text-indigo-700 underline dark:text-indigo-300"
                  href={route.source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Check {route.source.title} (opens new tab)
                </a>
                .
              </p>
            </>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <Scenario side="A" profile={profile} route={route} />
            <Scenario side="B" profile={profile} route={route} />
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">
            These are future scenarios, not eligibility decisions. For an ITI or polytechnic route,
            compare the actual trade or diploma qualification in the career's roadmap rather than
            assuming it equals Class 12.
          </p>
        </div>
      </details>
    </Card>
  );
}
