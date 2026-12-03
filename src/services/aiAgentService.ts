import type { CareerDNA } from '../types/career';
import {
  computeCareerReadiness,
  computeTrackSuitabilities,
  estimateWeeksToComplete,
  getTargetTrack,
} from '../utils/careerCalculations';

/**
 * Phase 1 Local AI Career Agent Simulator.
 * Designed with an async boundary so Phase 2 can swap in Google Gemini API calls
 * via a backend Cloud Run proxy without refactoring UI components.
 */
export async function generateSimulatedAgentReply(
  userPrompt: string,
  dna: CareerDNA
): Promise<string> {
  // Brief realistic processing delay for clear UI loading state
  await new Promise((resolve) => setTimeout(resolve, 420));

  const q = userPrompt.toLowerCase();
  const readiness = computeCareerReadiness(dna);
  const track = getTargetTrack(dna);
  const topTracks = computeTrackSuitabilities(dna);
  const remainingMilestoneHours = dna.milestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const estimatedWeeks = estimateWeeksToComplete(remainingMilestoneHours, dna.dailyStudyHours);
  const completedProjects = dna.projects.filter((p) => p.status === 'Completed');

  if (q.includes('readiness') || q.includes('audit') || q.includes('score') || q.includes('gap')) {
    return [
      `[Phase 1 Simulated Career Audit — grounded in ${dna.name || 'your'} Career DNA]`,
      ``,
      `• **Current Readiness (${track.title}):** ${readiness.overallScore}/100 (${readiness.label})`,
      `• **Profile Baseline:** ${dna.academic.degree} ${dna.academic.branch}, ${dna.academic.year} | CGPA ${dna.academic.cgpa.toFixed(1)} | ${dna.dailyStudyHours} hrs/day available`,
      `• **Skills Breakdown:** ${dna.skills.map((s) => `${s.name} (${s.level}, ${s.proficiency}%)`).join(', ') || 'No skills logged yet'}`,
      `• **Biggest Bottleneck:** ${
        readiness.missingCoreSkills.length > 0
          ? `You are missing core backend/target stack coverage in ${readiness.missingCoreSkills.join(', ')}.`
          : 'Core stack basics are present — focus on intermediate project proof and DSA.'
      }`,
      ``,
      `**Recommended Next Move:** ${readiness.recommendedNextAction.title} — ${readiness.recommendedNextAction.description}`,
    ].join('\n');
  }

  if (q.includes('plan') || q.includes('schedule') || q.includes('hour') || q.includes('week') || q.includes('study')) {
    const activeMilestones = dna.milestones.filter((m) => m.status !== 'completed').slice(0, 3);
    return [
      `[Phase 1 Simulated Study Plan — calibrated to ${dna.dailyStudyHours} hrs/day]`,
      ``,
      `At **${dna.dailyStudyHours} hours/day** (~${dna.dailyStudyHours * 6} hrs/week), your remaining ${remainingMilestoneHours}h of roadmap work projects to **~${estimatedWeeks} weeks**.`,
      ``,
      `**Suggested Daily Split (${dna.dailyStudyHours}h):**`,
      `1. **First 60% (${(dna.dailyStudyHours * 0.6).toFixed(1)}h):** Active implementation — ${
        activeMilestones[0]?.title ?? 'Core backend API & database practice'
      }.`,
      `2. **Remaining 40% (${(dna.dailyStudyHours * 0.4).toFixed(1)}h):** Problem solving in ${
        dna.skills.some((s) => s.name === 'C') ? 'C / Python' : 'Python'
      } & reviewing concepts in Learn & Upskill.`,
      ``,
      `**Upcoming Milestones:**`,
      ...activeMilestones.map((m, idx) => `${idx + 1}. ${m.title} (${m.targetWeek}, ~${m.estimatedHours}h)`),
    ].join('\n');
  }

  if (q.includes('project') || q.includes('build') || q.includes('portfolio')) {
    return [
      `[Phase 1 Simulated Project Advisor — based on ${completedProjects.length} completed project(s)]`,
      ``,
      `Right now your portfolio has ${dna.projects.length} project(s): ${
        dna.projects.map((p) => `${p.title} (${p.complexity})`).join(', ') || 'none yet'
      }.`,
      ``,
      `To stand out for **${dna.primaryGoal || track.title}**, your next project should bridge **${dna.interests.join(' & ') || 'Backend & AI'}** at an **Intermediate** level:`,
      `• **Suggested Build:** *Smart Internship Tracker & Query API* using Python + FastAPI + PostgreSQL (with an optional AI summary endpoint later in Phase 2).`,
      `• **Why it helps:** It converts your existing Python basics and HTML/CSS knowledge into real backend proof — CRUD endpoints, SQL schema design, auth, and test cases.`,
      ``,
      `Log it in the **Projects** tab as "In Progress" to track its impact on your Readiness Score.`,
    ].join('\n');
  }

  if (q.includes('career') || q.includes('track') || q.includes('direction') || q.includes('ai') || q.includes('backend')) {
    const top2 = topTracks.slice(0, 2);
    return [
      `[Phase 1 Simulated Track Comparison]`,
      ``,
      `Based on your interests (${dna.interests.join(', ') || 'not set'}) and current skills, your top two directions are:`,
      ...top2.map(
        (item, i) =>
          `${i + 1}. **${item.track.title} (${item.suitabilityScore}% match):** ${item.explanation}`
      ),
      ``,
      `**Recommendation:** Lock in **${top2[0]?.track.title}** fundamentals (Python + SQL + REST APIs) first. Those exact skills power **Applied AI & ML Systems** as well, keeping both options open.`,
    ].join('\n');
  }

  return [
    `[Phase 1 Local Simulation — Gemini API connects in Phase 2]`,
    ``,
    `I'm reading directly from **${dna.name || 'your'}** Career DNA (${dna.academic.degree} ${dna.academic.branch}, ${dna.academic.year}, CGPA ${dna.academic.cgpa.toFixed(1)}).`,
    `• **Goal:** ${dna.primaryGoal || 'Not set yet'}`,
    `• **Readiness:** ${readiness.overallScore}/100 (${readiness.label})`,
    `• **Next Priority:** ${readiness.recommendedNextAction.title}`,
    ``,
    `Ask me about: **"Audit my internship readiness"**, **"Build a ${dna.dailyStudyHours}-hour/day study plan"**, **"What project should I build next?"**, or **"Compare Backend vs AI tracks"**.`,
  ].join('\n');
}
