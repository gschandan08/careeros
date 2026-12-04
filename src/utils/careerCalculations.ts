import { exploringTrack } from '../guidance/materials';
import { getGuidance, rankCareers } from '../guidance/engine';
import { CAREER_TRACKS, DEMO_OPPORTUNITIES, PROJECT_IDEA_CATALOG, isEngineeringTrack } from '../data/demoPersona';
import type {
  CareerDNA,
  CareerTrack,
  DailyStudyBlock,
  OpportunityMatch,
  ProjectIdeaTemplate,
  ReadinessBreakdown,
  SkillLevel,
  TrackSuitability,
} from '../types/career';

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function normalizeSkillName(name: string): string {
  return name.trim().toLowerCase();
}

export function findMatchingSkillProficiency(dna: CareerDNA, requiredName: string): number {
  const req = normalizeSkillName(requiredName);
  const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // 1. Exact match first
  const exact = dna.skills.find((s) => normalizeSkillName(s.name) === req);
  if (exact) return exact.proficiency;

  // 2. Word-boundary / token match (prevents "c" matching "machine learning" or "docker")
  const tokenMatch = dna.skills.find((s) => {
    const sk = normalizeSkillName(s.name);
    if (sk.length <= 2) return false;
    const reqBoundary = new RegExp(`(^|[^a-z0-9])${escapeRegex(sk)}([^a-z0-9]|$)`);
    const skBoundary = new RegExp(`(^|[^a-z0-9])${escapeRegex(req)}([^a-z0-9]|$)`);
    return reqBoundary.test(req) || skBoundary.test(sk);
  });
  return tokenMatch ? tokenMatch.proficiency : 0;
}

export function levelFromProficiency(proficiency: number): SkillLevel {
  if (proficiency >= 75) return 'Advanced';
  if (proficiency >= 45) return 'Intermediate';
  return 'Beginner';
}

export function getTargetTrack(dna: CareerDNA): CareerTrack {
  return CAREER_TRACKS.find((t) => t.id === dna.targetTrackId) ?? exploringTrack;
}

export function computeCareerReadiness(dna: CareerDNA): ReadinessBreakdown {
  const track = getTargetTrack(dna);

  // 1. Track-weighted skills score (0 - 100)
  let weightedSkillSum = 0;
  let totalWeight = 0;
  const missingCoreSkills: string[] = [];

  for (const req of track.requiredSkills) {
    const current = findMatchingSkillProficiency(dna, req.name);
    const ratio = Math.min(1, current / req.targetProficiency);
    weightedSkillSum += ratio * req.weight * 100;
    totalWeight += req.weight;
    if (current < 40) {
      missingCoreSkills.push(req.name);
    }
  }

  const trackAlignmentScore = totalWeight > 0 ? clamp(weightedSkillSum / totalWeight) : 0;

  // General breadth bonus from overall skills
  const avgOwnedSkill =
    dna.skills.length > 0
      ? dna.skills.reduce((sum, s) => sum + s.proficiency, 0) / dna.skills.length
      : 0;
  const skillsScore = clamp(trackAlignmentScore * 0.75 + avgOwnedSkill * 0.25);

  // 2. Roadmap milestone progress (0 - 100)
  const totalMilestones = dna.milestones.length;
  const milestonePoints = dna.milestones.reduce((acc, m) => {
    if (m.status === 'completed') return acc + 1;
    if (m.status === 'in_progress') return acc + 0.4;
    return acc;
  }, 0);
  const roadmapScore = totalMilestones > 0 ? clamp((milestonePoints / totalMilestones) * 100) : 0;

  // 3. Projects & proof score (0 - 100)
  const projectPoints = dna.projects.reduce((acc, p) => {
    const statusFactor = p.status === 'Completed' ? 1 : p.status === 'In Progress' ? 0.5 : 0.2;
    const complexityPoints =
      p.complexity === 'Production' ? 42 : p.complexity === 'Intermediate' ? 30 : 18;
    return acc + statusFactor * complexityPoints;
  }, 0);
  const projectsScore = clamp(projectPoints);

  // 4. Academic readiness (0 - 100)
  const cgpaNormalized = dna.academic.cgpa > 0 ? clamp(((dna.academic.cgpa - 5.0) / 4.5) * 100, 35, 100) : 0;
  const academicScore = clamp(cgpaNormalized);

  // Weighted Career Readiness Score
  const overallScore = clamp(
    skillsScore * 0.38 +
      roadmapScore * 0.24 +
      projectsScore * 0.24 +
      academicScore * 0.14
  );

  let label: ReadinessBreakdown['label'] = 'Early Foundation';
  if (overallScore >= 78) label = 'Interview Ready';
  else if (overallScore >= 58) label = 'Internship Contender';
  else if (overallScore >= 38) label = 'Building Momentum';

  // Recommended Next Action dynamically derived from profile state
  const activeMilestone =
    dna.milestones.find((m) => m.status === 'in_progress') ??
    dna.milestones.find((m) => m.status === 'pending');

  let recommendedNextAction: ReadinessBreakdown['recommendedNextAction'];

  if (track.id === exploringTrack.id) {
    recommendedNextAction = { title: 'Compare two career paths', description: 'Explore what you enjoy and check the education routes before choosing a goal.', targetRoute: 'discover', ctaLabel: 'Explore careers' };
  } else if (dna.skills.length === 0) {
    recommendedNextAction = {
      title: 'Record your starting skills',
      description: 'Career DNA needs your current skill baseline to calibrate your roadmap.',
      targetRoute: 'learn',
      ctaLabel: 'Open Learn & Upskill',
    };
  } else if (missingCoreSkills.length > 0 && activeMilestone) {
    recommendedNextAction = {
      title: activeMilestone.title,
      description: `Close your ${missingCoreSkills[0]} gap (${dna.dailyStudyHours} hrs/day budget) to raise ${track.title} readiness.`,
      targetRoute: 'roadmap',
      ctaLabel: 'Continue Roadmap',
    };
  } else if (
    dna.projects.filter((p) => p.complexity !== 'Beginner' && p.status === 'Completed').length === 0
  ) {
    recommendedNextAction = {
      title: `Build an Intermediate ${track.title.split(' ')[0]} Project`,
      description:
        'Make a reviewable piece of work, explain your decisions and ask for feedback.',
      targetRoute: 'projects',
      ctaLabel: 'Add Project Proof',
    };
  } else if (activeMilestone) {
    recommendedNextAction = {
      title: activeMilestone.title,
      description: activeMilestone.description,
      targetRoute: 'roadmap',
      ctaLabel: 'Update Milestone',
    };
  } else {
    recommendedNextAction = {
      title: 'Review opportunities for your next step',
      description: 'Your core milestones are complete. Inspect matching roles and track your applications.',
      targetRoute: 'opportunities',
      ctaLabel: 'Explore Opportunities',
    };
  }

  return {
    overallScore,
    label,
    skillsScore,
    roadmapScore,
    projectsScore,
    academicScore,
    trackAlignmentScore,
    missingCoreSkills,
    recommendedNextAction,
  };
}

export function computeTrackSuitabilities(dna: CareerDNA): TrackSuitability[] {
  return rankCareers(getGuidance(dna)).flatMap(({ career, score, reasons }) => {
    const track = CAREER_TRACKS.find(t => t.id === career.id);
    if (!track) return [];
    const matchedSkills: string[] = [], gapSkills: string[] = [];
    for (const req of track.requiredSkills) {
      (findMatchingSkillProficiency(dna, req.name) >= 35 ? matchedSkills : gapSkills).push(req.name);
    }
    return [{ track, suitabilityScore: score, matchedSkills, gapSkills, explanation: reasons.join(' ') }];
  });
}

export function getAllOpportunities(dna: CareerDNA) {
  return [...(dna.customOpportunities ?? []), ...(isEngineeringTrack(dna.targetTrackId) ? DEMO_OPPORTUNITIES : [])];
}

export function computeOpportunityMatches(dna: CareerDNA): OpportunityMatch[] {
  const allOpportunities = getAllOpportunities(dna);
  return allOpportunities
    .map((opp) => {
      const reasons: string[] = [];
      const gaps: string[] = [];
      let score = 35;

      // Year eligibility
      if (opp.targetYears.length === 0) {
        reasons.push('No year requirement recorded; check the original posting.');
      } else if (opp.targetYears.includes(dna.academic.year)) {
        score += 20;
        reasons.push(`Your study year matches the recorded requirement: ${dna.academic.year}.`);
      } else {
        gaps.push(`Typically targets ${opp.targetYears.join(' / ')} students.`);
      }

      // CGPA check
      if (opp.minCgpa !== undefined) {
        if (!Number.isFinite(dna.academic.cgpa) || dna.academic.cgpa <= 0) {
          gaps.push('Your CGPA is not recorded; a grade requirement cannot be checked.');
        } else if (dna.academic.cgpa >= opp.minCgpa) {
          score += 12;
          reasons.push(`Your CGPA (${dna.academic.cgpa.toFixed(1)}) meets the ${opp.minCgpa.toFixed(1)} threshold.`);
        } else {
          score -= 10;
          gaps.push(`CGPA benchmark is ${opp.minCgpa.toFixed(1)} (currently ${dna.academic.cgpa.toFixed(1)}).`);
        }
      }

      // Track alignment
      if (opp.relevantTracks.includes(dna.targetTrackId)) {
        score += 15;
        reasons.push(`Aligns directly with your target track (${getTargetTrack(dna).title}).`);
      }

      // Skill overlap
      const matched = opp.relevantSkills.filter(
        (sk) => findMatchingSkillProficiency(dna, sk) >= 35
      );
      const missing = opp.relevantSkills.filter(
        (sk) => findMatchingSkillProficiency(dna, sk) < 35
      );

      if (opp.relevantSkills.length > 0) {
        score += Math.round((matched.length / opp.relevantSkills.length) * 20);
      }

      if (matched.length > 0) {
        reasons.push(`Matches your existing skills: ${matched.join(', ')}.`);
      }
      if (missing.length > 0) {
        gaps.push(`Build proficiency in: ${missing.join(', ')}.`);
      }

      // Project evidence bonus
      if (dna.projects.some((p) => p.status === 'Completed')) {
        score += 5;
        reasons.push(
          `You already have ${dna.projects.filter((p) => p.status === 'Completed').length} completed project(s) as evidence.`
        );
      }

      return {
        opportunity: opp,
        matchScore: clamp(score, 15, 98),
        reasons,
        gaps,
      };
    })
    .sort((a, b) => Number(a.opportunity.isDemoSample) - Number(b.opportunity.isDemoSample) || b.matchScore - a.matchScore);
}

export function estimateWeeksToComplete(totalRemainingHours: number, dailyHours: number): number {
  const safeDaily = Math.max(0.5, dailyHours);
  const weeklyHours = safeDaily * 5; // consistent 5-day study week assumption
  return Math.max(1, Math.ceil(totalRemainingHours / weeklyHours));
}

export function getSuggestedProjectIdeas(dna: CareerDNA): ProjectIdeaTemplate[] {
  const existingTitles = new Set(dna.projects.map((p) => p.title.trim().toLowerCase()));
  const track = getTargetTrack(dna);
  const missingSet = new Set(
    track.requiredSkills
      .filter((req) => findMatchingSkillProficiency(dna, req.name) < req.targetProficiency)
      .map((req) => normalizeSkillName(req.name))
  );

  return PROJECT_IDEA_CATALOG.filter((idea) => idea.trackId === dna.targetTrackId && !existingTitles.has(idea.title.toLowerCase()))
    .map((idea) => {
      const trackBonus = idea.trackId === dna.targetTrackId ? 10 : 0;
      const gapHits = idea.skills.filter((s) => missingSet.has(normalizeSkillName(s))).length;
      return { idea, score: trackBonus + gapHits * 3 };
    })
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.idea)
    .slice(0, 4);
}

export function buildTodayStudyPlan(dna: CareerDNA): DailyStudyBlock[] {
  const total = Math.max(0.5, dna.dailyStudyHours);
  const readiness = computeCareerReadiness(dna);
  const activeMilestone =
    dna.milestones.find((m) => m.status === 'in_progress') ??
    dna.milestones.find((m) => m.status === 'pending');
  const activeModule =
    dna.learningModules.find((m) => m.status === 'In Progress') ??
    dna.learningModules.find((m) =>
      readiness.missingCoreSkills.some((sk) => normalizeSkillName(sk) === normalizeSkillName(m.skillName))
    ) ??
    dna.learningModules[0];

  const primaryHours = Number((total * 0.6).toFixed(1));
  const secondaryHours = Number((total - primaryHours).toFixed(1));

  return [
    {
      title: activeMilestone ? activeMilestone.title : 'Core Track Milestone Practice',
      focus: activeMilestone
        ? `Hands-on milestone execution (${activeMilestone.linkedSkills.join(', ') || 'Core focus'})`
        : 'Try a small task for your chosen career and record what you learn.',
      hours: primaryHours,
      route: 'roadmap',
    },
    {
      title: activeModule ? activeModule.title : 'Focused Concept & Gap Review',
      focus:
        readiness.missingCoreSkills.length > 0
          ? `Close priority gap: ${readiness.missingCoreSkills[0]}`
          : 'Document learnings, commit notes, or refine portfolio proof.',
      hours: secondaryHours,
      route: 'learn',
    },
  ];
}

export function generateResumeMarkdown(dna: CareerDNA, readiness?: ReadinessBreakdown): string {
  const computedReadiness = readiness ?? computeCareerReadiness(dna);
  const track = getTargetTrack(dna);
  const details = dna.personalDetails ?? {};
  const contactParts = [
    details.location,
    details.email,
    details.phone,
    details.githubUrl,
    details.linkedinUrl,
    details.portfolioUrl,
  ].filter(Boolean);

  const lines: string[] = [
    `# ${dna.name || 'Student Name'}`,
    details.headline || `${dna.academic.degree} ${dna.academic.branch} (${dna.academic.year}) · Targeting ${track.title}`,
    ...(contactParts.length > 0 ? [contactParts.join(' | ')] : []),
    '',
    '## Summary',
    details.bio ||
      `${dna.academic.year} ${dna.academic.degree} ${dna.academic.branch} student focused on ${track.title.toLowerCase()}. Goal: ${dna.primaryGoal || `build evidence for ${track.title}`}.`,
    '',
    '## Education',
    `- **${dna.academic.institution || 'Institution not recorded'}** — ${dna.academic.degree} in ${dna.academic.branch} (${dna.academic.year})${dna.academic.cgpa > 0 ? ` · CGPA: ${dna.academic.cgpa.toFixed(1)}/10` : ''}`,
    '',
    '## Skills (self-reported)',
    dna.skills.length > 0
      ? dna.skills.map((s) => `- **${s.name}** (${s.category}) — ${s.level}`).join('\n')
      : '- Add your skills in Learn & Upskill to populate this section.',
    '',
    '## Projects',
    ...(dna.projects.length > 0
      ? dna.projects.flatMap((p) => [
          `### ${p.title} (${p.status} · ${p.complexity})`,
          `- Skills: ${p.skillsDemonstrated.join(', ')}`,
          `- Summary: ${p.description}`,
          `- Evidence: ${p.evidenceSummary}`,
          ...(p.repoUrl ? [`- Repository: ${p.repoUrl}`] : []),
          ...(p.demoUrl ? [`- Demo: ${p.demoUrl}`] : []),
        ])
      : ['- Add completed or in-progress projects in the Projects tab.']),
    '',
    '## Achievements',
    ...(dna.achievements.length > 0
      ? dna.achievements.map((a) => `- **${a.title}** (${a.dateLabel}) — ${a.description}`)
      : ['- No achievements recorded yet.']),
    '',
    `> Generated locally from CareerOS Career DNA (Readiness estimate: ${computedReadiness.overallScore}/100). Verify every detail before submitting to employers.`,
  ];

  return lines.join('\n');
}

export function generateLinkedInCopy(dna: CareerDNA): { headline: string; about: string } {
  const track = getTargetTrack(dna);
  const topSkills = [...dna.skills]
    .sort((a, b) => b.proficiency - a.proficiency)
    .slice(0, 4)
    .map((s) => s.name);

  const headline =
    dna.personalDetails?.headline ||
    `${dna.academic.degree} ${dna.academic.branch} (${dna.academic.year}) | ${track.title} | ${topSkills.join(' · ') || 'Career exploration'}`;

  const completedProjects = dna.projects.filter((p) => p.status === 'Completed');
  const projectLine =
    completedProjects.length > 0
      ? `Recently built ${completedProjects
          .slice(0, 2)
          .map((p) => p.title)
          .join(' and ')}.`
      : 'I am exploring ways to demonstrate my skills through practical work.';

  const about = [
    `I'm a ${dna.academic.year.toLowerCase()} ${dna.academic.degree} ${dna.academic.branch} student${
      dna.academic.institution && !dna.isDemoPersona ? ` at ${dna.academic.institution}` : ''
    } focused on ${track.title}.`,
    dna.personalDetails?.bio ||
      `My current goal is to ${dna.primaryGoal ? dna.primaryGoal.charAt(0).toLowerCase() + dna.primaryGoal.slice(1) : `grow into ${track.title.toLowerCase()} roles`}.`,
    topSkills.length > 0 ? `Core toolkit: ${topSkills.join(', ')}.` : '',
    projectLine,
    `Always open to feedback on my work and relevant learning or work experience.`,
  ]
    .filter(Boolean)
    .join(' ');

  return { headline, about };
}
