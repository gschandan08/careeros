import type {
  CareerTrack,
  InterviewPrepQuestion,
  LearningModule,
  ProjectIdeaTemplate,
  RoadmapMilestone,
} from '../types/career';
import type { CareerEntry } from './types';

export const EXPLORING = 'exploring';
export const exploringTrack: CareerTrack = {
  id: EXPLORING,
  title: 'Exploring career options',
  tagline: 'Compare before committing',
  description: 'Use small, reversible experiments to choose a direction.',
  demandNote: 'No career selected yet.',
  requiredSkills: [{ name: 'Comparing sources', targetProficiency: 60, weight: 1 }],
  coreOutcomes: ['Compare two routes using official information'],
  idealForInterests: [],
};
export function asTrack(career: CareerEntry): CareerTrack {
  return {
    id: career.id,
    title: career.title,
    tagline: career.domain,
    description: career.description,
    demandNote: career.progression,
    idealForInterests: career.interests,
    coreOutcomes: [career.project.deliverable],
    requiredSkills: career.skills.map((name) => ({
      name,
      targetProficiency: 65,
      weight: 1 / career.skills.length,
    })),
  };
}
export function asProject(career: CareerEntry): ProjectIdeaTemplate {
  return {
    id: `idea-${career.id}`,
    trackId: career.id,
    title: career.project.title,
    description: career.project.task,
    deliverables: [career.project.deliverable],
    skills: career.skills.slice(0, 3),
    complexity: 'Beginner',
    estimatedHours: 4,
  };
}
export function asInterview(career: CareerEntry): InterviewPrepQuestion {
  return {
    id: `interview-${career.id}-proof`,
    trackId: career.id,
    category: 'System & Project',
    question: `How did you use ${career.skills[0]} in your ${career.project.title.toLowerCase()}?`,
    tip: `Describe your own decision, the evidence in ${career.project.deliverable}, and one change you would make.`,
  };
}
export function careerModules(career?: CareerEntry): LearningModule[] {
  if (!career)
    return [
      {
        id: 'learn-exploring',
        title: 'Compare two education routes',
        skillName: 'Comparing sources',
        category: 'Professional Practice',
        priority: 'Core',
        estimatedHours: 2,
        completedHours: 0,
        status: 'Not Started',
        summary:
          'Compare a route you know with one outside your stream. Keep the original sources.',
        topics: [
          'Check the official prospectus',
          'Note one prerequisite and one question',
          'Record your preferred next step',
        ],
      },
    ];
  return career.skills.map((name, index) => ({
    id: `learn-${career.id}-${index}`,
    title: `Practise ${name}`,
    skillName: name,
    category: 'Professional Practice',
    priority: index === 0 ? 'Core' : 'Recommended',
    estimatedHours: 3,
    completedHours: 0,
    status: 'Not Started',
    summary: `Use ${name} in this exercise: ${career.project.task}`,
    topics: [
      `Consult ${career.resource.title}`,
      `Annotate one example of ${name}`,
      `Save evidence: ${career.project.deliverable}`,
    ],
  }));
}
export function explorationMilestones(): RoadmapMilestone[] {
  return [
    {
      id: 'explore-shortlist',
      trackId: EXPLORING,
      title: 'Make a two-career shortlist',
      phase: 'Foundation',
      description:
        'Record your interests, compare two pathways in Discover and check one official source for each.',
      status: 'pending',
      estimatedHours: 2,
      targetWeek: 'This week',
      linkedSkills: ['Comparing sources'],
    },
  ];
}
