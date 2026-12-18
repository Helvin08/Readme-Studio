"use client";

import React, { Suspense, use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FolderArchive,
  Layers,
  Monitor,
  Palette,
  PenLine,
  Redo2,
  RefreshCw,
  Smartphone,
  Sparkles,
  Undo2,
  Wrench,
} from "lucide-react";
import { GitHubIcon } from "@/components/ui/github-icon";
import { Logo } from "@/components/layout/logo";
import { DeveloperIconPicker } from "@/components/editor/developer-icon-picker";
import { AiAssistantModal } from "@/components/editor/ai-assistant-modal";
import { ReadmeAiChat } from "@/components/ai/readme-ai-chat";
import { useEditorStore } from "@/store/editor-store";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionSidebar } from "@/components/editor/section-sidebar";
import { SectionVisualForm } from "@/components/editor/section-visual-form";
import { ThemeCustomizer } from "@/components/editor/theme-customizer";
import { GitHubImportPanel } from "@/components/editor/github-import-panel";
import { MonacoMarkdownEditor } from "@/components/editor/monaco-markdown-editor";
import { MarkdownPreview } from "@/components/preview/markdown-preview";
import {
  copyMarkdownToClipboard,
  downloadReadmeMarkdown,
  exportProjectAsZip,
} from "@/lib/export";
import { generateId } from "@/lib/utils";
import { GitHubProfileData } from "@/types/readme";

function EditorWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();

  const hydrate = useEditorStore((s) => s.hydrate);
  const hydrated = useEditorStore((s) => s.hydrated);
  const projects = useEditorStore((s) => s.projects);
  const activeProjectId = useEditorStore((s) => s.activeProjectId);
  const setActiveProject = useEditorStore((s) => s.setActiveProject);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const setSelectedSectionId = useEditorStore((s) => s.setSelectedSectionId);
  const editorMode = useEditorStore((s) => s.editorMode);
  const setEditorMode = useEditorStore((s) => s.setEditorMode);
  const previewDevice = useEditorStore((s) => s.previewDevice);
  const setPreviewDevice = useEditorStore((s) => s.setPreviewDevice);
  const autosaveStatus = useEditorStore((s) => s.autosaveStatus);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);

  const addSection = useEditorStore((s) => s.addSection);
  const updateSection = useEditorStore((s) => s.updateSection);
  const deleteSection = useEditorStore((s) => s.deleteSection);
  const duplicateSection = useEditorStore((s) => s.duplicateSection);
  const toggleSectionVisibility = useEditorStore((s) => s.toggleSectionVisibility);
  const reorderSections = useEditorStore((s) => s.reorderSections);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const setMarkdownSource = useEditorStore((s) => s.setMarkdownSource);
  const syncMarkdownFromSections = useEditorStore((s) => s.syncMarkdownFromSections);
  const updateProjectMeta = useEditorStore((s) => s.updateProjectMeta);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const [leftTab, setLeftTab] = useState<"sections" | "theme" | "github">("sections");
  const [mobilePanel, setMobilePanel] = useState<"sections" | "editor" | "preview">("editor");
  const [copied, setCopied] = useState(false);
  const [iconModalOpen, setIconModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  // Resizable panel widths (percentages on desktop)
  const [leftWidth, setLeftWidth] = useState(24);
  const [rightWidth, setRightWidth] = useState(38);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<"left" | "right" | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && id && activeProjectId !== id) {
      const exists = projects.some((p) => p.id === id);
      if (exists) {
        setActiveProject(id);
      } else if (projects[0]) {
        setActiveProject(projects[0].id);
      }
    }
  }, [hydrated, id, activeProjectId, projects, setActiveProject]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      if (draggingRef.current === "left") {
        setLeftWidth(Math.min(36, Math.max(18, xPercent)));
      } else if (draggingRef.current === "right") {
        const rightPercent = 100 - xPercent;
        setRightWidth(Math.min(52, Math.max(24, rightPercent)));
      }
    };
    const onMouseUp = () => {
      draggingRef.current = null;
      document.body.style.cursor = "";
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  const project = projects.find((p) => p.id === (activeProjectId || id)) || projects[0];
  const selectedSection = project?.sections.find((s) => s.id === selectedSectionId);

  const handleCopy = async () => {
    if (!project) return;
    try {
      await copyMarkdownToClipboard(project.markdownSource);
      setCopied(true);
      toast({ title: "Copied to clipboard", description: "README Markdown copied.", type: "success" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: "Copy failed", description: "Unable to access clipboard.", type: "error" });
    }
  };

  const handleDownloadMd = () => {
    if (!project) return;
    downloadReadmeMarkdown(project.markdownSource, "README.md");
    toast({ title: "Downloaded README.md", type: "success" });
  };

  const handleExportZip = async () => {
    if (!project) return;
    try {
      await exportProjectAsZip(project);
      toast({
        title: "ZIP bundle exported",
        description: "Includes README.md, SVG assets, and theme config.",
        type: "success",
      });
    } catch {
      toast({ title: "Export failed", description: "Could not create ZIP archive.", type: "error" });
    }
  };

  const handleImportGitHub = (gh: GitHubProfileData) => {
    if (!project) return;
    updateProjectMeta({ githubUsername: gh.login });

    const headerSec = project.sections.find((s) => s.type === "header");
    if (headerSec) {
      updateSection(headerSec.id, (sec) => ({
        ...sec,
        data: {
          ...sec.data,
          heading: `Hi there, I'm ${gh.name || gh.login}`,
          subheading: gh.bio || sec.data.subheading,
          logoUrl: gh.avatar_url || sec.data.logoUrl,
          logoAlt: gh.name || gh.login,
        },
      }));
    }

    const statsSec = project.sections.find((s) => s.type === "github-stats");
    if (statsSec) {
      updateSection(statsSec.id, (sec) => ({
        ...sec,
        data: { ...sec.data, githubUsername: gh.login },
      }));
    }

    const graphSec = project.sections.find((s) => s.type === "contribution-graph");
    if (graphSec) {
      updateSection(graphSec.id, (sec) => ({
        ...sec,
        data: { ...sec.data, githubUsername: gh.login },
      }));
    }

    const projectsSec = project.sections.find((s) => s.type === "projects");
    if (projectsSec && gh.repos.length > 0) {
      updateSection(projectsSec.id, (sec) => ({
        ...sec,
        data: {
          ...sec.data,
          projects: gh.repos.slice(0, 5).map((r) => ({
            id: generateId("proj"),
            name: r.name,
            description: r.description || "Open source repository",
            url: r.html_url,
            tech: r.language || "Code",
            stars: r.stargazers_count,
          })),
        },
      }));
    }

    const socialSec = project.sections.find((s) => s.type === "social-links");
    if (socialSec) {
      const links = [
        {
          id: generateId("soc"),
          platform: "GitHub",
          label: `@${gh.login}`,
          url: gh.html_url,
          color: "181717",
        },
      ];
      if (gh.blog) {
        links.push({
          id: generateId("soc"),
          platform: "Website",
          label: gh.blog.replace(/^https?:\/\//, ""),
          url: gh.blog.startsWith("http") ? gh.blog : `https://${gh.blog}`,
          color: "8B7CFF",
        });
      }
      if (gh.twitter_username) {
        links.push({
          id: generateId("soc"),
          platform: "X",
          label: `@${gh.twitter_username}`,
          url: `https://x.com/${gh.twitter_username}`,
          color: "1DA1F2",
        });
      }
      updateSection(socialSec.id, (sec) => ({
        ...sec,
        data: { ...sec.data, socialLinks: links },
      }));
    }
  };

  if (!hydrated || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)]">
        Loading README Studio Editor...
      </div>
    );
  }

  const centerWidth = 100 - leftWidth - rightWidth;

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-hidden">
      {/* Top Workspace Bar */}
      <header className="h-14 shrink-0 border-b-2 border-[#171717] bg-white px-3 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Logo variant="icon" size="sm" />
            <Button variant="ghost" size="icon-sm" aria-label="Back to dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <input
            value={project.title}
            onChange={(e) => updateProjectMeta({ title: e.target.value })}
            className="bg-transparent text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] rounded px-1.5 py-0.5 truncate max-w-[160px] sm:max-w-[260px]"
            aria-label="Project title"
          />
          <Badge variant="accent" className="hidden sm:inline-flex capitalize">
            {project.type}
          </Badge>
          <span className="hidden md:inline-block text-[11px] text-[var(--text-secondary)]">
            {autosaveStatus === "saving"
              ? "Saving..."
              : autosaveStatus === "saved"
              ? "Synced to cloud"
              : "Saved locally"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={undo}
            disabled={past.length === 0}
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={redo}
            disabled={future.length === 0}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </Button>

          <div className="h-4 w-[1px] bg-[var(--border-subtle)] mx-1 hidden sm:block" />

          <Button
            size="sm"
            onClick={() => setAiModalOpen(true)}
            title="AI README Assistant"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Assist</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIconModalOpen(true)}
            title="Add HTML, CSS & Developer Icons"
          >
            <Wrench className="h-3.5 w-3.5" />
            Icons
          </Button>
          <Button variant="secondary" size="sm" onClick={handleCopy} className="hidden sm:inline-flex">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            Copy
          </Button>
          <Button variant="secondary" size="sm" onClick={handleDownloadMd} className="hidden md:inline-flex">
            <Download className="h-3.5 w-3.5" />
            README.md
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportZip} className="hidden lg:inline-flex">
            <FolderArchive className="h-3.5 w-3.5" />
            Export ZIP
          </Button>
          <Link href={`/preview/${project.id}`}>
            <Button size="sm">
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Mobile Panel Switcher */}
      <div className="flex lg:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1.5 gap-1">
        {(["sections", "editor", "preview"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setMobilePanel(tab)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
              mobilePanel === tab
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-secondary)]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Three-Panel Workspace */}
      <div ref={containerRef} className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PANEL */}
        <aside
          data-panel="left"
          className={`${
            mobilePanel === "sections" ? "flex w-full" : "hidden lg:flex"
          } flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 shrink-0`}
        >
          <style>{`@media (min-width: 1024px) { aside[data-panel="left"] { width: ${leftWidth}%; } section[data-panel="center"] { width: ${centerWidth}%; } section[data-panel="right"] { width: ${rightWidth}%; } }`}</style>
          <div className="grid grid-cols-3 border-b border-[var(--border-subtle)] p-1.5 gap-1 bg-[var(--bg-secondary)]">
            <button
              onClick={() => setLeftTab("sections")}
              className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                leftTab === "sections"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Sections
            </button>
            <button
              onClick={() => setLeftTab("theme")}
              className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                leftTab === "theme"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Style
            </button>
            <button
              onClick={() => setLeftTab("github")}
              className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                leftTab === "github"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5">
            {leftTab === "sections" && (
              <SectionSidebar
                sections={project.sections}
                selectedSectionId={selectedSectionId}
                onSelectSection={(sid) => {
                  setSelectedSectionId(sid);
                  setMobilePanel("editor");
                }}
                onAddSection={addSection}
                onToggleVisibility={toggleSectionVisibility}
                onDuplicateSection={duplicateSection}
                onDeleteSection={deleteSection}
                onReorderSections={reorderSections}
              />
            )}
            {leftTab === "theme" && (
              <ThemeCustomizer theme={project.theme} onChange={updateTheme} />
            )}
            {leftTab === "github" && (
              <GitHubImportPanel
                initialUsername={project.githubUsername}
                onImportProfile={handleImportGitHub}
              />
            )}
          </div>
        </aside>

        {/* Left Resize Handle */}
        <div
          onMouseDown={() => {
            draggingRef.current = "left";
            document.body.style.cursor = "col-resize";
          }}
          className="hidden lg:block w-1 cursor-col-resize hover:bg-[var(--accent)]/60 transition-colors shrink-0"
          title="Drag to resize panel"
        />

        {/* CENTER PANEL */}
        <section
          data-panel="center"
          className={`${
            mobilePanel === "editor" ? "flex w-full" : "hidden lg:flex"
          } flex-col min-w-0 bg-[var(--bg-primary)]`}
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 px-4 py-2">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5">
              <button
                onClick={() => setEditorMode("visual")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  editorMode === "visual"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" />
                Visual Editor
              </button>
              <button
                onClick={() => setEditorMode("markdown")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  editorMode === "markdown"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                Markdown Source
              </button>
            </div>

            {project.isMarkdownDirty && (
              <Button
                size="sm"
                variant="secondary"
                className="h-7 text-[11px]"
                onClick={() => {
                  syncMarkdownFromSections();
                  toast({
                    title: "Synced from Visual Sections",
                    description: "Markdown regenerated from your current visual blocks.",
                    type: "info",
                  });
                }}
              >
                <RefreshCw className="h-3 w-3" />
                Sync from Visual
              </Button>
            )}
          </div>

          {project.isMarkdownDirty && editorMode === "visual" && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-[11px] text-amber-300 flex items-center justify-between gap-2">
              <span>
                Custom Markdown edits are preserved. Click &ldquo;Sync from Visual&rdquo; to
                regenerate Markdown from visual sections.
              </span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            {editorMode === "visual" ? (
              <SectionVisualForm
                section={selectedSection}
                onChange={(updater) => {
                  if (selectedSection) {
                    updateSection(selectedSection.id, updater);
                  }
                }}
              />
            ) : (
              <MonacoMarkdownEditor
                value={project.markdownSource}
                onChange={setMarkdownSource}
              />
            )}
          </div>
        </section>

        {/* Right Resize Handle */}
        <div
          onMouseDown={() => {
            draggingRef.current = "right";
            document.body.style.cursor = "col-resize";
          }}
          className="hidden lg:block w-1 cursor-col-resize hover:bg-[var(--accent)]/60 transition-colors shrink-0"
          title="Drag to resize panel"
        />

        {/* RIGHT PANEL – LIVE PREVIEW */}
        <section
          data-panel="right"
          className={`${
            mobilePanel === "preview" ? "flex w-full" : "hidden lg:flex"
          } flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 shrink-0`}
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Live GitHub Preview
            </span>
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5">
              <button
                onClick={() => setPreviewDevice("desktop")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                  previewDevice === "desktop"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
                aria-label="Desktop preview"
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setPreviewDevice("mobile")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                  previewDevice === "mobile"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
                aria-label="Mobile preview"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            <MarkdownPreview
              markdown={project.markdownSource}
              theme={project.theme}
              device={previewDevice}
            />
          </div>
        </section>
      </div>

      <DeveloperIconPicker
        open={iconModalOpen}
        onClose={() => setIconModalOpen(false)}
        selectedSkills={project.sections.find((s) => s.type === "skills")?.data.skills || []}
        onApplySkills={(skills) => {
          const existing = project.sections.find((s) => s.type === "skills");
          if (existing) {
            updateSection(existing.id, (sec) => ({
              ...sec,
              visible: true,
              data: { ...sec.data, skills, useSkillIcons: true },
            }));
            setSelectedSectionId(existing.id);
          } else {
            addSection("skills");
            const updatedProj = useEditorStore
              .getState()
              .projects.find((p) => p.id === project.id);
            const created = updatedProj?.sections.find((s) => s.type === "skills");
            if (created) {
              updateSection(created.id, (sec) => ({
                ...sec,
                data: { ...sec.data, skills, useSkillIcons: true },
              }));
            }
          }
          toast({
            title: "Developer icons updated",
            description: `${skills.length} icons added to your Skills section.`,
            type: "success",
          });
        }}
      />
      <AiAssistantModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        projectTitle={project.title}
        readmeType={project.type}
        currentMarkdown={project.markdownSource}
        onApplyMarkdown={(generated, mode) => {
          const next =
            mode === "append"
              ? `${project.markdownSource.trim()}\n\n${generated}`
              : generated;
          setMarkdownSource(next);
          setEditorMode("markdown");
          toast({
            title: mode === "append" ? "Appended AI content" : "Applied AI README",
            description: "Switched to Markdown Source editor (Undo available).",
            type: "success",
          });
        }}
      />

      {/* Floating README AI Button */}
      {!aiDrawerOpen && (
        <button
          type="button"
          onClick={() => setAiDrawerOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-xl border-2 border-[#171717] bg-[#FF6FAE] px-4 py-2.5 text-xs font-black text-[#171717] shadow-[4px_4px_0_#171717] hover:-translate-y-0.5 transition-all cursor-pointer"
          aria-label="Open README AI assistant"
        >
          <Sparkles className="h-4 w-4" />
          README AI
        </button>
      )}

      {/* Embedded Context-Aware README AI Drawer */}
      {aiDrawerOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl border-l-2 border-[#171717] bg-[#FFF4D9] shadow-[-4px_0_0_#171717] flex flex-col">
          <ReadmeAiChat embedded onCloseDrawer={() => setAiDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
}

export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)]">
          <Logo variant="icon" size="lg" />
          <span>Loading README Studio Editor...</span>
        </div>
      }
    >
      <EditorWorkspace params={params} />
    </Suspense>
  );
}
