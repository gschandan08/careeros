import React, { useState } from 'react';
import { Bot, Cpu, Send, User } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { generateSimulatedAgentReply } from '../services/aiAgentService';
import type { AgentMessage } from '../types/career';

const SUGGESTED_PROMPTS = [
  'Audit my internship readiness',
  'Build a 2-hour/day study plan',
  'What project should I build next?',
  'Compare Backend vs AI tracks for me',
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AgentPage() {
  const { dna, readiness } = useCareerDNA();

  const [messages, setMessages] = useState<AgentMessage[]>(() => [
    {
      id: 'msg-welcome',
      sender: 'agent',
      content: `Phase 1 Local Career Agent ready. I am reading live from ${
        dna.name || 'your'
      } Career DNA (${dna.academic.degree} ${dna.academic.branch}, ${
        dna.academic.year
      }, Readiness ${readiness.overallScore}/100).\n\nNote: This is a deterministic Phase 1 simulation — Gemini API integration will connect in Phase 2.`,
      timestamp: 'Now',
      referencedSnapshot: {
        readinessScore: readiness.overallScore,
        goal: dna.primaryGoal,
      },
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const reply = await generateSimulatedAgentReply(trimmed, dna);
      const agentMsg: AgentMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        referencedSnapshot: {
          readinessScore: readiness.overallScore,
          goal: dna.primaryGoal,
        },
      };
      setMessages((prev) => [...prev, agentMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[480px] flex-col gap-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-white">AI Career Agent</h1>
            <Badge tone="violet">Phase 1 Local Simulation</Badge>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Reads your live Career DNA state locally. No external LLM or Gemini API is called in
            Phase 1.
          </p>
        </div>

        <div className="flex max-w-full items-center gap-2 self-start rounded-lg border border-slate-800 bg-[#0F1629] px-3 py-1.5 text-xs text-slate-300 sm:self-auto">
          <Cpu className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          <span className="truncate">Context: {dna.name || 'Student'} · {readiness.overallScore}/100 DNA</span>
        </div>
      </div>

      {/* Chat Container */}
      <Card className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {messages.map((msg) => {
            const isAgent = msg.sender === 'agent';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isAgent ? 'justify-start' : 'justify-end'}`}
              >
                {isAgent && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl border px-4 py-3 text-xs leading-relaxed sm:max-w-[75%] ${
                    isAgent
                      ? 'border-slate-800 bg-[#080D1A] text-slate-200'
                      : 'border-blue-500/30 bg-blue-600/20 text-blue-50'
                  }`}
                >
                  <div className="whitespace-pre-line">{renderFormattedText(msg.content)}</div>
                  <div className="mt-2 flex items-center justify-between gap-4 text-[10px] text-slate-500">
                    <span>{isAgent ? 'Simulated Advisor (Local)' : dna.name || 'You'}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                </div>

                {!isAgent && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                <Bot className="h-4 w-4 animate-pulse" />
              </div>
              <span>Analyzing Career DNA locally...</span>
            </div>
          )}
        </div>

        {/* Prompt chips & composer */}
        <div className="border-t border-slate-800/80 bg-[#0B1120] p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(prompt)}
                className="rounded-lg border border-slate-700/80 bg-[#0F1629] px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-blue-500/50 hover:text-white disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your readiness score, study plan, next project, or career track..."
              className="flex-1 rounded-lg border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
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
