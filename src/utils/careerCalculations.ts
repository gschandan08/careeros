import { CAREER_TRACKS, DEMO_OPPORTUNITIES } from '../data/demoPersona';
import type {
  CareerDNA,
  CareerTrack,
  OpportunityMatch,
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
  return CAREER_TRACKS.find((t) => t.id === dna.targetTrackId) ?? CAREER_TRACKS[0];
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
  const cgpaNormalized = clamp(((dna.academic.cgpa - 5.0) / 4.5) * 100, 35, 100);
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

  if (dna.skills.length === 0) {
    recommendedNextAction = {
      title: 'Add your core engineering skills',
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
        'Moving from beginner utilities to a database-backed API project gives the biggest jump in internship readiness.',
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
      title: 'Review matched internship & hackathon opportunities',
      description: 'Your core milestones are complete. Inspect matching sample roles and prepare applications.',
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
  return CAREER_TRACKS.map((track) => {
    const matchedSkills: string[] = [];
    const gapSkills: string[] = [];
    let skillMatchWeighted = 0;
    let totalWeight = 0;

    for (const req of track.requiredSkills) {
      const current = findMatchingSkillProficiency(dna, req.name);
      totalWeight += req.weight;
      if (current >= 35) {
        matchedSkills.push(req.name);
      } else {
        gapSkills.push(req.name);
      }
      skillMatchWeighted += Math.min(1, current / req.targetProficiency) * req.weight * 100;
    }

    const skillScore = totalWeight > 0 ? skillMatchWeighted / totalWeight : 0;

    // Interest alignment bonus
    const interestOverlap = track.idealForInterests.filter((interest) =>
      dna.interests.some(
        (userInt) =>
          userInt.toLowerCase().includes(interest.toLowerCase()) ||
          interest.toLowerCase().includes(userInt.toLowerCase())
      )
    );
    const interestScore =
      track.idealForInterests.length > 0
        ? (interestOverlap.length / Math.min(2, track.idealForInterests.length)) * 100
        : 50;

    const suitabilityScore = clamp(skillScore * 0.55 + Math.min(100, interestScore) * 0.45);

    const interestNote =
      interestOverlap.length > 0
        ? `Matches your stated interest in ${interestOverlap.join(' & ')}.`
        : 'Expands beyond your current primary interests.';

    const skillNote =
      matchedSkills.length > 0
        ? `Leverages your current foundation in ${matchedSkills.slice(0, 3).join(', ')}.`
        : 'Requires building core stack skills from scratch.';

    const gapNote =
      gapSkills.length > 0
        ? `Primary gaps to unlock internships: ${gapSkills.slice(0, 3).join(', ')}.`
        : 'Core technical stack meets baseline expectations.';

    return {
      track,
      suitabilityScore,
      matchedSkills,
      gapSkills,
      explanation: `${interestNote} ${skillNote} ${gapNote}`,
    };
  }).sort((a, b) => b.suitabilityScore - a.suitabilityScore);
}

export function computeOpportunityMatches(dna: CareerDNA): OpportunityMatch[] {
  return DEMO_OPPORTUNITIES.map((opp) => {
    const reasons: string[] = [];
    const gaps: string[] = [];
    let score = 35;

    // Year eligibility
    if (opp.targetYears.includes(dna.academic.year)) {
      score += 20;
      reasons.push(`Open to ${dna.academic.year} ${dna.academic.degree} students.`);
    } else {
      gaps.push(`Typically targets ${opp.targetYears.join(' / ')} students.`);
    }

    // CGPA check
    if (opp.minCgpa !== undefined) {
      if (dna.academic.cgpa >= opp.minCgpa) {
        score += 12;
        reasons.push(`Your CGPA (${dna.academic.cgpa.toFixed(1)}) meets the ${opp.minCgpa.toFixed(1)} sample threshold.`);
      } else {
        score -= 10;
        gaps.push(`Sample CGPA benchmark is ${opp.minCgpa.toFixed(1)} (currently ${dna.academic.cgpa.toFixed(1)}).`);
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
  }).sort((a, b) => b.matchScore - a.matchScore);
}

export function estimateWeeksToComplete(totalRemainingHours: number, dailyHours: number): number {
  const safeDaily = Math.max(0.5, dailyHours);
  const weeklyHours = safeDaily * 6; // realistic 6 study days per week
  return Math.max(1, Math.ceil(totalRemainingHours / weeklyHours));
}
