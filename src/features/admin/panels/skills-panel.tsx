"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { Trash2 } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";

export function SkillsPanel() {
  const disciplines = useQuery(api.disciplines.listAdminDisciplines);
  const technologies = useQuery(api.technologies.listAdminTechnologies);

  const upsertDiscipline = useMutation(api.disciplines.upsertDiscipline);
  const createTechnology = useMutation(api.technologies.createTechnology);
  const updateTechnology = useMutation(api.technologies.updateTechnology);
  const deleteTechnology = useMutation(api.technologies.deleteTechnology);

  const [techName, setTechName] = useState("");
  const [techCategory, setTechCategory] = useState("Framework");
  const [techOrder, setTechOrder] = useState("1");
  const [techDisciplineId, setTechDisciplineId] = useState("");
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleAddTech = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);
    try {
      await createTechnology({
        name: techName,
        category: techCategory,
        visible: true,
        sortOrder: Number(techOrder) || 1,
        disciplineId: techDisciplineId
          ? (techDisciplineId as Id<"disciplines">)
          : undefined,
      });
      setTechName("");
      setBanner({ tone: "success", message: `Added technology "${techName}".` });
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to add technology.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Disciplines &amp; Technologies
        </h2>
        <p className="mt-1 text-sm text-muted">
          Manage your six professional disciplines and toggle or reorder displayed technologies without skill percentages.
        </p>
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          Add Technology
        </h3>
        <form onSubmit={handleAddTech} className="grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <AdminField id="tech-name" label="Name">
              <AdminInput
                id="tech-name"
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                placeholder="Flutter"
                required
              />
            </AdminField>
          </div>
          <div className="sm:col-span-3">
            <AdminField id="tech-cat" label="Category">
              <AdminInput
                id="tech-cat"
                value={techCategory}
                onChange={(e) => setTechCategory(e.target.value)}
                required
              />
            </AdminField>
          </div>
          <div className="sm:col-span-3">
            <AdminField id="tech-disc" label="Discipline">
              <AdminSelect
                id="tech-disc"
                value={techDisciplineId}
                onChange={(e) => setTechDisciplineId(e.target.value)}
              >
                <option value="">General</option>
                {(disciplines ?? []).map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>
          <div className="sm:col-span-2">
            <AdminField id="tech-order" label="Order">
              <AdminInput
                id="tech-order"
                type="number"
                value={techOrder}
                onChange={(e) => setTechOrder(e.target.value)}
              />
            </AdminField>
          </div>
          <div className="sm:col-span-12">
            <Button type="submit" size="sm">
              Add Technology
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          Technology Catalogue ({technologies?.length ?? 0})
        </h3>
        <div className="divide-y divide-line">
          {(technologies ?? [])
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((tech) => (
              <div
                key={tech._id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink">{tech.name}</span>
                  <Badge variant="neutral">{tech.category}</Badge>
                  <span className="text-xs text-muted">Order {tech.sortOrder}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await updateTechnology({
                        id: tech._id,
                        name: tech.name,
                        category: tech.category,
                        icon: tech.icon,
                        visible: !tech.visible,
                        sortOrder: tech.sortOrder,
                        disciplineId: tech.disciplineId,
                      });
                    }}
                  >
                    {tech.visible ? "Hide" : "Show"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${tech.name}`}
                    onClick={async () => {
                      if (!window.confirm(`Remove technology "${tech.name}"?`)) return;
                      await deleteTechnology({ id: tech._id });
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">
          Disciplines Visibility
        </h3>
        <div className="divide-y divide-line">
          {(disciplines ?? []).map((disc) => (
            <div
              key={disc._id}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
            >
              <div>
                <p className="font-medium text-ink">{disc.name}</p>
                <p className="text-xs text-muted">{disc.summary}</p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={async () => {
                  await upsertDiscipline({
                    id: disc._id,
                    name: disc.name,
                    slug: disc.slug,
                    summary: disc.summary,
                    description: disc.description,
                    icon: disc.icon,
                    focusAreas: disc.focusAreas,
                    visible: !disc.visible,
                    sortOrder: disc.sortOrder,
                  });
                }}
              >
                {disc.visible ? "Visible" : "Hidden"}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
