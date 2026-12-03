import type { ReadinessBreakdown } from '../../types/career';

interface ReadinessGaugeProps {
  readiness: ReadinessBreakdown;
}

export function ReadinessGauge({ readiness }: ReadinessGaugeProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readiness.overallScore / 100) * circumference;

  const dimensions = [
    { label: 'Skills & Stack', value: readiness.skillsScore, color: 'bg-blue-500' },
    { label: 'Roadmap Progress', value: readiness.roadmapScore, color: 'bg-violet-500' },
    { label: 'Project Proof', value: readiness.projectsScore, color: 'bg-emerald-500' },
    { label: 'Academic Baseline', value: readiness.academicScore, color: 'bg-sky-400' },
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
            stroke="rgba(148,163,184,0.14)"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="url(#readinessGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
          <defs>
            <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-3xl font-semibold tracking-tight text-white">
            {readiness.overallScore}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            / 100 DNA
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3">
        {dimensions.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">{item.label}</span>
              <span className="font-mono text-slate-400">{item.value}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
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
