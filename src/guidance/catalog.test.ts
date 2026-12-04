import { describe, expect, it } from 'vitest';
import { CATALOG, findCareer } from './catalog';
import { STAGES } from './types';

describe('career catalogue integrity', () => {
  it('keeps every identifier stable and unique and includes non-degree professions', () => {
    expect(new Set(CATALOG.map((c) => c.id)).size).toBe(CATALOG.length);
    for (const id of [
      'backend-engineering',
      'ai-ml-systems',
      'cloud-devops',
      'fullstack-product',
      'physician',
      'law',
      'accounting',
      'electrician',
      'design',
    ]) {
      expect(findCareer(id), id).toBeDefined();
    }
    expect(findCareer('__proto__')).toBeUndefined();
  });
  it.each(CATALOG)(
    '$title has sourced alternatives, actionable preparation and consistent keys',
    (career) => {
      expect(career.id).toMatch(/^[a-z][a-z0-9-]+$/);
      expect(career.skills.length).toBeGreaterThan(0);
      expect(career.project.task.length).toBeGreaterThan(15);
      expect(career.project.deliverable.length).toBeGreaterThan(5);
      expect(career.routes.length).toBeGreaterThanOrEqual(2);
      expect(new Set(career.routes.map((r) => r.id)).size).toBe(career.routes.length);
      for (const route of career.routes) {
        expect(STAGES[route.entryStage]).toBeTruthy();
        expect(route.steps.length).toBeGreaterThan(0);
        expect(route.qualification.trim()).not.toBe('');
        if (route.years !== undefined) expect(route.years).toBeGreaterThan(0);
      }
      for (const link of [...career.routes.map((r) => r.source), career.resource]) {
        expect(link.title.trim()).not.toBe('');
        const url = new URL(link.url);
        expect(url.protocol).toBe('https:');
        expect(url.username + url.password).toBe('');
      }
    }
  );
});
