"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Search, Sparkles, Wrench } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DEVELOPER_ICONS, DevIconItem } from "@/components/editor/developer-icon-picker";
import { useEditorStore } from "@/store/editor-store";
import { copyMarkdownToClipboard } from "@/lib/export";
import { useToast } from "@/components/ui/toast";

const CATEGORIES: Array<"All" | DevIconItem["category"]> = [
  "All",
  "Frontend",
  "Backend",
  "Database & Cloud",
  "Tools",
];

export default function IconsPage() {
  const router = useRouter();
  const { toast } = useToast();

  const hydrate = useEditorStore((s) => s.hydrate);
  const projects = useEditorStore((s) => s.projects);
  const activeProjectId = useEditorStore((s) => s.activeProjectId);
  const addSection = useEditorStore((s) => s.addSection);
  const updateSection = useEditorStore((s) => s.updateSection);
  const setSelectedSectionId = useEditorStore((s) => s.setSelectedSectionId);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | DevIconItem["category"]>("All");
  const [selected, setSelected] = useState<string[]>(["html", "css", "js", "ts", "react"]);
  const [iconStyle, setIconStyle] = useState<"skillicons" | "badges">("skillicons");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEVELOPER_ICONS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [search, category]);

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const generatedMarkdown = useMemo(() => {
    if (selected.length === 0) return "";
    if (iconStyle === "skillicons") {
      return `[![My Skills](https://skillicons.dev/icons?i=${selected.join(",")})](https://skillicons.dev)`;
    }
    return selected
      .map((id) => {
        const item = DEVELOPER_ICONS.find((d) => d.id === id);
        const label = encodeURIComponent(item?.name || id);
        const hex = (item?.color || "#7C6BFF").replace("#", "");
        return `![${item?.name || id}](https://img.shields.io/badge/${label}-${hex}?style=for-the-badge&logo=${id}&logoColor=white)`;
      })
      .join(" ");
  }, [selected, iconStyle]);

  const handleCopySnippet = async () => {
    if (!generatedMarkdown) return;
    await copyMarkdownToClipboard(generatedMarkdown);
    toast({ title: "Copied Markdown snippet", type: "success" });
  };

  const handleCopySingle = async (icon: DevIconItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const md =
      iconStyle === "skillicons"
        ? `![${icon.name}](https://skillicons.dev/icons?i=${icon.id})`
        : `![${icon.name}](https://img.shields.io/badge/${encodeURIComponent(
            icon.name
          )}-${icon.color.replace("#", "")}?style=for-the-badge&logo=${icon.id}&logoColor=white)`;
    await copyMarkdownToClipboard(md);
    setCopiedId(icon.id);
    toast({ title: `Copied ${icon.name} icon`, type: "success" });
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleAddToReadme = () => {
    const targetProject =
      projects.find((p) => p.id === activeProjectId) || projects[0];
    if (!targetProject) return;

    const existing = targetProject.sections.find((s) => s.type === "skills");
    if (existing) {
      updateSection(existing.id, (sec) => ({
        ...sec,
        visible: true,
        data: { ...sec.data, skills: selected, useSkillIcons: iconStyle === "skillicons" },
      }));
      setSelectedSectionId(existing.id);
    } else {
      addSection("skills");
      const updatedProj = useEditorStore
        .getState()
        .projects.find((p) => p.id === targetProject.id);
      const created = updatedProj?.sections.find((s) => s.type === "skills");
      if (created) {
        updateSection(created.id, (sec) => ({
          ...sec,
          data: { ...sec.data, skills: selected, useSkillIcons: iconStyle === "skillicons" },
        }));
      }
    }

    toast({
      title: "Icons added to README",
      description: `${selected.length} developer icons added to ${targetProject.title}.`,
      type: "success",
    });
    router.push(`/editor/${targetProject.id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Badge variant="accent" className="mb-2.5 gap-1">
              <Wrench className="h-3 w-3" />
              {DEVELOPER_ICONS.length} Developer Icons
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight">Developer Icons Library</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Pick HTML, CSS, JavaScript, frameworks, cloud, and tool icons to copy or add to your README.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
            <button
              onClick={() => setIconStyle("skillicons")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                iconStyle === "skillicons"
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Skill Icons
            </button>
            <button
              onClick={() => setIconStyle("badges")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                iconStyle === "badges"
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Shields Badges
            </button>
          </div>
        </div>

        {/* Selected Tray */}
        <div className="rounded-xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Selected ({selected.length})
              </span>
              {selected.length > 0 && (
                <button
                  onClick={() => setSelected([])}
                  className="text-xs text-rose-500 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selected.length === 0 ? (
                <span className="text-xs text-[var(--text-secondary)]">
                  Click any icon below to select it.
                </span>
              ) : (
                selected.map((id) => (
                  <Badge key={id} variant="accent">
                    {id}
                  </Badge>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              disabled={selected.length === 0}
              onClick={handleCopySnippet}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Markdown
            </Button>
            <Button
              size="sm"
              disabled={selected.length === 0}
              onClick={handleAddToReadme}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Add to README
            </Button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search HTML, CSS, TypeScript, Python, Docker..."
              className="pl-9 bg-[var(--bg-secondary)]"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Icons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {filtered.map((icon) => {
            const isSelected = selected.includes(icon.id);
            return (
              <div
                key={icon.file}
                onClick={() => toggleSelect(icon.id)}
                className={`group relative flex flex-col items-center justify-center gap-2.5 rounded-xl border p-4 text-center transition-all cursor-pointer ${
                  isSelected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm"
                    : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--accent)]/40"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/skill-icons/${icon.file}`}
                  alt={icon.name}
                  className="h-10 w-10 rounded-lg"
                  loading="lazy"
                />
                <span className="text-xs font-medium truncate w-full">{icon.name}</span>
                <button
                  type="button"
                  onClick={(e) => handleCopySingle(icon, e)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                >
                  {copiedId === icon.id ? (
                    <>
                      <Check className="h-2.5 w-2.5 text-emerald-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-2.5 w-2.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
