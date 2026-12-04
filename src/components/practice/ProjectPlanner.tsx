import { useState } from 'react';
import { findCareer } from '../../guidance/catalog';
import { projectDevelopmentPlan } from '../../guidance/practice';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import { Button, Card } from '../ui/Card';

export function ProjectPlanner() {
  const { dna } = useCareerDNA();
  const [selectedId, setSelectedId] = useState('');
  const project = dna.projects.find((item) => item.id === selectedId) ?? dna.projects[0];
  if (!project) return null;
  const plan = projectDevelopmentPlan(project, findCareer(dna.targetTrackId));
  const download = () => {
    const url = URL.createObjectURL(new Blob([plan], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'careeros-project-plan.md';
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Card className="space-y-3 p-5">
      <h2 className="text-sm font-semibold">Project development & showcase guide</h2>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        A deterministic planning draft based on your project and selected career. Use Edit on the
        project card to save actual outcomes; this guide never marks work complete.
      </p>
      <label className="block space-y-1 text-xs">
        <span>Project to plan</span>
        <select
          value={project.id}
          onChange={(event) => setSelectedId(event.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white p-2 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
        >
          {dna.projects.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <details className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        <summary className="cursor-pointer text-xs font-medium">
          Read the five-step development plan
        </summary>
        <pre className="mt-3 whitespace-pre-wrap text-xs leading-relaxed">{plan}</pre>
      </details>
      <Button size="sm" variant="secondary" onClick={download}>
        Download project plan (.md)
      </Button>
    </Card>
  );
}
