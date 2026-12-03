import React, { useState } from 'react';
import { FolderGit2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Badge, Button, Card } from '../components/ui/Card';
import { useCareerDNA } from '../hooks/useCareerDNA';
import type { ProjectComplexity, ProjectItem, ProjectStatus } from '../types/career';

export function ProjectsPage() {
  const { dna, addProject, updateProject, deleteProject } = useCareerDNA();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [complexity, setComplexity] = useState<ProjectComplexity>('Intermediate');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setSkillsText('Python, REST APIs, SQL');
    setStatus('In Progress');
    setComplexity('Intermediate');
    setEvidenceSummary('');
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
    setFormError('');
    setModalOpen(true);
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

    const payload = {
      title: title.trim(),
      description: description.trim(),
      skillsDemonstrated: skillsDemonstrated.length > 0 ? skillsDemonstrated : ['Software Engineering'],
      status,
      complexity,
      evidenceSummary:
        evidenceSummary.trim() || 'Documented repository and engineering notes in Career DNA.',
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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Project Portfolio</h1>
          <p className="mt-1 text-sm text-slate-400">
            Projects act as verified engineering proof inside Career DNA. Intermediate and
            production builds carry higher weight for internships.
          </p>
        </div>

        <Button size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          Add Project
        </Button>
      </div>

      {dna.projects.length === 0 ? (
        <Card className="border-dashed p-10 text-center">
          <FolderGit2 className="mx-auto h-8 w-8 text-slate-500" />
          <h2 className="mt-3 text-sm font-semibold text-white">No projects logged yet</h2>
          <p className="mt-1 text-xs text-slate-400">
            Add your coursework scripts, CLI utilities, or backend APIs to boost your Readiness
            Score.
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
                    <h2 className="text-base font-semibold text-white">{project.title}</h2>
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
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${project.title}`}
                      onClick={() => deleteProject(project.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">{project.description}</p>

                <div className="rounded-lg border border-slate-800 bg-[#080D1A] px-3 py-2 text-[11px] text-slate-400">
                  <span className="font-medium text-slate-300">Evidence: </span>
                  {project.evidenceSummary}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.skillsDemonstrated.map((skill) => (
                    <Badge key={skill} tone="slate">
                      {skill}
                    </Badge>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-slate-500">{project.updatedAt}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-lg border-slate-700 bg-[#0B1120] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-semibold text-white">
                {editingId ? 'Edit Project' : 'Add Project to Career DNA'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {formError && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-300">Project Title *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Campus Placement Prep REST API"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-300">Description *</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What problem does it solve and how is it engineered?"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-300">Status</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-300">Complexity Tier</span>
                  <select
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value as ProjectComplexity)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Production">Production</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-300">
                  Skills Demonstrated (comma-separated)
                </span>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Python, FastAPI, PostgreSQL"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-300">Engineering Proof / Evidence Note</span>
                <input
                  type="text"
                  value={evidenceSummary}
                  onChange={(e) => setEvidenceSummary(e.target.value)}
                  placeholder="e.g., 12 pytest API tests passing, Dockerized Postgres setup"
                  className="w-full rounded-lg border border-slate-700 bg-[#080D1A] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
                <Button type="button" variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  {editingId ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
