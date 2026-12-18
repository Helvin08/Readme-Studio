"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Search, Sparkles, Eye, SlidersHorizontal } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { ALL_TEMPLATES, TEMPLATE_CATEGORIES } from "@/templates";
import { TemplateThumbnail } from "@/components/templates/template-thumbnail";
import { MarkdownPreview } from "@/components/preview/markdown-preview";
import { generateMarkdownFromSections } from "@/lib/markdown";
import { useEditorStore } from "@/store/editor-store";
import { ReadmeTemplate, ReadmeType, TemplateCategory } from "@/types/readme";

function TemplatesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrate = useEditorStore((s) => s.hydrate);
  const favoriteIds = useEditorStore((s) => s.favoriteTemplateIds);
  const toggleFavorite = useEditorStore((s) => s.toggleFavoriteTemplate);
  const createProjectFromTemplate = useEditorStore((s) => s.createProjectFromTemplate);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | "All">("All");
  const [selectedType, setSelectedType] = useState<ReadmeType | "all">("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "name" | "category">("featured");
  const [previewTemplate, setPreviewTemplate] = useState<ReadmeTemplate | null>(null);

  useEffect(() => {
    hydrate();
    const previewId = searchParams.get("preview");
    if (previewId) {
      const found = ALL_TEMPLATES.find((t) => t.id === previewId);
      if (found) setPreviewTemplate(found);
    }
  }, [hydrate, searchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = ALL_TEMPLATES.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) return false;
      if (selectedType !== "all" && t.readmeType !== selectedType) return false;
      if (onlyFavorites && !favoriteIds.includes(t.id)) return false;
      if (q) {
        const hay = `${t.name} ${t.description} ${t.category} ${t.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "category") {
      return [...list].sort((a, b) => a.category.localeCompare(b.category));
    }
    return list;
  }, [search, selectedCategory, selectedType, onlyFavorites, sortBy, favoriteIds]);

  const handleCustomize = (tpl: ReadmeTemplate) => {
    const project = createProjectFromTemplate(tpl);
    router.push(`/editor/${project.id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Badge variant="accent" className="mb-2.5">
              {ALL_TEMPLATES.length} Production Templates
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight">Template Marketplace</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Distinct layouts for GitHub Profiles, Repositories, Projects, and Organizations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={onlyFavorites ? "default" : "secondary"}
              size="sm"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
            >
              <Heart className={`h-4 w-4 ${onlyFavorites ? "fill-current" : ""}`} />
              Favorites ({favoriteIds.length})
            </Button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="rounded-xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717] p-4 mb-6 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates by name, tag, or style..."
                className="pl-9"
              />
            </div>

            <div className="md:col-span-3">
              <Select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as ReadmeType | "all")}
                aria-label="Filter by README type"
              >
                <option value="all">All README Types</option>
                <option value="profile">GitHub Profile</option>
                <option value="repository">Repository</option>
                <option value="project">Project</option>
                <option value="organization">Organization</option>
              </Select>
            </div>

            <div className="md:col-span-3">
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "featured" | "name" | "category")}
                aria-label="Sort templates"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name">Sort: Name (A–Z)</option>
                <option value="category">Sort: Category</option>
              </Select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--text-secondary)] shrink-0 mr-1" />
            <button
              onClick={() => setSelectedCategory("All")}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === "All"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              All ({ALL_TEMPLATES.length})
            </button>
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-16 text-center space-y-3">
            <p className="text-base font-medium">No templates match your filters</p>
            <p className="text-sm text-[var(--text-secondary)]">
              Try clearing your search query or switching categories.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setSelectedType("all");
                setOnlyFavorites(false);
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tpl) => {
              const isFav = favoriteIds.includes(tpl.id);
              return (
                <div
                  key={tpl.id}
                  className="group rounded-xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717] overflow-hidden transition-all hover:border-[var(--accent)]/50 hover:shadow-lg flex flex-col"
                >
                  <div className="relative">
                    <TemplateThumbnail template={tpl} />
                    <button
                      onClick={() => toggleFavorite(tpl.id)}
                      aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                      className="absolute top-3 right-3 rounded-lg bg-black/55 backdrop-blur-sm p-1.5 text-white/80 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Heart className={`h-4 w-4 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                    </button>
                    <span className="absolute top-3 left-3 rounded-md bg-black/55 backdrop-blur-sm px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/90">
                      {tpl.readmeType}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h3 className="font-semibold text-[var(--text-primary)] truncate">
                          {tpl.name}
                        </h3>
                        <Badge variant="accent">{tpl.category}</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleCustomize(tpl)}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Customize
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPreviewTemplate(tpl)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Template Preview Modal */}
      <Dialog
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate?.name}
        description={previewTemplate?.description}
        maxWidth="max-w-4xl"
      >
        {previewTemplate && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="accent">{previewTemplate.category}</Badge>
                <Badge variant="outline">{previewTemplate.readmeType}</Badge>
              </div>
              <Button onClick={() => handleCustomize(previewTemplate)}>
                <Sparkles className="h-4 w-4" />
                Customize This Template
              </Button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto rounded-xl">
              <MarkdownPreview
                markdown={generateMarkdownFromSections(
                  previewTemplate.sections,
                  previewTemplate.theme
                )}
                theme={previewTemplate.theme}
              />
            </div>
          </div>
        )}
      </Dialog>

      <Footer />
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg-primary)] text-[var(--text-secondary)] text-sm">
          <Logo variant="icon" size="lg" />
          <span>Loading Template Marketplace...</span>
        </div>
      }
    >
      <TemplatesContent />
    </Suspense>
  );
}
