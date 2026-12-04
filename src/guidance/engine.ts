import type { CareerDNA } from '../types/career';
import { CATALOG } from './catalog';
import { STAGES, STREAMS, freshGuidance } from './types';
import type { CareerEntry, EducationRoute, EducationStage, GuidanceProfile, Stream } from './types';

export type RouteStatus =
  | 'next-education'
  | 'direction-change'
  | 'missing-information'
  | 'partial-evidence'
  | 'exam-verification'
  | 'verification';

export interface RouteEvaluation {
  status: RouteStatus;
  label: string;
  reasons: string[];
}

export interface CareerRecommendation {
  career: CareerEntry;
  /** Transparent ordering points, not a percentage, aptitude measure or admission probability. */
  score: number;
  reasons: string[];
}

const ROUTE_LABELS: Record<RouteStatus, string> = {
  'next-education': 'Next educational step required',
  'direction-change': 'Check an alternative educational direction',
  'missing-information': 'Subject information needed',
  'partial-evidence': 'Some subject evidence; verify remaining requirements',
  'exam-verification': 'Exam and admission verification required',
  verification: 'Qualification and admission verification required',
};

const SUBJECT_ALIASES: Record<string, string> = {
  maths: 'mathematics',
  math: 'mathematics',
  mathematics: 'mathematics',
  accounts: 'accountancy',
  accounting: 'accountancy',
  'computer science': 'computer science',
  'computer studies': 'computer science',
  'business studies': 'business studies',
};

function normalize(value: string): string {
  const key = value.trim().toLowerCase().replace(/\s+/g, ' ');
  return SUBJECT_ALIASES[key] ?? key;
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = normalize(value);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** A slash / "or" denotes alternatives only within a single catalogue requirement. */
function matchesRequirement(subjects: Set<string>, requirement: string): boolean {
  return requirement.split(/\s*(?:\/|\||\bor\b)\s*/i).some((part) => subjects.has(normalize(part)));
}

function matches(declared: string[], requested: string[]): string[] {
  const values = new Set(unique(declared).map(normalize));
  return unique(requested).filter((value) => matchesRequirement(values, value));
}

/** Match explicit course requirements; never infer a subject from the stream name. */
export function compareSubjects(declared: string[], required: string[]) {
  const confirmed = matches(declared, required);
  return { confirmed, missing: unique(required).filter((subject) => !confirmed.includes(subject)) };
}

function inferLegacyStage(degree: string): EducationStage {
  const value = normalize(degree).replace(/\./g, '');
  if (/phd|doctoral|doctorate|research/.test(value)) return 'research';
  if (/^(mtech|msc|mcom|ma|mba|mca|med|llm)\b|postgraduate|masters?\b/.test(value)) return 'pg';
  if (/diploma|polytechnic/.test(value)) return 'diploma';
  if (/\biti\b|industrial training/.test(value)) return 'iti';
  if (
    /^(btech|be|bsc|bcom|ba|bba|bca|bed|bdes|barch|mbbs|bds|llb)\b|undergraduate|bachelors?\b/.test(
      value
    )
  )
    return 'ug';
  if (/working|professional|graduate/.test(value)) return 'working';
  if (/intermediate|class\s*(11|12|xi|xii)\b|10\s*\+\s*2/.test(value)) return 'intermediate';
  return 'class10';
}

function inferLegacyStream(branch: string): Stream {
  const value = normalize(branch).replace(/\s*\/\s*/g, '/');
  const streams: Record<string, Stream> = {
    pcm: 'pcm',
    mpc: 'pcm',
    'mpc/pcm': 'pcm',
    'pcm/mpc': 'pcm',
    pcb: 'pcb',
    bipc: 'pcb',
    'bipc/pcb': 'pcb',
    'pcb/bipc': 'pcb',
    mec: 'mec',
    cec: 'cec',
    hec: 'hec',
    commerce: 'commerce',
    humanities: 'humanities',
    arts: 'arts',
    vocational: 'vocational',
    'vocational/technical': 'vocational',
  };
  return streams[value] ?? 'undecided';
}

/**
 * Legacy degrees describe a stage, not completed credentials or school subjects.
 * Do not consult the old auto-selected PCM pathway or infer aptitude from skills.
 * Incomplete legacy onboarding had engineering defaults, so migrate it as undecided.
 */
export function getGuidance(
  dna: Pick<CareerDNA, 'academic' | 'interests'> & {
    guidance?: GuidanceProfile;
    onboardingCompleted?: boolean;
  }
): GuidanceProfile {
  if (dna.guidance) {
    return {
      ...dna.guidance,
      subjects: [...dna.guidance.subjects],
      strengths: [...dna.guidance.strengths],
      interests: [...dna.guidance.interests],
    };
  }
  if (dna.onboardingCompleted === false) return freshGuidance();
  return {
    ...freshGuidance(),
    stage: inferLegacyStage(dna.academic.degree),
    stream: inferLegacyStream(dna.academic.branch),
    interests: unique(dna.interests),
  };
}

// These stages share a general academic sequence. Diploma, ITI and employment
// are separate backgrounds, not automatically equivalent to Class 12 or a degree.
const ACADEMIC_SEQUENCE: Partial<Record<EducationStage, number>> = {
  class10: 0,
  intermediate: 1,
  ug: 2,
  pg: 3,
  research: 4,
};

function stageStatus(profile: GuidanceProfile, route: EducationRoute): RouteStatus | undefined {
  if (profile.stage === route.entryStage || route.entryStage === 'class10') return undefined;
  const current = ACADEMIC_SEQUENCE[profile.stage];
  const required = ACADEMIC_SEQUENCE[route.entryStage];
  if (current !== undefined && required !== undefined) {
    return current < required ? 'next-education' : undefined;
  }
  // All post-Class-10 specialisations remain explorable, but equivalence and
  // relevant diploma / trade / degree prerequisites require institution checks.
  return profile.stage === 'class10' ? 'next-education' : 'direction-change';
}

function durationReasons(profile: GuidanceProfile, route: EducationRoute): string[] {
  if (
    !(
      typeof profile.maxYears === 'number' &&
      Number.isFinite(profile.maxYears) &&
      profile.maxYears > 0
    )
  )
    return [];
  if (!(typeof route.years === 'number' && Number.isFinite(route.years) && route.years > 0)) {
    return [
      'Duration is not quantified for this route; verify its full timeline against your study-time limit.',
    ];
  }
  return route.years > profile.maxYears
    ? [
        `The listed route takes about ${route.duration}, beyond your ${profile.maxYears}-year study limit. Compare alternatives; prerequisites or bridging can add time.`,
      ]
    : [
        `The listed ${route.duration} route is within your ${profile.maxYears}-year study limit before any additional prerequisites; verify the full timeline.`,
      ];
}

/**
 * This checks catalogue evidence, never eligibility for admission. NTA explicitly
 * separates qualifying subjects, exams and institution-specific admission rules:
 * https://www.nta.ac.in/Engineeringexam. Current route.source is authoritative;
 * marks, completion, age, accreditation, category and equivalence are not stored.
 */
export function evaluateRoute(profile: GuidanceProfile, route: EducationRoute): RouteEvaluation {
  const { confirmed: subjectMatches, missing } = compareSubjects(profile.subjects, route.subjects);
  const stage = stageStatus(profile, route);
  const reasons = [
    `Your declared stage is ${STAGES[profile.stage]}; this route starts from ${STAGES[route.entryStage]}. A stage label does not confirm qualification completion.`,
    `${STREAMS[profile.stream]} informs planning, but does not prove individual subjects or permanently restrict career exploration.`,
  ];
  if (stage === 'next-education') {
    reasons.push(
      `Plan the prerequisite educational step toward ${STAGES[route.entryStage]} before this route; confirm the required qualification with the provider.`
    );
  } else if (stage === 'direction-change') {
    reasons.push(
      'Check the relevant qualification, recognised equivalence or a bridging / alternative route. Diploma, ITI and work experience are not automatically interchangeable with academic degrees.'
    );
  }
  if (subjectMatches.length)
    reasons.push(
      `Declared subject evidence: ${subjectMatches.join(', ')}. This is self-reported, not a verified transcript.`
    );
  if (missing.length) {
    reasons.push(
      `Subjects not yet confirmed: ${missing.join(', ')}. Add your actual subjects; if not studied, ask the provider about recognised additional-subject or alternative routes.`
    );
  } else if (!route.subjects.length) {
    reasons.push(
      'The catalogue lists no specific school-subject filter for this route; this is not a claim of unrestricted admission.'
    );
  }
  if (route.entryStage === 'ug' || route.entryStage === 'pg' || route.entryStage === 'research') {
    reasons.push(
      'Verify that your completed prior degree and discipline meet the course-specific prerequisites; school subjects alone cannot establish this.'
    );
  }
  if (route.exams.length)
    reasons.push(
      `Entrance / selection checks: ${route.exams.join('; ')}. Check which apply, current rules and results; no exam pass is assumed.`
    );
  if (route.regulated)
    reasons.push(
      'This is a regulated pathway: verify recognised qualifications, registration and professional practice requirements. Alternative careers or short courses do not confer the same licence.'
    );
  reasons.push(
    `Verify qualification completion, marks, age where applicable and current admission rules using ${route.source.title}. Admission is not confirmed.`
  );
  reasons.push(...durationReasons(profile, route));
  if (profile.budget === 'cost-sensitive') {
    reasons.push(
      'Compare official total costs, public / local options, scholarships and living expenses before choosing. No fee or funding availability is assumed.'
    );
  } else if (profile.budget === 'flexible') {
    reasons.push(
      'A flexible budget does not establish affordability; verify official tuition, living costs and funding terms.'
    );
  }
  const status: RouteStatus =
    stage ??
    (missing.length
      ? subjectMatches.length
        ? 'partial-evidence'
        : 'missing-information'
      : route.exams.length
        ? 'exam-verification'
        : 'verification');
  return { status, label: ROUTE_LABELS[status], reasons };
}

/**
 * Ordering policy: up to three interest matches (3 points each), strength matches
 * (2 each), and subject matches (1 each). At most 2 route-planning points and
 * +/-1 duration point. These small integer weights express product priorities,
 * not a validated psychometric assessment. Budget cannot rank costs without data.
 * All careers remain visible, and route counts cannot inflate the ranking.
 */
export function rankCareers(profile: GuidanceProfile): CareerRecommendation[] {
  return CATALOG.map((career) => {
    const interests = matches(profile.interests, career.interests);
    const strengths = matches(profile.strengths, career.strengths);
    const subjects = matches(profile.subjects, career.subjects);
    let score =
      Math.min(interests.length, 3) * 3 +
      Math.min(strengths.length, 3) * 2 +
      Math.min(subjects.length, 3);
    const reasons: string[] = [];
    if (interests.length)
      reasons.push(
        `Interest matches: ${interests.join(', ')} (3 ordering points each, up to 3 matches).`
      );
    if (strengths.length)
      reasons.push(
        `Self-reported strength matches: ${strengths.join(', ')} (2 ordering points each, up to 3 matches); not an aptitude test.`
      );
    if (subjects.length)
      reasons.push(
        `Relevant declared subjects: ${subjects.join(', ')} (1 ordering point each, up to 3 matches); admission requirements are checked separately.`
      );
    if (!interests.length && !strengths.length && !subjects.length)
      reasons.push(
        'An exploration option, not a demonstrated personal match. Add interests, strengths and actual subjects to improve ordering.'
      );

    const evaluated = career.routes.map((route) => ({
      route,
      result: evaluateRoute(profile, route),
    }));
    const routePoints = evaluated.map(({ result }) =>
      result.status === 'exam-verification' || result.status === 'verification'
        ? 2
        : result.status === 'partial-evidence'
          ? 1
          : 0
    );
    const bestPoints = Math.max(0, ...routePoints);
    score += bestPoints;
    reasons.push(
      bestPoints
        ? `At least one route has ${bestPoints === 2 ? 'no unconfirmed listed subject requirements' : 'partial subject evidence'} (${bestPoints} route-planning points). Qualification, exams and provider checks still apply.`
        : `Check prerequisite education or missing evidence for the listed routes from ${STAGES[profile.stage]}. No career has been excluded.`
    );

    const limit = profile.maxYears;
    if (typeof limit === 'number' && Number.isFinite(limit) && limit > 0) {
      const comparable = career.routes.filter(
        (route) =>
          typeof route.years === 'number' && Number.isFinite(route.years) && route.years > 0
      );
      const withinLimit = comparable.some((route) => route.years! <= limit);
      if (withinLimit) {
        score += 1;
        reasons.push(
          'At least one listed route duration fits your study-time limit (+1 planning point), before additional prerequisites. Check its qualification and full timeline.'
        );
      } else if (comparable.length === career.routes.length && comparable.length > 0) {
        score -= 1;
        reasons.push(
          'All listed route durations exceed your study-time limit (−1 planning point); consider a longer horizon or another career.'
        );
      } else {
        reasons.push(
          'Some route durations are unquantified; no duration advantage or penalty is assumed.'
        );
      }
    }
    if (profile.budget === 'cost-sensitive')
      reasons.push(
        'Cost-sensitive planning: compare official fees, scholarships and living costs for each route. Ranking does not assume any route is cheaper.'
      );
    if (profile.budget === 'flexible')
      reasons.push(
        'Verify total costs even with a flexible budget; no cost-based ordering is possible from this catalogue.'
      );
    reasons.push(
      `${STREAMS[profile.stream]} is context, not a stream lockout. Ordering points are not fit percentages, admission probabilities or employment predictions.`
    );
    return { career, score, reasons };
  }).sort(
    (a, b) =>
      b.score - a.score ||
      a.career.title.localeCompare(b.career.title, 'en') ||
      a.career.id.localeCompare(b.career.id, 'en')
  );
}
