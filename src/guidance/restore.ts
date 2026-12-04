import { STAGES, STREAMS, type GuidanceProfile } from './types';

function knownKey<T extends object>(table: T, key: unknown): key is Extract<keyof T, string> {
  return typeof key === 'string' && Object.hasOwn(table, key);
}
function selections(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim().slice(0, 100))
        .filter(Boolean)
    ),
  ].slice(0, 36);
}
export function restoreGuidance(raw: unknown): GuidanceProfile | undefined {
  if (typeof raw !== 'object' || !raw || Array.isArray(raw)) return undefined;
  const value = raw as Record<string, unknown>;
  if (!knownKey(STAGES, value.stage) || !knownKey(STREAMS, value.stream)) return undefined;
  const maxYears = value.maxYears;
  return {
    stage: value.stage,
    stream: value.stream,
    subjects: selections(value.subjects),
    strengths: selections(value.strengths),
    interests: selections(value.interests),
    budget:
      value.budget === 'cost-sensitive' || value.budget === 'flexible'
        ? value.budget
        : 'unspecified',
    ...(typeof maxYears === 'number' && Number.isFinite(maxYears) && maxYears > 0 && maxYears <= 30
      ? { maxYears }
      : {}),
  };
}
