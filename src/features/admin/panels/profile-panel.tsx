"use client";

import { useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { Trash2 } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import type { Doc, Id } from "../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";

function ProfileForm({
  initialProfile,
}: {
  initialProfile: Doc<"profile"> | null;
}) {
  const mediaPage = usePaginatedQuery(
    api.media.listAdminMedia,
    {},
    { initialNumItems: 50 }
  );
  const upsertProfile = useMutation(api.profile.upsertProfile);

  const [name, setName] = useState(initialProfile?.name ?? "");
  const [headline, setHeadline] = useState(initialProfile?.headline ?? "");
  const [biography, setBiography] = useState(initialProfile?.biography ?? "");
  const [location, setLocation] = useState(initialProfile?.location ?? "");
  const [publicEmail, setPublicEmail] = useState(
    initialProfile?.publicEmail ?? ""
  );
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp ?? "");
  const [portraitMediaId, setPortraitMediaId] = useState<string>(
    initialProfile?.portraitMediaId ?? ""
  );
  const [resumeMediaId, setResumeMediaId] = useState<string>(
    initialProfile?.resumeMediaId ?? ""
  );
  const [status, setStatus] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const images = mediaPage.results.filter((m) => m.type === "image");
  const documents = mediaPage.results.filter((m) => m.type === "document");

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await upsertProfile({
        name,
        headline,
        biography,
        location: location || undefined,
        publicEmail: publicEmail || undefined,
        whatsapp: whatsapp || undefined,
        portraitMediaId: portraitMediaId
          ? (portraitMediaId as Id<"media">)
          : undefined,
        resumeMediaId: resumeMediaId
          ? (resumeMediaId as Id<"media">)
          : undefined,
      });
      setStatus({ tone: "success", message: "Profile updated in Convex." });
    } catch (err) {
      setStatus({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to save profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {status ? <StatusBanner tone={status.tone} message={status.message} /> : null}

      <Card>
        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField id="profile-name" label="Public Display Name">
              <AdminInput
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </AdminField>

            <AdminField id="profile-location" label="Location">
              <AdminInput
                id="profile-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country"
              />
            </AdminField>
          </div>

          <AdminField id="profile-headline" label="Professional Headline">
            <AdminInput
              id="profile-headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
            />
          </AdminField>

          <AdminField id="profile-bio" label="Biography">
            <AdminTextarea
              id="profile-bio"
              rows={5}
              value={biography}
              onChange={(e) => setBiography(e.target.value)}
              required
            />
          </AdminField>

          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField id="profile-email" label="Public Contact Email">
              <AdminInput
                id="profile-email"
                type="email"
                value={publicEmail}
                onChange={(e) => setPublicEmail(e.target.value)}
                placeholder="you@domain.com"
              />
            </AdminField>

            <AdminField id="profile-whatsapp" label="WhatsApp Number or Link">
              <AdminInput
                id="profile-whatsapp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+232..."
              />
            </AdminField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField id="profile-portrait" label="About / Profile Portrait">
              <AdminSelect
                id="profile-portrait"
                value={portraitMediaId}
                onChange={(e) => setPortraitMediaId(e.target.value)}
              >
                <option value="">None selected</option>
                {images.map((img) => (
                  <option key={img._id} value={img._id}>
                    {img.title}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>

            <AdminField id="profile-resume" label="CV / Resume (PDF)">
              <AdminSelect
                id="profile-resume"
                value={resumeMediaId}
                onChange={(e) => setResumeMediaId(e.target.value)}
              >
                <option value="">Hidden (no CV selected)</option>
                {documents.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.title}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function ProfilePanel() {
  const profile = useQuery(api.profile.getAdminProfile);
  const timeline = useQuery(api.timelineEntries.listAdminTimeline);

  const upsertTimeline = useMutation(api.timelineEntries.upsertTimelineEntry);
  const deleteTimeline = useMutation(api.timelineEntries.deleteTimelineEntry);

  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");
  const [milestoneDesc, setMilestoneDesc] = useState("");
  const [milestoneOrder, setMilestoneOrder] = useState("1");
  const [milestoneStatus, setMilestoneStatus] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleAddMilestone = async (event: FormEvent) => {
    event.preventDefault();
    setMilestoneStatus(null);
    try {
      await upsertTimeline({
        title: milestoneTitle,
        dateLabel: milestoneDate,
        description: milestoneDesc,
        mediaIds: [],
        visible: true,
        sortOrder: Number(milestoneOrder) || 1,
      });
      setMilestoneTitle("");
      setMilestoneDate("");
      setMilestoneDesc("");
      setMilestoneStatus({ tone: "success", message: "Timeline milestone added." });
    } catch (err) {
      setMilestoneStatus({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to add milestone.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Profile &amp; About Manager
        </h2>
        <p className="mt-1 text-sm text-muted">
          Manage your public display name, biography, portrait, resume PDF, and timeline milestones.
        </p>
      </div>

      {profile === undefined ? (
        <Card>
          <p className="text-sm text-muted">Loading profile...</p>
        </Card>
      ) : (
        <ProfileForm
          key={profile?._id ? `${profile._id}-${profile.updatedAt}` : "new"}
          initialProfile={profile}
        />
      )}

      <Card className="space-y-6">
        <h3 className="font-display text-lg font-semibold text-ink">
          Journey &amp; Education Timeline
        </h3>

        {milestoneStatus ? (
          <StatusBanner
            tone={milestoneStatus.tone}
            message={milestoneStatus.message}
          />
        ) : null}

        <form
          onSubmit={handleAddMilestone}
          className="grid gap-4 rounded-xl bg-surface p-4 sm:grid-cols-12"
        >
          <div className="sm:col-span-5">
            <AdminField id="milestone-title" label="Milestone Title">
              <AdminInput
                id="milestone-title"
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                placeholder="Software Engineering — Limkokwing University"
                required
              />
            </AdminField>
          </div>
          <div className="sm:col-span-4">
            <AdminField id="milestone-date" label="Date / Label">
              <AdminInput
                id="milestone-date"
                value={milestoneDate}
                onChange={(e) => setMilestoneDate(e.target.value)}
                placeholder="Third-Year Student"
                required
              />
            </AdminField>
          </div>
          <div className="sm:col-span-3">
            <AdminField id="milestone-order" label="Sort Order">
              <AdminInput
                id="milestone-order"
                type="number"
                value={milestoneOrder}
                onChange={(e) => setMilestoneOrder(e.target.value)}
              />
            </AdminField>
          </div>
          <div className="sm:col-span-12">
            <AdminField id="milestone-desc" label="Description">
              <AdminTextarea
                id="milestone-desc"
                rows={2}
                value={milestoneDesc}
                onChange={(e) => setMilestoneDesc(e.target.value)}
                required
              />
            </AdminField>
          </div>
          <div className="sm:col-span-12">
            <Button type="submit" size="sm">
              Add Milestone
            </Button>
          </div>
        </form>

        <div className="divide-y divide-line">
          {(timeline ?? []).map((item) => (
            <div
              key={item._id}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  {item.dateLabel} · Order {item.sortOrder}
                </p>
                <p className="font-display text-base font-semibold text-ink">
                  {item.title}
                </p>
                <p className="text-sm text-muted">{item.description}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete ${item.title}`}
                onClick={async () => {
                  if (!window.confirm(`Delete milestone "${item.title}"?`)) return;
                  await deleteTimeline({ id: item._id });
                }}
              >
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
