"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Copy,
  Trash2,
  Edit3,
  ExternalLink,
  PenLine,
  LogIn,
  LogOut,
  Cloud,
  HardDrive,
  Heart,
  Clock,
} from "lucide-react";
import type { User } from "firebase/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { useEditorStore } from "@/store/editor-store";
import { ALL_TEMPLATES } from "@/templates";
import { TemplateThumbnail } from "@/components/templates/template-thumbnail";
import { formatRelativeTime } from "@/lib/utils";
import { ReadmeType } from "@/types/readme";
import { validateProjectTitle } from "@/lib/validators";
import { useToast } from "@/components/ui/toast";
import {
  isFirebaseConfigured,
  loadProjectsFromCloud,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from "@/lib/firebase";

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();

  const hydrate = useEditorStore((s) => s.hydrate);
  const projects = useEditorStore((s) => s.projects);
  const favoriteTemplateIds = useEditorStore((s) => s.favoriteTemplateIds);
  const createProject = useEditorStore((s) => s.createProject);
  const createProjectFromTemplate = useEditorStore((s) => s.createProjectFromTemplate);
  const renameProject = useEditorStore((s) => s.renameProject);
  const duplicateProject = useEditorStore((s) => s.duplicateProject);
  const deleteProject = useEditorStore((s) => s.deleteProject);
  const setUserId = useEditorStore((s) => s.setUserId);
  const setProjectsFromCloud = useEditorStore((s) => s.setProjectsFromCloud);

  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ReadmeType>("profile");
  const [newDesc, setNewDesc] = useState("");
  const [titleError, setTitleError] = useState<string | null>(null);

  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [user, setUser] = useState<User | null>(null);
  const firebaseReady = isFirebaseConfigured();

  useEffect(() => {
    hydrate();
    const unsub = subscribeAuthState(async (u) => {
      setUser(u);
      setUserId(u?.uid ?? null);
      if (u) {
        try {
          const cloud = await loadProjectsFromCloud(u.uid);
          setProjectsFromCloud(cloud);
        } catch {
          // fallback to local
        }
      }
    });
    return () => unsub();
  }, [hydrate, setUserId, setProjectsFromCloud]);

  const sortedProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...projects]
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [projects, search]);

  const savedTemplates = useMemo(
    () => ALL_TEMPLATES.filter((t) => favoriteTemplateIds.includes(t.id)),
    [favoriteTemplateIds]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateProjectTitle(newTitle);
    if (!check.valid) {
      setTitleError(check.error || "Invalid title");
      return;
    }
    const proj = createProject({
      title: newTitle,
      description: newDesc,
      type: newType,
    });
    setCreateOpen(false);
    setNewTitle("");
    setNewDesc("");
    setTitleError(null);
    router.push(`/editor/${proj.id}`);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameId) return;
    const check = validateProjectTitle(renameValue);
    if (!check.valid) {
      toast({ title: "Invalid name", description: check.error, type: "error" });
      return;
    }
    renameProject(renameId, renameValue);
    setRenameId(null);
    toast({ title: "Project renamed", type: "success" });
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      toast({ title: "Signed in with Google", type: "success" });
    } catch (err) {
      toast({
        title: "Sign-in unavailable",
        description:
          err instanceof Error
            ? err.message
            : "Configure Firebase environment variables to enable cloud sync.",
        type: "info",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border-2 border-[#171717] bg-white shadow-[5px_5px_0_#171717] p-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {user ? `Welcome back, ${user.displayName || "Developer"}` : "README Workspace"}
              </h1>
              <Badge variant={user ? "success" : "outline"} className="gap-1">
                {user ? <Cloud className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
                {user ? "Cloud Synced" : "Local Mode"}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Manage your GitHub Profile, Repository, Project, and Organization READMEs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {firebaseReady && !user && (
              <Button variant="secondary" onClick={handleGoogleSignIn}>
                <LogIn className="h-4 w-4" />
                Sign in with Google
              </Button>
            )}
            {user && (
              <Button
                variant="secondary"
                onClick={async () => {
                  await signOutUser();
                  toast({ title: "Signed out", type: "info" });
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            )}
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create New README
            </Button>
          </div>
        </div>

        {/* Projects Search & List */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-lg font-semibold">Your README Projects ({sortedProjects.length})</h2>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="pl-9"
              />
            </div>
          </div>

          {sortedProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-12 text-center space-y-3">
              <p className="font-medium">No README projects found</p>
              <p className="text-sm text-[var(--text-secondary)]">
                Create a new README from scratch or pick a template from the marketplace.
              </p>
              <div className="flex justify-center gap-2">
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  Create New README
                </Button>
                <Link href="/templates">
                  <Button size="sm" variant="secondary">
                    Browse Templates
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {sortedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717] p-5 flex flex-col justify-between space-y-4 hover:border-[var(--accent)]/45 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="accent" className="capitalize">
                        {proj.type}
                      </Badge>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        Edited {formatRelativeTime(proj.updatedAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-base truncate">{proj.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {proj.description || "Custom GitHub README"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/editor/${proj.id}`}>
                        <Button size="sm">
                          <PenLine className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </Link>
                      <Link href={`/preview/${proj.id}`}>
                        <Button size="sm" variant="secondary" aria-label="Preview project">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        title="Rename project"
                        aria-label="Rename project"
                        onClick={() => {
                          setRenameId(proj.id);
                          setRenameValue(proj.title);
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        title="Duplicate project"
                        aria-label="Duplicate project"
                        onClick={() => {
                          const dup = duplicateProject(proj.id);
                          if (dup) toast({ title: "Project duplicated", type: "success" });
                        }}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="hover:text-rose-400"
                        title="Delete project"
                        aria-label="Delete project"
                        onClick={() => {
                          deleteProject(proj.id);
                          toast({ title: "Project deleted", type: "info" });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Templates */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-400" />
              <h2 className="text-lg font-semibold">Saved Templates ({savedTemplates.length})</h2>
            </div>
            <Link href="/templates">
              <Button variant="ghost" size="sm">
                Explore Marketplace
              </Button>
            </Link>
          </div>

          {savedTemplates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-8 text-center text-sm text-[var(--text-secondary)]">
              You haven&apos;t favorited any templates yet. Visit the{" "}
              <Link href="/templates" className="text-[var(--accent)] hover:underline">
                Template Marketplace
              </Link>{" "}
              and click the heart icon on any template to save it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717] overflow-hidden flex flex-col"
                >
                  <TemplateThumbnail template={tpl} />
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm">{tpl.name}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">{tpl.category}</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        const proj = createProjectFromTemplate(tpl);
                        router.push(`/editor/${proj.id}`);
                      }}
                    >
                      Use
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Create New README Modal */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New README"
        description="Choose a README type to start with tailored default sections."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Project Title
            </label>
            <Input
              value={newTitle}
              onChange={(e) => {
                setNewTitle(e.target.value);
                setTitleError(null);
              }}
              placeholder="e.g. My GitHub Profile"
            />
            {titleError && <p className="text-xs text-rose-400 mt-1">{titleError}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              README Type
            </label>
            <Select
              value={newType}
              onChange={(e) => setNewType(e.target.value as ReadmeType)}
            >
              <option value="profile">GitHub Profile README</option>
              <option value="repository">Repository README</option>
              <option value="project">Project README</option>
              <option value="organization">Organization README</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Short Description (Optional)
            </label>
            <Input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief summary of this README"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create &amp; Open Editor</Button>
          </div>
        </form>
      </Dialog>

      {/* Rename Modal */}
      <Dialog
        open={Boolean(renameId)}
        onClose={() => setRenameId(null)}
        title="Rename Project"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            placeholder="Project title"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRenameId(null)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Dialog>

      <Footer />
    </div>
  );
}
