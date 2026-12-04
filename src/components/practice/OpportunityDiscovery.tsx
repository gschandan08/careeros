import { OPPORTUNITY_DIRECTORY, getDeadlineReminders } from '../../guidance/practice';
import { useCareerDNA } from '../../hooks/useCareerDNA';
import type { OpportunityCategory } from '../../types/career';
import { Badge, Card } from '../ui/Card';

export function OpportunityDiscovery({
  category,
  savedOnly,
}: {
  category: 'All' | OpportunityCategory;
  savedOnly: boolean;
}) {
  const { dna, targetTrack } = useCareerDNA();
  const portals = OPPORTUNITY_DIRECTORY.filter(
    (portal) => category === 'All' || portal.categories.includes(category)
  );
  const reminders = getDeadlineReminders(dna);
  return (
    <div className="space-y-4">
      <Card className="space-y-2 p-4">
        <h2 className="text-sm font-semibold">Your deadline reminders</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          User-entered dates only, compared with your local calendar date. Shown when due within
          seven days or overdue; archived entries and offers are excluded. No background
          notifications, emails, or automatic applications.
        </p>
        <div role="status" className="space-y-2 text-xs">
          {reminders.length ? (
            reminders.map((reminder) => (
              <p key={reminder.id}>
                <strong>{reminder.title}</strong> · {reminder.label} · {reminder.deadline}
              </p>
            ))
          ) : (
            <p>
              No deadlines due in the next seven days. Add a deadline to a personal listing or its
              tracker below.
            </p>
          )}
        </div>
      </Card>
      {!savedOnly && (
        <section className="space-y-3" aria-labelledby="opportunity-directory-heading">
          <h2 id="opportunity-directory-heading" className="text-sm font-semibold">
            Official discovery directory
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Directories, not live listings. Search for{' '}
            {targetTrack.title === 'Exploring careers' ? 'your interests' : targetTrack.title} and
            related sectors, then copy the actual posting and requirements into your local tracker.
            Portal inclusion is not an endorsement of every host or a guarantee of eligibility.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {portals.map((portal) => (
              <Card key={portal.id} className="space-y-2 p-4">
                <Badge tone="blue">Official portal · no live deadline</Badge>
                <h3 className="text-sm font-semibold">
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-700 underline dark:text-indigo-300"
                  >
                    {portal.title}
                  </a>
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{portal.description}</p>
              </Card>
            ))}
          </div>
          {!portals.length && (
            <Card className="p-4 text-xs">
              No verified portal is curated for this category yet. Check official notices from your
              institution, relevant professional body, employer, or programme host, then add a
              posting to the local tracker. We do not invent events to fill a category.
            </Card>
          )}
          <p className="text-xs text-amber-800 dark:text-amber-300">
            Before applying, verify the original host, education and age rules, location, work
            rights, dates, costs, and safety. For regulated work, confirm qualification and
            registration requirements. Do not share Aadhaar, banking credentials, or private
            documents in CareerOS notes.
          </p>
        </section>
      )}
    </div>
  );
}
