import { describe, expect, it } from 'vitest';
import { rankCareers } from './engine';
import { applyQuickRatings, inferQuickRatings, QUICK_QUESTIONS } from './quickFinder';
import type { GuidanceProfile } from './types';

const BASE_PROFILE: GuidanceProfile = {
  stage: 'class10',
  stream: 'undecided',
  interests: [],
  strengths: [],
  subjects: [],
  budget: 'unspecified',
};

describe('quickFinder', () => {
  it('covers 8 distinct cross-stream activity questions', () => {
    expect(QUICK_QUESTIONS).toHaveLength(8);
  });

  it('surfaces medicine/healthcare careers when a student loves healthcare and biology', () => {
    const profile = applyQuickRatings(
      { ...BASE_PROFILE, stream: 'pcb', subjects: ['Biology', 'Chemistry', 'Physics'] },
      { health: 5, science: 4, tech: 1 }
    );
    const top3 = rankCareers(profile)
      .slice(0, 3)
      .map((item) => item.career.id);
    expect(top3).toContain('physician');
  });

  it('surfaces commerce/business careers when a student loves money and management', () => {
    const profile = applyQuickRatings(
      { ...BASE_PROFILE, stream: 'commerce', subjects: ['Accountancy', 'Economics'] },
      { business: 5, tech: 1, health: 1 }
    );
    const top3 = rankCareers(profile)
      .slice(0, 3)
      .map((item) => item.career.id);
    expect(top3.some((id) => ['accounting', 'business-management', 'entrepreneurship'].includes(id))).toBe(true);
  });

  it('surfaces law or public service when a student loves debating rules and governance', () => {
    const profile = applyQuickRatings(
      { ...BASE_PROFILE, stream: 'humanities', subjects: ['History'] },
      { policy: 5, tech: 1 }
    );
    const top3 = rankCareers(profile)
      .slice(0, 3)
      .map((item) => item.career.id);
    expect(top3.some((id) => ['law', 'public-administration', 'defence-officer'].includes(id))).toBe(true);
  });

  it('preserves custom interests and infers ratings back from a saved profile', () => {
    const withCustom = applyQuickRatings(
      { ...BASE_PROFILE, interests: ['Custom Robotics Club'] },
      { creative: 5 }
    );
    expect(withCustom.interests).toContain('Custom Robotics Club');
    const inferred = inferQuickRatings(withCustom);
    expect(inferred.creative).toBe(5);
  });
});
