import type { GuidanceProfile } from '../guidance/types';

export type AppRoute =
  | 'landing'
  | 'onboarding'
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'profile'
  | 'agent';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Languages'
  | 'Backend & APIs'
  | 'Databases'
  | 'AI & Data'
  | 'Web & Frontend'
  | 'CS Fundamentals'
  | 'Professional Practice';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  proficiency: number; // 0 - 100
  notes?: string;
}

export type ProjectStatus = 'Planned' | 'In Progress' | 'Completed';
export type ProjectComplexity = 'Beginner' | 'Intermediate' | 'Production';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  skillsDemonstrated: string[];
  status: ProjectStatus;
  complexity: ProjectComplexity;
  evidenceSummary: string;
  repoUrl?: string;
  demoUrl?: string;
  updatedAt: string;
}

export interface ProjectIdeaTemplate {
  id: string;
  title: string;
  trackId: string;
  complexity: ProjectComplexity;
  estimatedHours: number;
  skills: string[];
  description: string;
  deliverables: string[];
}

export type MilestonePhase =
  | 'Foundation'
  | 'Core Engineering'
  | 'Core Practice'
  | 'Projects & Proof'
  | 'Internship Readiness';

export type MilestoneStatus = 'pending' | 'in_progress' | 'completed';

export interface RoadmapMilestone {
  id: string;
  phase: MilestonePhase;
  title: string;
  description: string;
  targetWeek: string;
  estimatedHours: number;
  status: MilestoneStatus;
  linkedSkills: string[];
  trackId?: string;
  isCustom?: boolean;
}

export type LearningStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface LearningModule {
  id: string;
  title: string;
  skillName: string;
  category: SkillCategory;
  priority: 'Core' | 'Recommended' | 'Stretch';
  estimatedHours: number;
  completedHours: number;
  status: LearningStatus;
  summary: string;
  topics: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  category: 'Academic' | 'Technical' | 'Competition' | 'Community';
  dateLabel: string;
  description: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  module: AppRoute;
  timestamp: string;
}

export interface AcademicBackground {
  degree: string;
  branch: string;
  year: string;
  cgpa: number;
  institution: string;
}

export type IndiaPathwayId =
  | 'pcm-btech'
  | 'diploma-btech'
  | 'bsc-bca-mca'
  | 'non-pcm-tech';

export type IndiaStageId =
  | 'class-10'
  | 'intermediate-pcm'
  | 'polytechnic-diploma'
  | 'intermediate-general'
  | 'ug-btech'
  | 'ug-btech-lateral'
  | 'ug-bsc-bca'
  | 'ug-interdisciplinary'
  | 'pg-mtech'
  | 'pg-mca'
  | 'pg-bridge'
  | 'phd';

export interface AcademicPathwaySelection {
  routeId: IndiaPathwayId;
  currentStageId: IndiaStageId;
  targetStageId: IndiaStageId;
}

export type WorkModePreference = 'remote' | 'hybrid' | 'onsite' | 'flexible';

export interface PersonalDetails {
  email?: string;
  phone?: string;
  location?: string;
  headline?: string;
  bio?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  modePreference?: WorkModePreference;
  targetDate?: string; // YYYY-MM-DD
}

export type ApplicationStatus =
  | 'Saved'
  | 'Preparing'
  | 'Applied'
  | 'Interviewing'
  | 'Offer'
  | 'Archived';

export interface ApplicationTrackEntry {
  status: ApplicationStatus;
  deadline?: string; // YYYY-MM-DD (only user-entered)
  notes?: string;
  updatedAt: string;
}

export const OPPORTUNITY_CATEGORIES = [
  'Internship', 'Job', 'Apprenticeship', 'Scholarship', 'Fellowship', 'Hackathon', 'Buildathon',
  'Ideathon', 'Competition', 'Innovation Challenge', 'Workshop', 'Bootcamp', 'Conference', 'Industry Programme',
] as const;
export type OpportunityCategory = typeof OPPORTUNITY_CATEGORIES[number];

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  targetYears: string[];
  minCgpa?: number;
  relevantSkills: string[];
  relevantTracks: string[];
  cycleNote: string; // Clearly illustrative demo timeframe for samples, or user-entered note
  mode: string;
  location?: string;
  summary: string;
  isDemoSample: boolean;
  userUrl?: string;
  userDeadline?: string; // Only for user-supplied real opportunities
}

export interface AgentActionSuggestion {
  action_type: 'navigate' | 'run_engine' | 'create_draft' | 'practice_task' | 'verify_external';
  title: string;
  description: string;
  target_route: 'discover' | 'roadmap' | 'learn' | 'projects' | 'opportunities' | 'profile' | null;
  requires_confirmation: boolean;
}

export interface AgentMessage {
  id: string;
  sender: 'user' | 'agent';
  content: string;
  timestamp: string;
  source?: 'ai' | 'fallback';
  fallbackReason?: string;
  intent?: string;
  confidence?: 'low' | 'medium' | 'high';
  evidenceRefs?: string[];
  uncertainties?: string[];
  clarifyingQuestions?: string[];
  suggestedActions?: AgentActionSuggestion[];
  safetyFlags?: string[];
  referencedSnapshot?: {
    readinessScore: number;
    goal: string;
  };
}

export interface CareerDNA {
  version: number;
  isDemoPersona: boolean;
  onboardingCompleted: boolean;
  name: string;
  academic: AcademicBackground;
  pathway?: AcademicPathwaySelection;
  guidance?: GuidanceProfile;
  educationRouteId?: string;
  /** Non-active progress never contributes to current plan/readiness; restored on returning. */
  milestoneHistory?: RoadmapMilestone[];
  learningHistory?: LearningModule[];
  personalDetails?: PersonalDetails;
  interests: string[];
  primaryGoal: string;
  targetTrackId: string;
  dailyStudyHours: number;
  skills: SkillItem[];
  projects: ProjectItem[];
  milestones: RoadmapMilestone[];
  learningModules: LearningModule[];
  achievements: AchievementItem[];
  activities: ActivityLogItem[];
  savedOpportunityIds: string[];
  customOpportunities?: OpportunityItem[];
  applicationTracker?: Record<string, ApplicationTrackEntry>;
  agentMessages?: AgentMessage[];
  quizAnswers?: Record<string, string>;
  interviewCheckedIds?: string[];
  updatedAt: string;
}

export interface CareerTrack {
  id: string;
  title: string;
  tagline: string;
  description: string;
  demandNote: string;
  requiredSkills: { name: string; targetProficiency: number; weight: number }[];
  coreOutcomes: string[];
  idealForInterests: string[];
}

export interface ReadinessBreakdown {
  overallScore: number;
  label: 'Early Foundation' | 'Building Momentum' | 'Internship Contender' | 'Interview Ready';
  skillsScore: number;
  roadmapScore: number;
  projectsScore: number;
  academicScore: number;
  trackAlignmentScore: number;
  missingCoreSkills: string[];
  recommendedNextAction: {
    title: string;
    description: string;
    targetRoute: AppRoute;
    ctaLabel: string;
  };
}

export interface TrackSuitability {
  track: CareerTrack;
  suitabilityScore: number;
  matchedSkills: string[];
  gapSkills: string[];
  explanation: string;
}

export interface OpportunityMatch {
  opportunity: OpportunityItem;
  matchScore: number;
  reasons: string[];
  gaps: string[];
}

export interface DailyStudyBlock {
  title: string;
  focus: string;
  hours: number;
  route: AppRoute;
}

export interface InterviewPrepQuestion {
  id: string;
  trackId: string;
  category: 'Technical' | 'System & Project' | 'Behavioral';
  question: string;
  tip: string;
}
