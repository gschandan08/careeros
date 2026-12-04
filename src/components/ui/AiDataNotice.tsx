import { Info } from 'lucide-react';

export function AiDataNotice() {
  return (
    <p
      id="ai-data-use-notice"
      role="note"
      className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-white/70 px-3 py-2 text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400"
    >
      <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
      <span>
        AI actions send the Career DNA fields needed for that feature to the provider configured for
        this deployment. Chat also sends your prompt and recent chat turns. Contact details and
        social or portfolio URLs are excluded from the profile snapshot; avoid entering sensitive
        information. CareerOS stores your profile and chat history in this browser, but provider
        retention follows that provider&apos;s policy. If AI is unavailable, a deterministic local
        fallback is used.
      </span>
    </p>
  );
}
