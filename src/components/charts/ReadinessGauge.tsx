import type { ReadinessBreakdown } from '../../types/career';

interface ReadinessGaugeProps {
  readiness: ReadinessBreakdown;
}

export function ReadinessGauge({ readiness }: ReadinessGaugeProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readiness.overallScore / 100) * circumference;

  const dimensions = [
    { label: 'Skills & Stack', value: readiness.skillsScore, color: 'bg-indigo-600 dark:bg-indigo-400' },
    { label: 'Roadmap Progress', value: readiness.roadmapScore, color: 'bg-zinc-900 dark:bg-zinc-200' },
    { label: 'Project Proof', value: readiness.projectsScore, color: 'bg-emerald-600 dark:bg-emerald-400' },
    { label: 'Academic Baseline', value: readiness.academicScore, color: 'bg-sky-600 dark:bg-sky-400' },
  ];

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center self-center sm:self-auto">
        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            className="stroke-zinc-200 dark:stroke-zinc-800"
            strokeWidth="9"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            className="stroke-indigo-600 transition-all duration-500 ease-out dark:stroke-indigo-400"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {readiness.overallScore}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            / 100 DNA
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3">
        {dimensions.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-700 dark:text-zinc-300">{item.label}</span>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">{item.value}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${item.color}`}
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
