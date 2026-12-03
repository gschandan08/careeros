import { useState } from 'react';
import { Bookmark, BookmarkCheck, Info, Sparkles } from 'lucide-react';
import { Badge, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { OpportunityCategory } from '../types/career';

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Internship',
  'Hackathon',
  'Scholarship',
  'Competition',
];

export function OpportunitiesPage() {
  const { dna, opportunityMatches, toggleSavedOpportunity } = useCareerDNA();
  const [selectedCategory, setSelectedCategory] = useState<'All' | OpportunityCategory>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = opportunityMatches.filter((item) => {
    const catOk =
      selectedCategory === 'All' || item.opportunity.category === selectedCategory;
    const savedOk = !savedOnly || dna.savedOpportunityIds.includes(item.opportunity.id);
    return catOk && savedOk;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Matched Opportunities
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Ranked by compatibility with {dna.name || 'your'} Career DNA (year, CGPA, target track,
          and current skills).
        </p>
      </div>

      {/* Explicit Demo Notice */}
      <Card className="border-amber-500/30 bg-amber-500/5 p-4">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div className="text-xs leading-relaxed text-amber-100/90">
            <strong className="font-semibold text-amber-200">
              Demo Sample Opportunities Only:
            </strong>{' '}
            All listings below are illustrative Phase 1 sample entries designed to demonstrate Career
            DNA matching logic. No live deadlines, external application links, or active hiring
            claims are represented here.
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                  : 'border-slate-800 bg-[#0F1629] text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            savedOnly
              ? 'border-violet-500/50 bg-violet-500/15 text-violet-300'
              : 'border-slate-800 bg-[#0F1629] text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          Saved ({dna.savedOpportunityIds.length})
        </button>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed p-8 text-center text-xs text-slate-400">
          No sample opportunities match your current filter. Try clearing the Saved filter or
          switching categories.
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(({ opportunity, matchScore, reasons, gaps }) => {
            const isSaved = dna.savedOpportunityIds.includes(opportunity.id);
            return (
              <Card key={opportunity.id} hover className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          opportunity.category === 'Internship'
                            ? 'blue'
                            : opportunity.category === 'Hackathon'
                              ? 'violet'
                              : opportunity.category === 'Scholarship'
                                ? 'emerald'
                                : 'slate'
                        }
                      >
                        {opportunity.category}
                      </Badge>
                      <Badge tone="amber">Demo Sample</Badge>
                      <span className="text-xs text-slate-400">{opportunity.mode}</span>
                    </div>

                    <h2 className="text-base font-semibold text-white">{opportunity.title}</h2>
                    <p className="text-xs font-medium text-slate-400">
                      {opportunity.organization} · {opportunity.cycleNote}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-300">{opportunity.summary}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    <div className="rounded-lg border border-slate-700/80 bg-[#080D1A] px-3 py-1.5 text-right">
                      <div className="font-mono text-lg font-semibold text-blue-400">
                        {matchScore}%
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-500">
                        DNA Match
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSavedOpportunity(opportunity.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isSaved
                          ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                          : 'border-slate-700 bg-[#080D1A] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Matching explanation */}
                <div className="mt-4 grid gap-3 border-t border-slate-800/80 pt-3.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-800 bg-[#080D1A] p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Why this fits your Career DNA
                    </div>
                    <ul className="mt-1.5 space-y-1 text-slate-300">
                      {reasons.map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#080D1A] p-3 text-xs">
                    <div className="font-medium text-amber-300">Readiness Gaps to Close</div>
                    {gaps.length === 0 ? (
                      <p className="mt-1.5 text-slate-400">
                        No major baseline gaps detected for this sample profile.
                      </p>
                    ) : (
                      <ul className="mt-1.5 space-y-1 text-slate-300">
                        {gaps.map((g) => (
                          <li key={g}>• {g}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
