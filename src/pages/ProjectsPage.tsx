import React, { useState } from 'react';
import {
  ExternalLink,
  FolderGit2,
  GitBranch,
  Lightbulb,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card, SectionHeader } from '../components/ui/Card';
import { ModalDialog } from '../components/ui/ModalDialog';
import { useCareerDNA } from '../hooks/useCareerDNA';
import { ProjectPlanner } from '../components/practice/ProjectPlanner';
import { safeWebUrl } from '../guidance/practice';
import type {
  ProjectComplexity,
  ProjectIdeaTemplate,
  ProjectItem,
  ProjectStatus,
} from '../types/career';
import { getSuggestedProjectIdeas } from '../utils/careerCalculations';

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-400';

export function ProjectsPage() {
  const { dna, targetTrack, addProject, updateProject, deleteProject } = useCareerDNA();
  const suggestedIdeas = getSuggestedProjectIdeas(dna);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [complexity, setComplexity] = useState<ProjectComplexity>('Intermediate');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setSkillsText(targetTrack.requiredSkills.slice(0, 3).map((skill) => skill.name).join(', '));
    setStatus('In Progress');
    setComplexity('Intermediate');
    setEvidenceSummary('');
    setRepoUrl('');
    setDemoUrl('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (project: ProjectItem) => {
    setEditingId(project.id);
    setTitle(project.title);
    setDescription(project.description);
    setSkillsText(project.skillsDemonstrated.join(', '));
    setStatus(project.status);
    setComplexity(project.complexity);
    setEvidenceSummary(project.evidenceSummary);
    setRepoUrl(project.repoUrl ?? '');
    setDemoUrl(project.demoUrl ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const startFromIdea = (idea: ProjectIdeaTemplate) => {
    addProject({
      title: idea.title,
      description: idea.description,
      skillsDemonstrated: [...idea.skills],
      status: 'Planned',
      complexity: idea.complexity,
      evidenceSummary: `Planned deliverables: ${idea.deliverables.join('; ')}`,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('Project title and description are required.');
      return;
    }

    const skillsDemonstrated = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if ((repoUrl.trim() && !safeWebUrl(repoUrl)) || (demoUrl.trim() && !safeWebUrl(demoUrl))) {
      setFormError('Use an http or https URL without embedded credentials for project links.');
      return;
    }
    const payload = {
      title: title.trim(),
      description: description.trim(),
      skillsDemonstrated:
        skillsDemonstrated,
      status,
      complexity,
      evidenceSummary:
        evidenceSummary.trim(),
      repoUrl: repoUrl.trim() || undefined,
      demoUrl: demoUrl.trim() || undefined,
    };

    if (editingId) {
      updateProject(editingId, payload);
    } else {
      addProject(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Projects & Proof"
        subtitle="Turn learning into practical evidence: research, designs, reports, community work, prototypes, or software."
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add Project
          </Button>
        }
      />

      {/* Active Portfolio */}
      {dna.projects.length === 0 ? (
        <Card className="border-dashed p-10 text-center">
          <FolderGit2 className="mx-auto h-7 w-7 text-zinc-400" />
          <h2 className="mt-3 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            No projects logged yet
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Add your own project or start one of the matched builds below.
          </p>
          <Button className="mt-4" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add First Project
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {dna.projects.map((project) => (
            <Card key={project.id} hover className="flex flex-col justify-between p-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {project.title}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge
                        tone={
                          project.status === 'Completed'
                            ? 'emerald'
                            : project.status === 'In Progress'
                              ? 'blue'
                              : 'slate'
                        }
                      >
                        {project.status}
                      </Badge>
                      <Badge
                        tone={
                          project.complexity === 'Production'
                            ? 'violet'
                            : project.complexity === 'Intermediate'
                              ? 'blue'
                              : 'slate'
                        }
                      >
                        {project.complexity}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${project.title}`}
                      onClick={() => openEdit(project)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${project.title}`}
                      onClick={() => deleteProject(project.id)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {project.description}
                </p>

                <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                  <span className="font-medium text-zinc-900 dark:text-zinc-200">Evidence: </span>
                  {project.evidenceSummary || 'No evidence recorded yet. Add your actual contribution and outcomes using Edit.'}
                </div>

                {(project.repoUrl || project.demoUrl) && (
                  <div className="flex flex-wrap gap-3 text-xs">
                    {safeWebUrl(project.repoUrl) && (
                      <a
                        href={safeWebUrl(project.repoUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        Repository
                      </a>
                    )}
                    {safeWebUrl(project.demoUrl) && (
                      <a
                        href={safeWebUrl(project.demoUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Portfolio / Demo
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <div className="flex flex-wrap gap-1.5">
                  {project.skillsDemonstrated.map((skill) => (
                    <Badge key={skill} tone="slate">
                      {skill}
                    </Badge>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                  {project.updatedAt}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Matched Project Idea Suggestions */}
      {suggestedIdeas.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Matched Project Ideas for {targetTrack.title}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Scoped builds aligned to your current skill gaps — click to add as a Planned build.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {suggestedIdeas.map((idea) => (
              <Card key={idea.id} className="flex flex-col justify-between p-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="blue">{idea.complexity}</Badge>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      ~{idea.estimatedHours}h
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    {idea.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {idea.description}
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {idea.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <div className="flex flex-wrap gap-1">
                    {idea.skills.slice(0, 3).map((sk) => (
                      <Badge key={sk} tone="slate">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => startFromIdea(idea)}>
                    <Plus className="h-3.5 w-3.5" />
                    Start Build
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <ProjectPlanner />
      {/* Add / Edit Modal */}
      <ModalDialog
        open={modalOpen}
        title={editingId ? 'Edit Project' : 'Add Project to Career DNA'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          {formError && (
            <div
              id="project-form-error"
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
            >
              {formError}
            </div>
          )}

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">Project Title *</span>
            <input
              type="text"
              value={title}
              aria-invalid={Boolean(formError && !title.trim())}
              aria-describedby={formError && !title.trim() ? 'project-form-error' : undefined}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A title for your project or case study"
              className={INPUT_CLASS}
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">Description *</span>
            <textarea
              rows={3}
              value={description}
              aria-invalid={Boolean(formError && !description.trim())}
              aria-describedby={formError && !description.trim() ? 'project-form-error' : undefined}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problem does it address and what will you produce?"
              className={INPUT_CLASS}
            />
          </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Status</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className={INPUT_CLASS}
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Complexity Tier
                  </span>
                  <select
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value as ProjectComplexity)}
                    className={INPUT_CLASS}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Production">Production</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Skills Demonstrated (comma-separated)
                </span>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Research, communication, design, analysis, or other relevant skills"
                  className={INPUT_CLASS}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Repository / Source URL (Optional)
                  </span>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/user/repo"
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Portfolio / Demo URL (Optional)
                  </span>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://demo.example.com"
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Your Contribution / Evidence Note
                </span>
                <input
                  type="text"
                  value={evidenceSummary}
                  onChange={(e) => setEvidenceSummary(e.target.value)}
                  placeholder="Your actual work, review method, outcome, and limitations"
                  className={INPUT_CLASS}
                />
              </label>

          <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <Button type="button" variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {editingId ? 'Save Changes' : 'Create Project'}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
