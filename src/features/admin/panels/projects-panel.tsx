"use client";

import { useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";

type Category = "web" | "mobile" | "full-stack" | "data" | "design" | "security";
type ProjectType = "flagship" | "independent" | "collaboration" | "experiment";
type PubStatus = "draft" | "published" | "archived";

export function ProjectsPanel() {
  const projectsPage = usePaginatedQuery(
    api.projects.listAdminProjects,
    {},
    { initialNumItems: 50 }
  );
  const mediaPage = usePaginatedQuery(
    api.media.listAdminMedia,
    {},
    { initialNumItems: 50 }
  );
  const createProject = useMutation(api.projects.createProject);
  const updateProject = useMutation(api.projects.updateProject);
  const archiveProject = useMutation(api.projects.archiveProject);

  const [editingId, setEditingId] = useState<Id<"projects"> | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("full-stack");
  const [projectType, setProjectType] = useState<ProjectType>("independent");
  const [ownerContribution, setOwnerContribution] = useState("");
  const [collaborationNote, setCollaborationNote] = useState("");
  const [technologiesText, setTechnologiesText] = useState("");
  const [coverMediaId, setCoverMediaId] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [featured, setFeatured] = useState(false);
  const [pubStatus, setPubStatus] = useState<PubStatus>("draft");
  const [sortOrder, setSortOrder] = useState("1");
  const [statusBanner, setStatusBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const images = mediaPage.results.filter((m) => m.type === "image");

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setDescription("");
    setCategory("full-stack");
    setProjectType("independent");
    setOwnerContribution("");
    setCollaborationNote("");
    setTechnologiesText("");
    setCoverMediaId("");
    setLiveUrl("");
    setRepoUrl("");
    setFeatured(false);
    setPubStatus("draft");
    setSortOrder("1");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setStatusBanner(null);

    const technologies = technologiesText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        await updateProject({
          id: editingId,
          title,
          slug,
          summary,
          description,
          category,
          projectType,
          ownerContribution,
          collaborationNote: collaborationNote || undefined,
          technologies,
          coverMediaId: coverMediaId
            ? (coverMediaId as Id<"media">)
            : undefined,
          mediaIds: [],
          liveUrl: liveUrl || undefined,
          repoUrl: repoUrl || undefined,
          featured,
          status: pubStatus,
          sortOrder: Number(sortOrder) || 1,
        });
        setStatusBanner({ tone: "success", message: `Updated project "${title}".` });
      } else {
        await createProject({
          title,
          slug,
          summary,
          description,
          category,
          projectType,
          ownerContribution,
          collaborationNote: collaborationNote || undefined,
          technologies,
          coverMediaId: coverMediaId
            ? (coverMediaId as Id<"media">)
            : undefined,
          mediaIds: [],
          liveUrl: liveUrl || undefined,
          repoUrl: repoUrl || undefined,
          featured,
          status: pubStatus,
          sortOrder: Number(sortOrder) || 1,
        });
        setStatusBanner({ tone: "success", message: `Created project "${title}".` });
      }
      resetForm();
    } catch (err) {
      setStatusBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to save project.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Projects &amp; Case Studies
          </h2>
          <p className="mt-1 text-sm text-muted">
            Create, edit, reorder, feature, and publish Vektolux and your other portfolio projects.
          </p>
        </div>
        {editingId ? (
          <Button variant="secondary" size="sm" onClick={resetForm}>
            Cancel Editing
          </Button>
        ) : null}
      </div>

      {statusBanner ? (
        <StatusBanner tone={statusBanner.tone} message={statusBanner.message} />
      ) : null}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="proj-title" label="Project Title">
              <AdminInput
                id="proj-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </AdminField>
            <AdminField id="proj-slug" label="URL Slug">
              <AdminInput
                id="proj-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="vektolux"
                required
              />
            </AdminField>
          </div>

          <AdminField id="proj-summary" label="Short Summary">
            <AdminTextarea
              id="proj-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </AdminField>

          <AdminField id="proj-description" label="Detailed Case Study">
            <AdminTextarea
              id="proj-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </AdminField>

          <div className="grid gap-4 sm:grid-cols-4">
            <AdminField id="proj-category" label="Category">
              <AdminSelect
                id="proj-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                <option value="full-stack">Full-Stack</option>
                <option value="web">Web</option>
                <option value="mobile">Mobile</option>
                <option value="data">Data</option>
                <option value="design">UI/UX Design</option>
                <option value="security">Cybersecurity</option>
              </AdminSelect>
            </AdminField>

            <AdminField id="proj-type" label="Project Type">
              <AdminSelect
                id="proj-type"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType)}
              >
                <option value="flagship">Flagship</option>
                <option value="independent">Independent</option>
                <option value="collaboration">Collaboration</option>
                <option value="experiment">Experiment</option>
              </AdminSelect>
            </AdminField>

            <AdminField id="proj-status" label="Status">
              <AdminSelect
                id="proj-status"
                value={pubStatus}
                onChange={(e) => setPubStatus(e.target.value as PubStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </AdminSelect>
            </AdminField>

            <AdminField id="proj-order" label="Sort Order">
              <AdminInput
                id="proj-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="proj-contribution" label="Owner Contribution">
              <AdminInput
                id="proj-contribution"
                value={ownerContribution}
                onChange={(e) => setOwnerContribution(e.target.value)}
                required
              />
            </AdminField>

            <AdminField id="proj-collab" label="Team Collaboration Note (Optional)">
              <AdminInput
                id="proj-collab"
                value={collaborationNote}
                onChange={(e) => setCollaborationNote(e.target.value)}
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField
              id="proj-techs"
              label="Technologies (comma-separated)"
              hint="Example: Next.js, TypeScript, Convex"
            >
              <AdminInput
                id="proj-techs"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
              />
            </AdminField>

            <AdminField id="proj-cover" label="Cover Image">
              <AdminSelect
                id="proj-cover"
                value={coverMediaId}
                onChange={(e) => setCoverMediaId(e.target.value)}
              >
                <option value="">No cover selected</option>
                {images.map((img) => (
                  <option key={img._id} value={img._id}>
                    {img.title}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="proj-live" label="Live Demo URL (Optional)">
              <AdminInput
                id="proj-live"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
              />
            </AdminField>
            <AdminField id="proj-repo" label="GitHub Repository URL (Optional)">
              <AdminInput
                id="proj-repo"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
            </AdminField>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Feature this project on the Homepage
          </label>

          <Button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
                ? "Save Project Changes"
                : "Create Project"}
          </Button>
        </form>
      </Card>

      {/* Existing Projects List */}
      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          All Portfolio Projects
        </h3>
        {projectsPage.results.length === 0 ? (
          <p className="text-sm text-muted">No projects saved in Convex yet.</p>
        ) : (
          <div className="divide-y divide-line">
            {projectsPage.results.map((project) => (
              <div
                key={project._id}
                className="flex flex-wrap items-center justify-between gap-4 py-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-semibold text-ink">
                      {project.title}
                    </span>
                    <Badge
                      variant={
                        project.status === "published" ? "accent" : "neutral"
                      }
                    >
                      {project.status}
                    </Badge>
                    {project.featured ? (
                      <Badge variant="outline">Featured</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    /{project.slug} · {project.projectType} · Order{" "}
                    {project.sortOrder}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditingId(project._id);
                      setTitle(project.title);
                      setSlug(project.slug);
                      setSummary(project.summary);
                      setDescription(project.description);
                      setCategory(project.category);
                      setProjectType(project.projectType);
                      setOwnerContribution(project.ownerContribution);
                      setCollaborationNote(project.collaborationNote ?? "");
                      setTechnologiesText(project.technologies.join(", "));
                      setCoverMediaId(project.coverMediaId ?? "");
                      setLiveUrl(project.liveUrl ?? "");
                      setRepoUrl(project.repoUrl ?? "");
                      setFeatured(project.featured);
                      setPubStatus(project.status);
                      setSortOrder(String(project.sortOrder));
                    }}
                  >
                    Edit
                  </Button>
                  {project.status !== "archived" ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        await archiveProject({ id: project._id });
                      }}
                    >
                      Archive
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
