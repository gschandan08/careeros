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
  | 'CS Fundamentals';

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
  updatedAt: string;
}

export type MilestonePhase =
  | 'Foundation'
  | 'Core Engineering'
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

export interface CareerDNA {
  version: number;
  isDemoPersona: boolean;
  onboardingCompleted: boolean;
  name: string;
  academic: AcademicBackground;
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

export type OpportunityCategory =
  | 'Internship'
  | 'Hackathon'
  | 'Scholarship'
  | 'Competition';

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  targetYears: string[];
  minCgpa?: number;
  relevantSkills: string[];
  relevantTracks: string[];
  cycleNote: string; // Clearly illustrative demo timeframe, never live fabricated deadline
  mode: string;
  summary: string;
  isDemoSample: true;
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

export interface AgentMessage {
  id: string;
  sender: 'user' | 'agent';
  content: string;
  timestamp: string;
  referencedSnapshot?: {
    readinessScore: number;
    goal: string;
  };
}
