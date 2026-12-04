import { useState } from 'react';
import { findCareer } from '../../guidance/catalog';
import { getPracticePlan, safeWebUrl } from '../../guidance/practice';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import { Card } from '../ui/Card';

export function LearningPractice() {
  const { dna } = useCareerDNA();
  const plan = getPracticePlan(findCareer(dna.targetTrackId));
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const resourceUrl = safeWebUrl(plan.resource?.url);
  return (
    <Card className="space-y-3 p-5">
      <h2 className="text-sm font-semibold">Role-specific resource & weekly practice</h2>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        Use three study sessions this week, sized to your {dna.dailyStudyHours}h/day budget. These
        are practice suggestions, not admission or certification requirements.
      </p>
      {resourceUrl && (
        <a
          href={resourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-xs font-medium text-indigo-700 underline dark:text-indigo-300"
        >
          {plan.resource?.title} · official resource
        </a>
      )}
      <h3 className="text-sm font-medium">Assignment: {plan.title}</h3>
      <p className="text-xs">{plan.task}</p>
      <p className="text-xs">
        <strong>Deliverable:</strong> {plan.deliverable}
      </p>
      <div className="grid gap-3 md:grid-cols-3">
        {plan.sessions.map((session, index) => {
          const key = `${dna.targetTrackId}:${index}`;
          return (
            <label
              key={key}
              className="flex items-start gap-2 rounded-lg border border-zinc-200 p-3 text-xs dark:border-zinc-800"
            >
              <input
                type="checkbox"
                checked={checked[key] ?? false}
                onChange={(event) =>
                  setChecked((previous) => ({ ...previous, [key]: event.target.checked }))
                }
                className="mt-0.5 accent-indigo-600"
              />
              <span>
                <strong className="block">{session.title}</strong>
                <span className="mt-1 block">{session.task}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="text-xs text-amber-800 dark:text-amber-300">{plan.safety}</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Session checkmarks last while this page is open. Save durable work and evidence through
        Projects & Proof; study hours and module progress below are saved in Career DNA.
      </p>
    </Card>
  );
}
