import { APPLIED_CAREERS } from './catalog-applied';
import { SCIENCE_CAREERS } from './catalog-science';
import { SOCIETY_CAREERS } from './catalog-society';
import type { CareerEntry } from './types';

/** One dataset powers discovery, admission checkpoints and career preparation. */
export const CATALOG: CareerEntry[] = [...SCIENCE_CAREERS, ...SOCIETY_CAREERS, ...APPLIED_CAREERS];
const byId = new Map(CATALOG.map((career) => [career.id, career]));
export function findCareer(id: string): CareerEntry | undefined {
  return byId.get(id);
}
