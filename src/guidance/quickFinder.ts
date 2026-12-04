import type { GuidanceProfile } from './types';

export interface QuickQuestion {
  id: string;
  prompt: string;
  interests: string[];
  strengths: string[];
}

export const RATING_LABELS: { value: number; short: string; label: string }[] = [
  { value: 1, short: '1', label: 'Not me' },
  { value: 2, short: '2', label: 'Little' },
  { value: 3, short: '3', label: 'Neutral' },
  { value: 4, short: '4', label: 'Like' },
  { value: 5, short: '5', label: 'Love it' },
];

export const QUICK_SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Accountancy',
  'Economics',
  'Computer Science',
  'History',
] as const;

export const QUICK_QUESTIONS: QuickQuestion[] = [
  {
    id: 'tech',
    prompt: 'Writing code, building apps, or solving tech and data puzzles',
    interests: ['Technology', 'Coding', 'Data analysis', 'Problem solving'],
    strengths: ['Logical reasoning', 'Analytical thinking'],
  },
  {
    id: 'science',
    prompt: 'Running science experiments, research, nature, or climate work',
    interests: ['Science', 'Research', 'Nature', 'Environment', 'Sustainability', 'Climate'],
    strengths: ['Curiosity', 'Observation', 'Analytical thinking'],
  },
  {
    id: 'health',
    prompt: 'Understanding biology, medicine, health, or caring for people and animals',
    interests: ['Healthcare', 'Helping people', 'Animals', 'Science'],
    strengths: ['Empathy', 'Attention to detail', 'Observation'],
  },
  {
    id: 'business',
    prompt: 'Managing money, business accounts, startups, or organizing teams',
    interests: ['finance', 'business', 'leadership', 'innovation', 'organising'],
    strengths: ['numeracy', 'planning', 'initiative', 'teamwork'],
  },
  {
    id: 'policy',
    prompt: 'Debating rules, law, public policy, governance, or defence service',
    interests: ['justice', 'debate', 'public service', 'Policy', 'Defence', 'Government'],
    strengths: ['critical thinking', 'reasoning', 'integrity', 'Discipline'],
  },
  {
    id: 'creative',
    prompt: 'Designing visuals, buildings, media, or writing stories',
    interests: ['design', 'art', 'creativity', 'writing', 'storytelling', 'buildings'],
    strengths: ['creativity', 'spatial reasoning', 'communication'],
  },
  {
    id: 'people',
    prompt: 'Teaching, mentoring, psychology, or understanding society and behaviour',
    interests: ['teaching', 'helping people', 'behaviour', 'society', 'learning'],
    strengths: ['empathy', 'patience', 'communication', 'observation'],
  },
  {
    id: 'hands-on',
    prompt: 'Hands-on technical trades, electronics, hospitality, travel, or aviation',
    interests: ['Hands-on work', 'Building things', 'Travel', 'Hospitality', 'Aviation', 'Logistics'],
    strengths: ['Practical skills', 'Organisation', 'Teamwork', 'Attention to detail'],
  },
];

const dedupe = (items: string[]): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item.trim());
  }
  return out;
};

const QUICK_INTEREST_KEYS = new Set(
  QUICK_QUESTIONS.flatMap((q) => q.interests.map((item) => item.toLowerCase()))
);
const QUICK_STRENGTH_KEYS = new Set(
  QUICK_QUESTIONS.flatMap((q) => q.strengths.map((item) => item.toLowerCase()))
);

/**
 * Maps 1–5 quick-finder ratings onto GuidanceProfile interests and strengths
 * while preserving any custom selections not controlled by the 8 quick questions.
 */
export function applyQuickRatings(
  base: GuidanceProfile,
  ratings: Record<string, number>
): GuidanceProfile {
  const customInterests = base.interests.filter(
    (item) => !QUICK_INTEREST_KEYS.has(item.toLowerCase())
  );
  const customStrengths = base.strengths.filter(
    (item) => !QUICK_STRENGTH_KEYS.has(item.toLowerCase())
  );

  const selectedInterests: string[] = [];
  const selectedStrengths: string[] = [];

  for (const question of QUICK_QUESTIONS) {
    const rating = ratings[question.id] ?? 0;
    if (rating >= 4) {
      selectedInterests.push(...question.interests);
      if (rating === 5) {
        selectedStrengths.push(...question.strengths);
      } else {
        selectedStrengths.push(...question.strengths.slice(0, 1));
      }
    }
  }

  return {
    ...base,
    interests: dedupe([...customInterests, ...selectedInterests]),
    strengths: dedupe([...customStrengths, ...selectedStrengths]),
  };
}

/**
 * Infers initial quick-finder ratings from an existing saved GuidanceProfile.
 */
export function inferQuickRatings(profile: GuidanceProfile): Record<string, number> {
  const interests = new Set(profile.interests.map((item) => item.toLowerCase()));
  const strengths = new Set(profile.strengths.map((item) => item.toLowerCase()));
  const ratings: Record<string, number> = {};

  for (const question of QUICK_QUESTIONS) {
    const interestHits = question.interests.filter((item) => interests.has(item.toLowerCase())).length;
    const strengthHits = question.strengths.filter((item) => strengths.has(item.toLowerCase())).length;
    if (interestHits >= 2 && strengthHits >= 2) {
      ratings[question.id] = 5;
    } else if (interestHits >= 1) {
      ratings[question.id] = 4;
    }
  }

  return ratings;
}
