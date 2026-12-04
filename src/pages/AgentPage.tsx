import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Loader2,
  Send,
  ShieldAlert,
  Trash2,
  User,
} from 'lucide-react';
import { AiDataNotice } from '../components/ui/AiDataNotice';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { askCareerAgent } from '../services/ai/engines';
import type { AgentMessage, AppRoute } from '../types/career';

interface AgentPageProps {
  onNavigate?: (route: AppRoute) => void;
}

const SUGGESTED_PROMPTS = [
  'Audit my current readiness & priority skill gaps',
  'Build a realistic 5-day weekly study plan for me',
  'What portfolio project should I build next?',
  'Compare my top two career tracks honestly',
];

export function AgentPage({ onNavigate }: AgentPageProps) {
  const { dna, targetTrack, readiness, saveAgentMessages, clearAgentMessages } = useCareerDNA();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const storedMessages = dna.agentMessages ?? [];
  const messages: AgentMessage[] =
    storedMessages.length > 0
      ? storedMessages
      : [
          {
            id: 'msg-welcome',
            sender: 'agent',
            content: `Hello ${dna.name || 'there'}. I am your CareerOS AI Career Agent, grounded strictly in your saved Career DNA (${targetTrack.title}, ${readiness.overallScore}/100 estimate, ${dna.dailyStudyHours}h/day).\n\nAsk about your skill gaps, weekly study schedule, next project, or track trade-offs. I will never fabricate live job openings or mutate your profile without your confirmation.`,
            timestamp: 'Ready',
            source: 'fallback',
            confidence: 'high',
          },
        ];

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bottomRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages.length, loading]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: trimmed,
      timestamp: nowLabel,
    };

    const baseHistory = storedMessages.length > 0 ? storedMessages : [];
    const nextWithUser = [...baseHistory, userMsg];
    saveAgentMessages(nextWithUser);
    setInput('');
    setLoading(true);

    try {
      const recentTurns = nextWithUser.slice(-8).map((m) => ({
        role: m.sender,
        text: m.content,
      }));
      const run = await askCareerAgent(dna, trimmed, recentTurns);

      const agentMsg: AgentMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        content: run.data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: run.source,
        fallbackReason: run.source === 'fallback'
          ? run.message?.replace(/^AI unavailable; showing a deterministic fallback\.\s*/i, '')
          : undefined,
        intent: run.data.intent,
        confidence: run.data.confidence,
        evidenceRefs: run.data.evidence_refs,
        uncertainties: run.data.uncertainties,
        clarifyingQuestions: run.data.clarifying_questions,
        suggestedActions: run.data.suggested_actions,
        safetyFlags: run.data.safety_flags,
      };
      saveAgentMessages([...nextWithUser, agentMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[500px] flex-col gap-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              AI Career Agent
            </h1>
            <Badge tone="blue">career_agent.v1</Badge>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Grounded in your Career DNA ({targetTrack.title} · {readiness.overallScore}/100) with
            validated JSON contracts and offline fallback. Chat history persists locally.
          </p>
        </div>

        {storedMessages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAgentMessages}>
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </Button>
        )}
      </div>
      <AiDataNotice />

      <Card className="flex flex-1 flex-col overflow-hidden">
        <div
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label="AI Career Agent conversation"
          tabIndex={0}
          className="flex-1 space-y-4 overflow-y-auto p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:p-5"
        >
          {messages.map((msg) => {
            const isAgent = msg.sender === 'agent';
            const activeFlags = (msg.safetyFlags ?? []).filter((f) => f !== 'none');

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isAgent ? 'justify-start' : 'justify-end'}`}
              >
                {isAgent && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-indigo-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] rounded-xl border px-4 py-3 text-xs leading-relaxed sm:max-w-[78%] ${
                    isAgent
                      ? 'border-zinc-200 bg-zinc-50/70 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-200'
                      : 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.content}</div>

                  {isAgent && msg.fallbackReason && (
                    <p
                      role="status"
                      className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                    >
                      AI unavailable; showing the local fallback. {msg.fallbackReason}
                    </p>
                  )}

                  {isAgent && activeFlags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>Safety notice: {activeFlags.map((f) => f.replace(/_/g, ' ')).join(', ')}</span>
                    </div>
                  )}

                  {isAgent && msg.uncertainties && msg.uncertainties.length > 0 && (
                    <div className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                      Note: {msg.uncertainties[0]}
                    </div>
                  )}

                  {isAgent && msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {msg.suggestedActions.map((act, idx) => (
                        <button
                          key={`${act.title}-${idx}`}
                          type="button"
                          onClick={() => {
                            if (act.target_route && onNavigate) {
                              onNavigate(act.target_route);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-indigo-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-indigo-300 dark:hover:bg-zinc-800"
                        >
                          <span>{act.title}</span>
                          {act.target_route && <ArrowRight className="h-3 w-3" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {isAgent && msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-zinc-200/80 pt-2 dark:border-zinc-800">
                      {msg.clarifyingQuestions.map((q) => (
                        <button
                          key={q}
                          type="button"
                          disabled={loading}
                          onClick={() => void sendPrompt(q)}
                          className="rounded-md bg-white px-2 py-1 text-left text-[11px] text-zinc-600 underline-offset-2 hover:underline dark:bg-zinc-950 dark:text-zinc-400"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between gap-3 text-[10px] opacity-65">
                    <span>
                      {isAgent
                        ? msg.source === 'ai'
                          ? 'AI response · format checked'
                          : 'Grounded Local Fallback'
                        : dna.name || 'You'}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>
                </div>

                {!isAgent && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div role="status" aria-live="polite" className="flex items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
              <span>Consulting Career Agent against your Career DNA…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="space-y-2.5 border-t border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60 sm:p-4">
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(prompt)}
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              id="career-agent-prompt"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              aria-label="Message for the AI Career Agent"
              aria-describedby="ai-data-use-notice"
              placeholder="Ask about skill gaps, weekly study schedule, project ideas, or eligibility…"
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400"
            />
            <Button type="submit" size="md" disabled={loading || !input.trim()}>
              <Send className="h-3.5 w-3.5" />
              Send
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
