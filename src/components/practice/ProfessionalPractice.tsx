import { useState } from 'react';
import { findCareer } from '../../guidance/catalog';
import {
  getMockInterviewPrompts,
  portfolioFeedback,
  reviewPracticeAnswer,
} from '../../guidance/practice';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import { Badge, Button, Card } from '../ui/Card';

export function ProfessionalPractice() {
  const { dna } = useCareerDNA();
  const prompts = getMockInterviewPrompts(findCareer(dna.targetTrackId));
  const [selected, setSelected] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState<Record<string, string>>({});
  const key = `${dna.targetTrackId}:${selected}`;
  const answer = answers[key] ?? '';
  const feedback = reviewed[key] === answer ? reviewPracticeAnswer(answer) : undefined;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="space-y-3 p-5">
        <h2 className="text-sm font-semibold">Portfolio readiness feedback</h2>
        <Badge tone="slate">Local checklist · not an employer assessment</Badge>
        <ul className="list-disc space-y-2 pl-4 text-xs text-zinc-600 dark:text-zinc-400">
          {portfolioFeedback(dna).map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <p className="text-xs">
          A case study should show your problem, own contribution, process, evidence, and
          limitations. Reports, design work, research summaries, community projects, and trade
          demonstrations are valid portfolio formats.
        </p>
      </Card>
      <Card className="space-y-3 p-5">
        <h2 className="text-sm font-semibold">Mock interview practice</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Write or rehearse a 60–90 second answer. Answers stay on this page and are not sent to AI
          or saved in your backup. Checking a prompt in the checklist below records preparation, not
          professional competence.
        </p>
        <label className="block space-y-1 text-xs">
          <span>Interview prompt</span>
          <select
            value={selected}
            onChange={(event) => setSelected(Number(event.target.value))}
            className="w-full rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950"
          >
            {prompts.map((prompt, index) => (
              <option key={prompt} value={index}>
                {index + 1}. {prompt}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs font-medium">{prompts[selected]}</p>
        <label className="block space-y-1 text-xs">
          <span>Your practice answer</span>
          <textarea
            rows={5}
            maxLength={6000}
            value={answer}
            onChange={(event) =>
              setAnswers((previous) => ({ ...previous, [key]: event.target.value }))
            }
            className="w-full rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
          />
        </label>
        <Button
          size="sm"
          disabled={!answer.trim()}
          onClick={() => setReviewed((previous) => ({ ...previous, [key]: answer }))}
        >
          Review practice answer
        </Button>
        <div aria-live="polite" className="space-y-2 text-xs">
          {feedback && (
            <>
              <p className="font-medium">
                Structure signals: {feedback.filter((item) => item.present).length}/4 detected.
                Keyword checks only: no factual verification or hiring score.
              </p>
              {feedback.map((item) => (
                <p key={item.label}>
                  <strong>{item.label}: </strong>
                  {item.present ? 'Signal found. Check it is specific and truthful.' : item.advice}
                </p>
              ))}
              <p>
                Ask a mentor for role-specific depth and delivery feedback. Automatic structure
                checks cannot assess accuracy, suitability, or eligibility.
              </p>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
