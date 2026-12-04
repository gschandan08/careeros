import { useState } from 'react';
import { Button } from '../ui/Card';
import { CATALOG } from '../../guidance/catalog';
import { STAGES, STREAMS, type GuidanceProfile } from '../../guidance/types';

export const GUIDANCE_INPUT_CLASS =
  'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

const unique = (values: string[]) => {
  const map = new Map<string, string>();
  for (const item of values) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!map.has(key)) map.set(key, trimmed);
  }
  return [...map.values()].sort((a, b) => a.localeCompare(b));
};
const INTERESTS = unique(CATALOG.flatMap((career) => career.interests));
const STRENGTHS = unique(CATALOG.flatMap((career) => career.strengths));
const SUBJECTS = unique(
  CATALOG.flatMap((career) => [
    ...career.subjects,
    ...career.routes.flatMap((route) => route.subjects),
  ])
    .flatMap((subject) => subject.split(/\s*(?:\/|\bor\b)\s*/i))
    .filter(Boolean)
);

function Choices({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">{hint}</p>
      <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        {unique([...options, ...value]).map((option) => (
          <label
            key={option}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs ${value.includes(option) ? 'border-indigo-400 bg-indigo-50 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200' : 'border-zinc-200 dark:border-zinc-700'}`}
          >
            <input
              type="checkbox"
              className="accent-indigo-600"
              checked={value.includes(option)}
              onChange={() =>
                onChange(
                  value.includes(option)
                    ? value.filter((item) => item !== option)
                    : [...value, option]
                )
              }
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function GuidanceForm({
  value,
  onChange,
  section = 'all',
  prefix = 'guidance',
}: {
  value: GuidanceProfile;
  onChange: (profile: GuidanceProfile) => void;
  section?: 'education' | 'assessment' | 'all';
  prefix?: string;
}) {
  const [customSubject, setCustomSubject] = useState('');
  const patch = (changes: Partial<GuidanceProfile>) => onChange({ ...value, ...changes });
  const addSubject = () => {
    const subject = customSubject.trim().slice(0, 80);
    if (!subject) return;
    if (!value.subjects.some((item) => item.toLowerCase() === subject.toLowerCase()))
      patch({ subjects: [...value.subjects, subject] });
    setCustomSubject('');
  };
  return (
    <div className="space-y-5">
      {section !== 'assessment' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${prefix}-stage`} className="mb-1.5 block text-xs font-medium">
              Current educational stage
            </label>
            <select
              id={`${prefix}-stage`}
              className={GUIDANCE_INPUT_CLASS}
              value={value.stage}
              onChange={(event) => patch({ stage: event.target.value as GuidanceProfile['stage'] })}
            >
              {Object.entries(STAGES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${prefix}-stream`} className="mb-1.5 block text-xs font-medium">
              Academic stream / subject combination
            </label>
            <select
              id={`${prefix}-stream`}
              className={GUIDANCE_INPUT_CLASS}
              value={value.stream}
              onChange={(event) =>
                patch({ stream: event.target.value as GuidanceProfile['stream'] })
              }
            >
              {Object.entries(STREAMS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 sm:col-span-2">
            Your stream informs preparation and route requirements, not which careers you are
            allowed to explore. Choose undecided if you have not selected a stream.
          </p>
        </div>
      )}
      {section !== 'education' && (
        <>
          <p className="rounded-lg bg-zinc-50 p-3 text-xs leading-relaxed text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
            This is a self-report assessment, not a psychometric test or an objective aptitude
            score. Select what you have enjoyed or practiced. Unselected answers mean unknown, not
            lack of ability. Test an interest with a small project and revisit your answers.
          </p>
          <Choices
            label="Interests: what work would you like to try?"
            hint="Select activities that you find engaging; you can explore several domains."
            options={INTERESTS}
            value={value.interests}
            onChange={(interests) => patch({ interests })}
          />
          <Choices
            label="Strengths / aptitudes (self-reported)"
            hint="Choose strengths supported by a class activity, task, hobby or feedback; these are not verified test results."
            options={STRENGTHS}
            value={value.strengths}
            onChange={(strengths) => patch({ strengths })}
          />
          <Choices
            label="Subjects studied or currently studying"
            hint="Record your actual subject background, not subjects you only intend to study. Admissions may require specific levels, marks and examinations."
            options={SUBJECTS}
            value={value.subjects}
            onChange={(subjects) => patch({ subjects })}
          />
          <div>
            <label htmlFor={`${prefix}-other-subject`} className="mb-1.5 block text-xs font-medium">
              Another subject you have studied
            </label>
            <div className="flex gap-2">
              <input
                id={`${prefix}-other-subject`}
                className={GUIDANCE_INPUT_CLASS}
                value={customSubject}
                maxLength={80}
                placeholder="Add a subject not listed above"
                onChange={(event) => setCustomSubject(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addSubject();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addSubject}>
                Add subject
              </Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${prefix}-years`} className="mb-1.5 block text-xs font-medium">
                Preferred maximum further study (years, optional)
              </label>
              <input
                id={`${prefix}-years`}
                type="number"
                min="1"
                max="15"
                step="1"
                placeholder="No limit specified"
                className={GUIDANCE_INPUT_CLASS}
                value={value.maxYears ?? ''}
                onChange={(event) => {
                  const years = Number(event.target.value);
                  patch({
                    maxYears:
                      event.target.value && Number.isFinite(years)
                        ? Math.max(1, Math.min(15, Math.round(years)))
                        : undefined,
                  });
                }}
              />
            </div>
            <div>
              <label htmlFor={`${prefix}-budget`} className="mb-1.5 block text-xs font-medium">
                Education budget preference
              </label>
              <select
                id={`${prefix}-budget`}
                className={GUIDANCE_INPUT_CLASS}
                value={value.budget}
                onChange={(event) =>
                  patch({ budget: event.target.value as GuidanceProfile['budget'] })
                }
              >
                <option value="unspecified">Not specified</option>
                <option value="cost-sensitive">
                  Cost-sensitive: prioritise affordable options
                </option>
                <option value="flexible">Flexible: compare options first</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Duration is indicative. Fees, scholarships, admission rules and professional
            registration must be checked with the linked official provider; budget preference is not
            a verified fee estimate.
          </p>
        </>
      )}
    </div>
  );
}
