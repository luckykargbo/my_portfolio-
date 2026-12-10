"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { Bot, Check, Copy, KeyRound, Trash2, Video } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import {
  extractYouTubeVideoId,
  isYouTubeShortUrl,
  parseYouTubeVideosFromSettings,
  type YouTubeVideoItem,
} from "@/lib/youtube";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";

const SOCIAL_KEYS = [
  { key: "social_github", label: "GitHub URL" },
  { key: "social_linkedin", label: "LinkedIn URL" },
  { key: "social_x", label: "X / Twitter URL" },
  { key: "social_instagram", label: "Instagram URL" },
  { key: "social_youtube", label: "YouTube URL" },
] as const;

function SettingsForm({
  initialSettings,
}: {
  initialSettings: Doc<"siteSettings">[];
}) {
  const upsertSetting = useMutation(api.siteSettings.upsertSiteSetting);

  const initialSocials: Record<string, string> = {};
  let initialLearning = true;
  let initialSeoTitle = "";
  let initialSeoDesc = "";

  for (const row of initialSettings) {
    if (row.key.startsWith("social_")) {
      initialSocials[row.key] = row.stringValue ?? "";
    } else if (row.key === "feature_learning_hub") {
      initialLearning = row.booleanValue ?? true;
    } else if (row.key === "seo_default_title") {
      initialSeoTitle = row.stringValue ?? "";
    } else if (row.key === "seo_default_description") {
      initialSeoDesc = row.stringValue ?? "";
    }
  }

  const [socialValues, setSocialValues] =
    useState<Record<string, string>>(initialSocials);
  const [learningEnabled, setLearningEnabled] = useState(initialLearning);
  const [seoTitle, setSeoTitle] = useState(initialSeoTitle);
  const [seoDescription, setSeoDescription] = useState(initialSeoDesc);
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleSaveSettings = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);
    try {
      for (const item of SOCIAL_KEYS) {
        await upsertSetting({
          key: item.key,
          valueType: "url",
          stringValue: socialValues[item.key] || undefined,
        });
      }
      await upsertSetting({
        key: "feature_learning_hub",
        valueType: "boolean",
        booleanValue: learningEnabled,
      });
      await upsertSetting({
        key: "seo_default_title",
        valueType: "string",
        stringValue: seoTitle || undefined,
      });
      await upsertSetting({
        key: "seo_default_description",
        valueType: "string",
        stringValue: seoDescription || undefined,
      });
      setBanner({ tone: "success", message: "Website settings saved." });
    } catch (err) {
      setBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to save settings.",
      });
    }
  };

  return (
    <div className="space-y-4">
      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}
      <Card>
        <form onSubmit={handleSaveSettings} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_KEYS.map((item) => (
              <AdminField key={item.key} id={item.key} label={item.label}>
                <AdminInput
                  id={item.key}
                  type="url"
                  value={socialValues[item.key] ?? ""}
                  onChange={(e) =>
                    setSocialValues((prev) => ({
                      ...prev,
                      [item.key]: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                />
              </AdminField>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="seo-title" label="Default SEO Title">
              <AdminInput
                id="seo-title"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
              />
            </AdminField>
            <AdminField id="seo-desc" label="Default SEO Description">
              <AdminInput
                id="seo-desc"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
              />
            </AdminField>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={learningEnabled}
              onChange={(e) => setLearningEnabled(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Enable public Learning Hub (/learning)
          </label>

          <Button type="submit">Save Website Settings</Button>
        </form>
      </Card>
    </div>
  );
}

function YouTubeVideosManager({
  initialSettings,
}: {
  initialSettings: Doc<"siteSettings">[];
}) {
  const upsertYoutubeVideos = useMutation(api.siteSettings.upsertYoutubeVideos);
  const [videos, setVideos] = useState<YouTubeVideoItem[]>(() =>
    parseYouTubeVideosFromSettings(initialSettings)
  );
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const persistVideos = async (next: YouTubeVideoItem[], msg: string) => {
    setSaving(true);
    setBanner(null);
    try {
      await upsertYoutubeVideos({ videos: next });
      setVideos(next);
      setBanner({ tone: "success", message: msg });
    } catch (err) {
      setBanner({
        tone: "error",
        message:
          err instanceof Error ? err.message : "Failed to save YouTube videos.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddVideo = async (event: FormEvent) => {
    event.preventDefault();
    const videoId = extractYouTubeVideoId(newUrl);
    if (!videoId) {
      setBanner({
        tone: "error",
        message:
          "Enter a valid YouTube or YouTube Shorts link (e.g. https://youtube.com/shorts/R63PmbD99Hs).",
      });
      return;
    }

    const item: YouTubeVideoItem = {
      id: `yt-${Date.now()}`,
      title: newTitle.trim() || "YouTube Video",
      url: newUrl.trim(),
      description: newDescription.trim(),
      isShort: isYouTubeShortUrl(newUrl),
      visible: true,
    };

    const next = [...videos, item];
    setNewTitle("");
    setNewUrl("");
    setNewDescription("");
    await persistVideos(next, "YouTube video added and published.");
  };

  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-2">
        <Video className="h-5 w-5 text-red-600" aria-hidden="true" />
        <div>
          <h3 className="font-display text-lg font-semibold text-ink">
            Watch from YouTube Videos &amp; Shorts
          </h3>
          <p className="text-xs text-muted">
            Add YouTube or Shorts URLs to embed directly on your Homepage and Gallery. Remove or hide any video anytime.
          </p>
        </div>
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      <form onSubmit={handleAddVideo} className="grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <AdminField id="yt-title" label="Video Title">
            <AdminInput
              id="yt-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Featured Highlight"
              required
            />
          </AdminField>
        </div>
        <div className="sm:col-span-5">
          <AdminField id="yt-url" label="YouTube / Shorts URL">
            <AdminInput
              id="yt-url"
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/..."
              required
            />
          </AdminField>
        </div>
        <div className="sm:col-span-3">
          <AdminField id="yt-desc" label="Short Caption (Optional)">
            <AdminInput
              id="yt-desc"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Brief note"
            />
          </AdminField>
        </div>
        <div className="sm:col-span-12">
          <Button type="submit" size="sm" disabled={saving}>
            Add YouTube Video
          </Button>
        </div>
      </form>

      <div className="divide-y divide-line">
        {videos.length === 0 ? (
          <p className="py-3 text-xs text-muted">
            No YouTube videos listed. Add a YouTube link above to show the Watch from YouTube section.
          </p>
        ) : (
          videos.map((video) => (
            <div
              key={video.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">
                  {video.title}{" "}
                  {video.isShort ? (
                    <Badge variant="neutral" className="ml-1">
                      Shorts
                    </Badge>
                  ) : null}
                </p>
                <p className="truncate font-mono text-xs text-muted">
                  {video.url}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => {
                    const next = videos.map((v) =>
                      v.id === video.id ? { ...v, visible: !v.visible } : v
                    );
                    void persistVideos(
                      next,
                      video.visible ? "Video hidden from public site." : "Video shown on public site."
                    );
                  }}
                >
                  {video.visible ? "Visible" : "Hidden"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  aria-label={`Remove ${video.title}`}
                  onClick={() => {
                    const next = videos.filter((v) => v.id !== video.id);
                    void persistVideos(next, "YouTube video removed.");
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

const AI_SCOPE_OPTIONS = [
  { value: "read:portfolio", label: "Read Portfolio (Summary & Projects)" },
  { value: "write:themes", label: "Change Themes, GUI Layout & Thunder FX" },
  { value: "write:content", label: "Update Homepage Copy" },
  { value: "write:projects", label: "Create Projects" },
  { value: "write:albums", label: "Create Photo Albums" },
  { value: "write:youtube", label: "Manage YouTube Videos" },
] as const;

function AiAgentKeysManager() {
  const keys = useQuery(api.agentKeys.listAgentKeys);
  const createKey = useMutation(api.agentKeys.createAgentKey);
  const setKeyActive = useMutation(api.agentKeys.setAgentKeyActive);
  const deleteKey = useMutation(api.agentKeys.deleteAgentKey);

  const [agentName, setAgentName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    "read:portfolio",
    "write:themes",
  ]);
  const [createdKey, setCreatedKey] = useState<{
    rawKey: string;
    name: string;
    scopes: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setBanner(null);
    setCreatedKey(null);
    try {
      const result = await createKey({
        name: agentName,
        scopes: selectedScopes,
      });
      setCreatedKey({
        rawKey: result.rawKey,
        name: result.name,
        scopes: result.scopes,
      });
      setAgentName("");
      setBanner({
        tone: "success",
        message: `Generated AI access key for "${result.name}". Copy it now — it will not be shown again.`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message:
          err instanceof Error ? err.message : "Failed to generate AI access key.",
      });
    } finally {
      setCreating(false);
    }
  };

  const originUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://lucky-personal-portfolio.netlify.app";
  const endpointUrl = `${originUrl}/api/agent/v1`;
  const mcpUrl = `${originUrl}/api/mcp`;
  const openApiUrl = `${originUrl}/api/agent/openapi.json`;

  return (
    <Card className="space-y-5">
      <div className="flex items-start gap-2.5">
        <Bot className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
        <div className="min-w-0 space-y-2">
          <h3 className="font-display text-lg font-semibold text-ink">
            Universal AI Agent Access Keys (Owner Only)
          </h3>
          <p className="text-xs text-muted">
            Grant scoped access to <strong>Claude</strong>, <strong>Claude Code</strong>,{" "}
            <strong>ChatGPT</strong>, <strong>Gemini</strong>, <strong>Antigravity</strong>,{" "}
            <strong>Cursor</strong>, or any custom AI using SHA-256 hashed Bearer keys:
          </p>
          <div className="space-y-1 rounded-xl border border-line bg-surface/70 p-2.5 font-mono text-[11px] text-ink">
            <p className="truncate">
              <span className="text-muted">Remote MCP:</span> {mcpUrl}
            </p>
            <p className="truncate">
              <span className="text-muted">OpenAPI Spec:</span> {openApiUrl}
            </p>
            <p className="truncate">
              <span className="text-muted">REST API:</span> {endpointUrl}
            </p>
          </div>
        </div>
      </div>

      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}

      {createdKey ? (
        <div className="space-y-2.5 rounded-xl border border-accent/40 bg-accent-soft/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              New Key for {createdKey.name} (shown once)
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={async () => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  await navigator.clipboard.writeText(createdKey.rawKey);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 2000);
                }
              }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Key
                </>
              )}
            </Button>
          </div>
          <code className="block overflow-x-auto rounded-lg border border-line bg-canvas p-2.5 font-mono text-xs text-ink">
            {createdKey.rawKey}
          </code>
          <p className="text-[11px] text-muted">
            Send with header{" "}
            <code className="font-mono text-ink">
              Authorization: Bearer {createdKey.rawKey.slice(0, 14)}...
            </code>{" "}
            to <code className="font-mono text-ink">GET/POST {endpointUrl}</code>.
          </p>
        </div>
      ) : null}

      <form onSubmit={handleCreate} className="space-y-4">
        <AdminField
          id="ai-agent-name"
          label="AI Assistant Name"
          hint="Label which AI or automation receives this key."
        >
          <AdminInput
            id="ai-agent-name"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="e.g. Claude Assistant, ChatGPT, Gemini Agent"
            required
          />
        </AdminField>

        <div className="space-y-2">
          <p className="text-xs font-medium text-ink">Allowed Permissions</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {AI_SCOPE_OPTIONS.map((scope) => (
              <label
                key={scope.value}
                className="flex items-center gap-2 rounded-lg border border-line bg-surface/60 px-3 py-2 text-xs text-ink"
              >
                <input
                  type="checkbox"
                  checked={selectedScopes.includes(scope.value)}
                  onChange={() => toggleScope(scope.value)}
                  className="h-4 w-4 accent-accent"
                />
                <span>{scope.label}</span>
              </label>
            ))}
          </div>
        </div>

        <Button type="submit" size="sm" disabled={creating || selectedScopes.length === 0}>
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          {creating ? "Generating..." : "Generate AI Access Key"}
        </Button>
      </form>

      <div className="divide-y divide-line">
        {(keys ?? []).length === 0 ? (
          <p className="py-3 text-xs text-muted">
            No AI access keys issued yet. Create one above whenever you want an AI
            to help manage your site.
          </p>
        ) : (
          (keys ?? []).map((item) => (
            <div
              key={item._id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{item.name}</span>
                  <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
                    {item.keyPrefix}
                  </code>
                  <Badge variant={item.active ? "accent" : "neutral"}>
                    {item.active ? "Active" : "Revoked"}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1">
                  {item.scopes.map((sc) => (
                    <Badge key={sc} variant="outline" className="text-[10px]">
                      {sc}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await setKeyActive({ id: item._id, active: !item.active });
                    setBanner({
                      tone: "success",
                      message: item.active
                        ? `Revoked access for "${item.name}".`
                        : `Reactivated access for "${item.name}".`,
                    });
                  }}
                >
                  {item.active ? "Revoke" : "Reactivate"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  aria-label={`Delete key for ${item.name}`}
                  onClick={async () => {
                    await deleteKey({ id: item._id });
                    setBanner({
                      tone: "success",
                      message: `Deleted key for "${item.name}".`,
                    });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

interface SettingsPanelProps {
  currentRole: "owner" | "editor";
}

export function SettingsPanel({ currentRole }: SettingsPanelProps) {
  const settings = useQuery(api.siteSettings.listAdminSiteSettings);
  const admins = useQuery(
    api.admins.listAdmins,
    currentRole === "owner" ? {} : "skip"
  );
  const upsertAdmin = useMutation(api.admins.upsertAdmin);

  const [newAdminSubject, setNewAdminSubject] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"owner" | "editor">("editor");
  const [adminBanner, setAdminBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleAddAdmin = async (event: FormEvent) => {
    event.preventDefault();
    setAdminBanner(null);
    try {
      await upsertAdmin({
        authSubject: newAdminSubject,
        email: newAdminEmail,
        role: newAdminRole,
        active: true,
      });
      setNewAdminSubject("");
      setNewAdminEmail("");
      setAdminBanner({
        tone: "success",
        message: "Administrator access updated.",
      });
    } catch (err) {
      setAdminBanner({
        tone: "error",
        message: err instanceof Error ? err.message : "Failed to update admin.",
      });
    }
  };

  const settingsVersionKey = settings
    ? settings.map((s) => `${s.key}:${s.updatedAt}`).join("|")
    : "loading";

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Social Media &amp; Website Settings
        </h2>
        <p className="mt-1 text-sm text-muted">
          Configure social URLs, SEO defaults, Learning Hub visibility, and owner-controlled admin roles.
        </p>
      </div>

      {settings === undefined ? (
        <Card>
          <p className="text-sm text-muted">Loading website settings...</p>
        </Card>
      ) : (
        <>
          <SettingsForm key={settingsVersionKey} initialSettings={settings} />
          <YouTubeVideosManager
            key={`yt-${settingsVersionKey}`}
            initialSettings={settings}
          />
        </>
      )}

      {currentRole === "owner" ? (
        <>
          <AiAgentKeysManager />
          <Card className="space-y-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">
              Authorized Administrators (Owner Only)
            </h3>
            <p className="text-xs text-muted">
              Only Clerk users listed here can access CMS mutations. Public self-registration is disabled.
            </p>
          </div>

          {adminBanner ? (
            <StatusBanner
              tone={adminBanner.tone}
              message={adminBanner.message}
            />
          ) : null}

          <form onSubmit={handleAddAdmin} className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <AdminField id="adm-sub" label="Clerk User Subject (user_...)">
                <AdminInput
                  id="adm-sub"
                  value={newAdminSubject}
                  onChange={(e) => setNewAdminSubject(e.target.value)}
                  required
                />
              </AdminField>
            </div>
            <div className="sm:col-span-4">
              <AdminField id="adm-email" label="Email">
                <AdminInput
                  id="adm-email"
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  required
                />
              </AdminField>
            </div>
            <div className="sm:col-span-3">
              <AdminField id="adm-role" label="Role">
                <AdminSelect
                  id="adm-role"
                  value={newAdminRole}
                  onChange={(e) =>
                    setNewAdminRole(e.target.value as "owner" | "editor")
                  }
                >
                  <option value="editor">Editor</option>
                  <option value="owner">Owner</option>
                </AdminSelect>
              </AdminField>
            </div>
            <div className="sm:col-span-12">
              <Button type="submit" size="sm">
                Save Administrator
              </Button>
            </div>
          </form>

          <div className="divide-y divide-line">
            {(admins ?? []).map((adm) => (
              <div
                key={adm._id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium text-ink">{adm.email}</span>{" "}
                  <span className="font-mono text-xs text-muted">
                    ({adm.authSubject})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={adm.role === "owner" ? "accent" : "neutral"}>
                    {adm.role}
                  </Badge>
                  <Badge variant={adm.active ? "outline" : "neutral"}>
                    {adm.active ? "Active" : "Disabled"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
        </>
      ) : null}
    </div>
  );
}
