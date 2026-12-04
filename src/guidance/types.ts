export const STAGES = {
  class10: 'Class 10 completed',
  intermediate: 'Intermediate / Class 11–12',
  diploma: 'Polytechnic diploma',
  iti: 'ITI / vocational training',
  ug: 'Undergraduate',
  pg: 'Postgraduate',
  research: 'Research / doctoral studies',
  working: 'Graduate / working professional',
} as const;
export type EducationStage = keyof typeof STAGES;
export const STREAMS = {
  undecided: 'Not decided yet',
  pcm: 'MPC / PCM',
  pcb: 'BiPC / PCB',
  mec: 'MEC',
  cec: 'CEC',
  hec: 'HEC',
  commerce: 'Commerce',
  humanities: 'Humanities',
  arts: 'Arts',
  vocational: 'Vocational / technical',
  other: 'Another combination',
} as const;
export type Stream = keyof typeof STREAMS;
export interface GuidanceProfile {
  stage: EducationStage;
  stream: Stream;
  /** Subjects actually studied, not guesses from the stream label. */
  subjects: string[];
  strengths: string[];
  interests: string[];
  maxYears?: number;
  budget: 'unspecified' | 'cost-sensitive' | 'flexible';
}
export interface SourceLink {
  title: string;
  url: string;
}
export interface EducationRoute {
  id: string;
  title: string;
  qualification: string;
  entryStage: EducationStage;
  subjects: string[];
  exams: string[];
  duration: string;
  years?: number;
  steps: string[];
  source: SourceLink;
  regulated?: boolean;
}
export interface CareerEntry {
  id: string;
  title: string;
  domain: string;
  description: string;
  interests: string[];
  strengths: string[];
  subjects: string[];
  skills: string[];
  routes: EducationRoute[];
  project: { title: string; task: string; deliverable: string };
  resource: SourceLink;
  sectors: string[];
  progression: string;
}
export function freshGuidance(): GuidanceProfile {
  return {
    stage: 'class10',
    stream: 'undecided',
    subjects: [],
    strengths: [],
    interests: [],
    budget: 'unspecified',
  };
}
