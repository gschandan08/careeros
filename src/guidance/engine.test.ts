import { beforeAll, describe, expect, it, vi } from 'vitest';
import { CATALOG } from './catalog';
import { evaluateRoute, getGuidance, rankCareers } from './engine';
import { STAGES, STREAMS, freshGuidance } from './types';
import type { EducationRoute, EducationStage, GuidanceProfile, Stream } from './types';

// Unit evidence checks do not need the catalogue. Ranking tests below explicitly
// load the actual source catalogue, so they cannot pass against a fake dataset.
vi.mock('./catalog', () => ({ CATALOG: [] }));

const engineeringRoute: EducationRoute = {
  id: 'test-engineering',
  title: 'Engineering degree route',
  qualification: 'B.E. / B.Tech',
  entryStage: 'intermediate',
  subjects: [
    'Physics',
    'Mathematics',
    'Chemistry / Biology / Biotechnology / Technical Vocational',
  ],
  exams: ['Applicable engineering entrance examination'],
  duration: '4 years',
  years: 4,
  steps: [
    'Verify qualifying examination and subject requirements',
    'Check applicable entrance and institution rules',
  ],
  source: {
    title: 'NTA engineering examination guidance',
    url: 'https://www.nta.ac.in/Engineeringexam',
  },
};

function profile(overrides: Partial<GuidanceProfile> = {}): GuidanceProfile {
  return { ...freshGuidance(), ...overrides };
}

function text(result: { reasons: string[] }): string {
  return result.reasons.join(' ');
}

const personas: { name: string; profile: GuidanceProfile }[] = [
  { name: 'Class 10 student exploring without a stream', profile: profile() },
  {
    name: 'PCM student interested in engineering',
    profile: profile({
      stage: 'intermediate',
      stream: 'pcm',
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      interests: ['Technology'],
      strengths: ['Problem solving'],
    }),
  },
  {
    name: 'PCB student interested in healthcare',
    profile: profile({
      stage: 'intermediate',
      stream: 'pcb',
      subjects: ['Physics', 'Chemistry', 'Biology', 'English'],
      interests: ['Healthcare'],
      strengths: ['Empathy'],
    }),
  },
  {
    name: 'MEC student interested in finance',
    profile: profile({
      stage: 'intermediate',
      stream: 'mec',
      subjects: ['Mathematics', 'Economics', 'Commerce'],
      interests: ['Finance'],
    }),
  },
  {
    name: 'CEC student interested in business',
    profile: profile({
      stage: 'intermediate',
      stream: 'cec',
      subjects: ['Civics', 'Economics', 'Commerce'],
      interests: ['Business'],
    }),
  },
  {
    name: 'HEC student interested in public service',
    profile: profile({
      stage: 'intermediate',
      stream: 'hec',
      subjects: ['History', 'Economics', 'Civics'],
      interests: ['Public service'],
    }),
  },
  {
    name: 'Commerce student interested in accounting',
    profile: profile({
      stage: 'intermediate',
      stream: 'commerce',
      subjects: ['Accountancy', 'Business Studies', 'Economics'],
      interests: ['Finance'],
      budget: 'cost-sensitive',
    }),
  },
  {
    name: 'Humanities student exploring law',
    profile: profile({
      stage: 'intermediate',
      stream: 'humanities',
      subjects: ['History', 'Political Science', 'English'],
      interests: ['Law'],
      strengths: ['Communication'],
    }),
  },
  {
    name: 'Arts student exploring design',
    profile: profile({
      stage: 'intermediate',
      stream: 'arts',
      subjects: ['Fine Arts', 'English'],
      interests: ['Design'],
      strengths: ['Creativity'],
    }),
  },
  {
    name: 'Diploma student considering further study',
    profile: profile({
      stage: 'diploma',
      stream: 'vocational',
      subjects: ['Mathematics', 'Engineering Drawing'],
      interests: ['Technology'],
      maxYears: 3,
    }),
  },
  {
    name: 'ITI student exploring skilled trades',
    profile: profile({
      stage: 'iti',
      stream: 'vocational',
      subjects: ['Electrical Practice'],
      interests: ['Hands-on work'],
      maxYears: 2,
    }),
  },
  {
    name: 'Undergraduate considering another field',
    profile: profile({
      stage: 'ug',
      stream: 'other',
      subjects: ['Statistics'],
      interests: ['Research'],
    }),
  },
  {
    name: 'Postgraduate interested in research',
    profile: profile({
      stage: 'pg',
      stream: 'other',
      subjects: ['Biology'],
      interests: ['Research'],
    }),
  },
  {
    name: 'Doctoral student exploring practice',
    profile: profile({
      stage: 'research',
      stream: 'other',
      subjects: ['Chemistry'],
      interests: ['Science'],
    }),
  },
  {
    name: 'Working professional retraining',
    profile: profile({
      stage: 'working',
      stream: 'other',
      interests: ['Entrepreneurship'],
      budget: 'flexible',
      maxYears: 2,
    }),
  },
];

describe('conservative legacy guidance migration', () => {
  it('preserves an explicit profile without deriving anything from legacy engineering defaults', () => {
    const guidance = profile({
      stage: 'class10',
      stream: 'arts',
      subjects: ['Fine Arts'],
      interests: ['Design'],
      strengths: ['Creativity'],
      maxYears: 3,
      budget: 'cost-sensitive',
    });
    const dna = {
      academic: {
        degree: 'B.Tech',
        branch: 'CSE',
        year: 'Second year',
        cgpa: 7.5,
        institution: '',
      },
      interests: ['Backend Development'],
      guidance,
    };
    const actual = getGuidance(dna);
    expect(actual).toEqual(guidance);
    expect(actual).not.toBe(guidance);
    actual.subjects.push('English');
    expect(guidance.subjects).toEqual(['Fine Arts']);
  });

  it.each([
    ['Class 10', 'class10'],
    ['Intermediate', 'intermediate'],
    ['Polytechnic Diploma', 'diploma'],
    ['ITI', 'iti'],
    ['B.Tech', 'ug'],
    ['B.Com', 'ug'],
    ['MBBS', 'ug'],
    ['M.Tech', 'pg'],
    ['MBA', 'pg'],
    ['PhD', 'research'],
    ['Working professional', 'working'],
    ['Unknown', 'class10'],
  ] as [string, EducationStage][])(
    'maps an explicit legacy %s stage, without asserting completed credentials',
    (degree, stage) => {
      const actual = getGuidance({
        academic: { degree, branch: 'CSE', year: '', cgpa: 0, institution: '' },
        interests: ['AI'],
      });
      expect(actual.stage).toBe(stage);
      expect(actual.stream).toBe('undecided');
      expect(actual.subjects).toEqual([]);
      expect(actual.strengths).toEqual([]);
      expect(actual.budget).toBe('unspecified');
      expect(actual.maxYears).toBeUndefined();
      expect(actual.interests).toEqual(['AI']);
    }
  );

  it('does not convert an explicit legacy stream into subject proof', () => {
    const actual = getGuidance({
      academic: { degree: 'Intermediate', branch: 'BiPC', year: '', cgpa: 0, institution: '' },
      interests: [],
    });
    expect(actual.stream).toBe('pcb');
    expect(actual.subjects).toEqual([]);
  });

  it('does not migrate incomplete legacy onboarding engineering defaults into asserted student facts', () => {
    expect(
      getGuidance({
        onboardingCompleted: false,
        academic: {
          degree: 'B.Tech',
          branch: 'CSE',
          year: 'Second year',
          cgpa: 7.5,
          institution: '',
        },
        interests: ['Backend Development'],
      })
    ).toEqual(freshGuidance());
  });
});

describe('route evidence evaluation', () => {
  it('starts a Class 10 learner with the next educational direction, not admission', () => {
    const result = evaluateRoute(profile(), engineeringRoute);
    expect(result.status).toBe('next-education');
    expect(text(result)).toContain('Plan the prerequisite educational step');
    expect(text(result)).toContain('Admission is not confirmed');
  });

  it.each(Object.keys(STREAMS) as Stream[])(
    '%s never serves as school-subject evidence',
    (stream) => {
      const result = evaluateRoute(profile({ stage: 'intermediate', stream }), engineeringRoute);
      expect(result.status).toBe('missing-information');
      expect(text(result)).toContain(STREAMS[stream]);
      expect(text(result)).toContain('Subjects not yet confirmed');
    }
  );

  it('recognises partial evidence and suggests verification or further qualification, not a permanent lockout', () => {
    const result = evaluateRoute(
      profile({
        stage: 'intermediate',
        stream: 'pcb',
        subjects: ['Physics', 'Chemistry', 'Biology'],
      }),
      engineeringRoute
    );
    expect(result.status).toBe('partial-evidence');
    expect(text(result)).toContain('Subjects not yet confirmed: Mathematics');
    expect(text(result)).toContain('additional-subject or alternative routes');
  });

  it('supports subject aliases, case and explicitly listed alternatives but assumes no entrance pass', () => {
    const result = evaluateRoute(
      profile({
        stage: 'intermediate',
        stream: 'other',
        subjects: [' physics ', 'MATHS', 'Biotechnology'],
      }),
      engineeringRoute
    );
    expect(result.status).toBe('exam-verification');
    expect(text(result)).toContain('not a verified transcript');
    expect(text(result)).toContain('no exam pass is assumed');
    expect(text(result)).toContain('Admission is not confirmed');
    expect(text(result)).not.toContain('Subjects not yet confirmed');
  });

  it.each(['diploma', 'iti', 'working'] as EducationStage[])(
    'does not assume %s is equivalent to intermediate',
    (stage) => {
      const result = evaluateRoute(
        profile({ stage, subjects: ['Physics', 'Mathematics', 'Chemistry'] }),
        engineeringRoute
      );
      expect(result.status).toBe('direction-change');
      expect(text(result)).toContain('not automatically interchangeable');
    }
  );

  it('permits an explicit diploma-entry alternative while still checking the actual diploma', () => {
    const alternative = {
      ...engineeringRoute,
      id: 'test-diploma-entry',
      entryStage: 'diploma' as const,
      subjects: [],
      exams: ['Provider-specific lateral-entry selection'],
      duration: 'Provider-specific; verify',
      years: undefined,
    };
    const result = evaluateRoute(profile({ stage: 'diploma', maxYears: 3 }), alternative);
    expect(result.status).toBe('exam-verification');
    expect(text(result)).toContain('qualification completion');
    expect(text(result)).toContain('not quantified');
  });

  it('keeps postgraduate degree prerequisites distinct from school subjects and current UG enrolment', () => {
    const postgraduate = {
      ...engineeringRoute,
      entryStage: 'ug' as const,
      subjects: ['Mathematics'],
      exams: [],
    };
    const result = evaluateRoute(profile({ stage: 'ug', subjects: ['Mathematics'] }), postgraduate);
    expect(result.status).toBe('verification');
    expect(text(result)).toContain('completed prior degree and discipline');
    expect(text(result)).toContain('does not confirm qualification completion');
    expect(
      evaluateRoute(profile({ stage: 'intermediate', subjects: ['Mathematics'] }), postgraduate)
        .status
    ).toBe('next-education');
  });

  it('does not treat a higher degree as proof of missing foundational subjects', () => {
    expect(evaluateRoute(profile({ stage: 'pg', subjects: [] }), engineeringRoute).status).toBe(
      'missing-information'
    );
  });

  it('requires verification for subject-open routes, and preserves regulated scope distinctions', () => {
    const result = evaluateRoute(profile({ stage: 'intermediate' }), {
      ...engineeringRoute,
      subjects: [],
      exams: [],
      regulated: true,
    });
    expect(result.status).toBe('verification');
    expect(text(result)).toContain('not a claim of unrestricted admission');
    expect(text(result)).toContain('do not confer the same licence');
  });

  it('explains both duration constraints and qualitative budget without changing academic status', () => {
    const input = profile({
      stage: 'intermediate',
      subjects: ['Physics', 'Mathematics', 'Chemistry'],
      maxYears: 2,
      budget: 'cost-sensitive',
    });
    const result = evaluateRoute(input, engineeringRoute);
    expect(result.status).toBe('exam-verification');
    expect(text(result)).toContain('beyond your 2-year study limit');
    expect(text(result)).toContain('No fee or funding availability is assumed');
    expect(text(result)).not.toMatch(/₹|Rs\.|guaranteed/i);
    const withinLimit = evaluateRoute({ ...input, maxYears: 4 }, engineeringRoute);
    expect(text(withinLimit)).toContain('before any additional prerequisites');
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'ignores invalid duration limit %s rather than inventing a timeline',
    (maxYears) => {
      expect(text(evaluateRoute(profile({ maxYears }), engineeringRoute))).not.toContain(
        'study limit'
      );
    }
  );

  it('does not mutate profiles or route catalogue entries', () => {
    const input = profile({ subjects: ['Physics', 'Physics'], interests: ['Science'] });
    const before = JSON.stringify({ input, engineeringRoute });
    evaluateRoute(input, engineeringRoute);
    expect(JSON.stringify({ input, engineeringRoute })).toBe(before);
  });
});

describe('stream-independent catalogue ordering', () => {
  beforeAll(async () => {
    const actual = await vi.importActual<typeof import('./catalog')>('./catalog');
    CATALOG.splice(0, CATALOG.length, ...actual.CATALOG);
  });

  it.each(personas)(
    'keeps every career and useful alternatives available to $name',
    ({ profile: input }) => {
      const result = rankCareers(input);
      expect(result).toHaveLength(CATALOG.length);
      expect(new Set(result.map(({ career }) => career.id)).size).toBe(CATALOG.length);
      for (const recommendation of result) {
        expect(Number.isInteger(recommendation.score)).toBe(true);
        expect(recommendation.reasons.length).toBeGreaterThan(1);
        expect(recommendation.career.routes.length).toBeGreaterThanOrEqual(2);
        expect(text(recommendation)).toContain('not fit percentages');
        for (const route of recommendation.career.routes) {
          const assessment = evaluateRoute(input, route);
          expect(assessment.label).toBeTruthy();
          expect(text(assessment)).toContain(STAGES[input.stage]);
          expect(text(assessment)).toContain('Admission is not confirmed');
        }
      }
    }
  );

  it.each([
    {
      name: 'PCB healthcare',
      expected: 'physician',
      input: profile({
        stage: 'intermediate',
        stream: 'pcb',
        subjects: ['Biology', 'Chemistry', 'Physics', 'English'],
        interests: ['Healthcare', 'Helping people', 'Science'],
        strengths: ['Empathy', 'Attention to detail', 'Communication'],
      }),
    },
    {
      name: 'Commerce accounting',
      expected: 'accounting',
      input: profile({
        stage: 'intermediate',
        stream: 'commerce',
        subjects: ['Accountancy', 'Economics', 'Business Studies'],
        interests: ['Finance', 'Business', 'Analysis'],
        strengths: ['Numeracy', 'Attention to detail', 'Integrity'],
      }),
    },
    {
      name: 'Humanities legal services',
      expected: 'law',
      input: profile({
        stage: 'intermediate',
        stream: 'humanities',
        subjects: ['History', 'Political Science', 'English'],
        interests: ['Justice', 'Debate', 'Reading'],
        strengths: ['Critical thinking', 'Communication', 'Integrity'],
      }),
    },
    {
      name: 'Arts design',
      expected: 'design',
      input: profile({
        stage: 'intermediate',
        stream: 'arts',
        subjects: ['Fine Arts', 'English'],
        interests: ['Design', 'Art', 'Innovation'],
        strengths: ['Creativity', 'Observation', 'Spatial reasoning'],
      }),
    },
  ])(
    'uses personal evidence to surface $name rather than defaulting to engineering',
    ({ expected, input }) => {
      const ranked = rankCareers(input);
      expect(ranked.slice(0, 3).map((entry) => entry.career.id)).toContain(expected);
      const preferred = ranked.find((entry) => entry.career.id === expected)!;
      expect(text(preferred)).toContain('Interest matches');
      expect(text(preferred)).toContain('Self-reported strength matches');
      expect(text(preferred)).toContain('Relevant declared subjects');
    }
  );

  it('does not lock or change ordering based on stream labels alone', () => {
    const baseline = rankCareers(profile({ stage: 'intermediate' })).map(({ career, score }) => [
      career.id,
      score,
    ]);
    for (const stream of Object.keys(STREAMS) as Stream[]) {
      expect(
        rankCareers(profile({ stage: 'intermediate', stream })).map(({ career, score }) => [
          career.id,
          score,
        ])
      ).toEqual(baseline);
    }
  });

  it('is deterministic, non-mutating and gives missing-information exploration explanations', () => {
    const input = profile();
    const before = JSON.stringify({ input, catalogue: CATALOG });
    expect(rankCareers(input)).toEqual(rankCareers(input));
    expect(JSON.stringify({ input, catalogue: CATALOG })).toBe(before);
    expect(rankCareers(input).every((result) => text(result).includes('exploration option'))).toBe(
      true
    );
  });

  it('adds explainable personal evidence for each actual catalogue career without counting duplicate answers', () => {
    expect(CATALOG.length).toBeGreaterThan(0);
    for (const career of CATALOG) {
      const neutral = rankCareers(profile()).find((entry) => entry.career.id === career.id)!;
      const input = profile({
        interests: career.interests,
        strengths: career.strengths,
        subjects: career.subjects,
      });
      const matched = rankCareers(input).find((entry) => entry.career.id === career.id)!;
      const duplicated = rankCareers({
        ...input,
        interests: [...input.interests, ...input.interests],
        strengths: [...input.strengths, ...input.strengths],
        subjects: [...input.subjects, ...input.subjects],
      }).find((entry) => entry.career.id === career.id)!;
      expect(matched.score).toBeGreaterThanOrEqual(neutral.score);
      expect(duplicated.score).toBe(matched.score);
      if (career.interests.length) expect(text(matched)).toContain('Interest matches');
      if (career.strengths.length)
        expect(text(matched)).toContain('Self-reported strength matches');
    }
  });

  it('never invents cost-based rankings, but carries budget into route planning', () => {
    const baseline = rankCareers(profile()).map(({ career, score }) => [career.id, score]);
    for (const budget of ['cost-sensitive', 'flexible'] as const) {
      const result = rankCareers(profile({ budget }));
      expect(result.map(({ career, score }) => [career.id, score])).toEqual(baseline);
      expect(result.every((entry) => /cost|fees/.test(text(entry)))).toBe(true);
    }
  });

  it('uses only listed duration values, keeps over-limit careers visible and never compresses qualifications', () => {
    const unlimited = rankCareers(profile());
    const limited = rankCareers(profile({ maxYears: 1 }));
    expect(limited).toHaveLength(unlimited.length);
    for (const result of limited) {
      const base = unlimited.find((entry) => entry.career.id === result.career.id)!;
      expect(Math.abs(result.score - base.score)).toBeLessThanOrEqual(1);
      if (result.career.routes.every((route) => route.years !== undefined && route.years > 1)) {
        expect(result.score).toBe(base.score - 1);
        expect(text(result)).toContain('exceed your study-time limit');
      }
    }
  });
});
