import type { RoadmapMilestone } from '../types/career';
import { evaluateRoute } from './engine';
import type { CareerEntry, GuidanceProfile } from './types';
import { STAGES } from './types';

const STAGE_PREPARATION: Record<GuidanceProfile['stage'], { title: string; task: string }> = {
  class10: {
    title: 'Compare post-Class 10 study choices',
    task: 'Compare intermediate subject combinations, diploma and vocational options against the route requirements. Discuss choices with a teacher or counsellor before choosing a stream; do not assume Class 10 alone qualifies you for degree entry.',
  },
  intermediate: {
    title: 'Map current subjects to the next qualification',
    task: 'Record your current subjects and completion status. Compare programme prerequisites and identify any missing subject or qualification before planning applications.',
  },
  diploma: {
    title: 'Verify diploma progression and practical experience',
    task: 'Check whether your exact diploma and awarding institution are accepted for the chosen route. Verify any lateral-entry rules individually; a diploma does not automatically guarantee advanced entry.',
  },
  iti: {
    title: 'Compare apprenticeship and further-study transitions',
    task: 'Record your trade and certificate status. Verify apprenticeship entry and any bridge or further-study requirements with the relevant provider; ITI is not automatically equivalent to intermediate or a degree.',
  },
  ug: {
    title: 'Audit undergraduate progress and next-step options',
    task: 'Record your degree discipline, completed coursework and remaining requirements. Compare placements, postgraduate study and career-change prerequisites without assuming your current degree qualifies you for every route.',
  },
  pg: {
    title: 'Map postgraduate expertise to practice or research',
    task: 'Audit your discipline, research methods and qualifications. Compare supervised practice, specialist work and research entry; check whether a new field requires a different foundational qualification.',
  },
  research: {
    title: 'Plan a research or professional transition',
    task: 'Map your research evidence and transferable skills to this field. Discuss research, teaching and industry options with a supervisor; verify any regulated professional qualification separately.',
  },
  working: {
    title: 'Audit transferable experience and retraining needs',
    task: 'Document your existing qualifications and work evidence. Compare part-time retraining, recognised study and experience-based options where available; employment experience does not replace regulated entry requirements.',
  },
};

/** Preparation effort is not the duration of a degree, licence or admission process.
 * IDs are deterministic and scoped to the career, route and starting stage so
 * saved progress cannot be misattributed to a different qualification pathway.
 */
export function createGoalMilestones(
  career: CareerEntry,
  profile: GuidanceProfile,
  routeId?: string
): RoadmapMilestone[] {
  const route = career.routes.find((item) => item.id === routeId) ?? career.routes[0];
  if (!route) return [];
  const assessment = evaluateRoute(profile, route);
  const stage = STAGE_PREPARATION[profile.stage];
  const prefix = `goal-${career.id}-${route.id}-${profile.stage}`;
  const milestone = (
    key: string,
    phase: RoadmapMilestone['phase'],
    title: string,
    description: string,
    targetWeek: string,
    estimatedHours: number,
    linkedSkills: string[] = []
  ): RoadmapMilestone => ({
    id: `${prefix}-${key}`,
    trackId: career.id,
    phase,
    title,
    description,
    targetWeek,
    estimatedHours,
    status: 'pending',
    linkedSkills,
    isCustom: false,
  });

  const result: RoadmapMilestone[] = [
    milestone(
      'choices',
      'Foundation',
      stage.title,
      `${stage.task} Compare alternatives: ${career.routes.map((item) => `${item.title} (${item.duration})`).join('; ')}. Done when: save a comparison of qualification, subject requirements, time, costs to verify and your preferred route.`,
      'Preparation · first 1–2 weeks',
      4
    ),
    milestone(
      'requirements',
      'Foundation',
      `Verify requirements for ${route.title}`,
      `Starting stage: ${STAGES[profile.stage]}; route entry stage: ${STAGES[route.entryStage]}. Qualification: ${route.qualification}. Subjects to verify: ${route.subjects.join(', ') || 'provider-specific requirements'}. Guidance: ${assessment.label}. ${assessment.reasons.join(' ')} Verify current institution and regulator rules at ${route.source.title}: ${route.source.url}. ${route.regulated ? 'Check recognised training, registration and permitted scope of practice; an alternative route is not a licence-equivalent qualification. ' : ''}Done when: keep an eligibility checklist with evidence and unresolved questions.`,
      'Preparation · before applications',
      4
    ),
  ];

  if (route.exams.length > 0) {
    result.push(
      milestone(
        'exams',
        'Foundation',
        'Build an entrance or selection preparation plan',
        `Relevant selection processes to verify: ${route.exams.join('; ')}. Check which applies to your institution, current syllabus, subject eligibility and official application cycle at ${route.source.url}. Take a diagnostic practice task and schedule weekly revision. Done when: save the verified syllabus, preparation plan and any official dates you have checked. This planning task is not the full exam preparation period or an admission guarantee.`,
        'Before the verified selection cycle',
        6,
        route.subjects
      )
    );
  }

  result.push(
    milestone(
      'qualification',
      'Core Practice',
      `Plan the full ${route.qualification} pathway`,
      `Route duration: ${route.duration}. Sequence: ${route.steps.join(' → ')}. Complete missing prerequisites first and follow the institution's full study, assessment and required practical-training schedule. ${profile.maxYears !== undefined && route.years !== undefined && route.years > profile.maxYears ? 'This route exceeds your stated education-duration preference; compare alternatives rather than compressing the qualification. ' : ''}${profile.budget === 'cost-sensitive' ? 'Compare verified tuition, living and equipment costs and official scholarship eligibility before committing. ' : 'Check actual fees and funding with providers before committing. '}Done when: document the long-term qualification plan and the next academic checkpoint. The hours below estimate planning only, not completing the qualification.`,
      `Education horizon · ${route.duration}`,
      3
    ),
    milestone(
      'practice',
      'Core Practice',
      `Start core practice for ${career.title}`,
      `Choose one beginner-appropriate topic from ${career.skills.join(', ')}. Use ${career.resource.title}: ${career.resource.url}. Complete a small exercise and ask a teacher, mentor or practitioner for feedback. Done when: keep your exercise, feedback and next improvement. These sessions supplement formal study; they do not confer a professional qualification.`,
      'Practice · next 2–4 weeks, alongside study',
      8,
      career.skills.slice(0, 3)
    ),
    milestone(
      'project',
      'Projects & Proof',
      career.project.title,
      `${career.project.task} Deliverable: ${career.project.deliverable}. Scope the work to your current stage and use supervision where needed. Use public or consented information, protect personal data and do not carry out restricted professional services without authorisation. Done when: save the deliverable and a short reflection on feedback.`,
      'Exploration project · after initial practice',
      12,
      career.skills.slice(0, 3)
    ),
    milestone(
      'opportunities',
      'Internship Readiness',
      'Verify a suitable learning or experience opportunity',
      `Explore ${profile.stage === 'class10' || profile.stage === 'intermediate' ? 'age-appropriate workshops, school activities, scholarships or supervised observation' : 'workshops, scholarships, supervised experience, apprenticeships or internships'} relevant to ${career.domain}. Sectors to investigate: ${career.sectors.join(', ')}. Check the official provider, age and qualification requirements, safety, fees and any deadline before saving or applying. Done when: record one verified opportunity or document why none currently fits. No vacancy, scholarship or admission is promised.`,
      'After eligibility and safety checks',
      3
    ),
    milestone(
      'review',
      'Internship Readiness',
      'Review evidence and the next education checkpoint',
      `Review your comparison, qualification checklist, practice and project evidence with a mentor. Possible progression to investigate: ${career.progression}. Reassess your interests, study budget and chosen route; keep completed work when changing goals. Done when: choose the next realistic academic or professional checkpoint, not a guaranteed employment date.`,
      'Review after the first practice cycle; repeat each term',
      2
    )
  );
  return result;
}
