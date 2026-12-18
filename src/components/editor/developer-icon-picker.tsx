"use client";

import React, { useMemo, useState } from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import rawIcons from "@/data/skill-icons.json";

export interface DevIconItem {
  id: string;
  name: string;
  file: string;
  category: "Frontend" | "Backend" | "Database & Cloud" | "Tools";
  color: string;
}

const ID_ALIASES: Record<string, string> = {
  javascript: "js",
  typescript: "ts",
  tailwindcss: "tailwind",
  postgresql: "postgres",
  csharp: "cs",
};

const FRONTEND_SET = new Set([
  "html", "css", "js", "ts", "react", "nextjs", "vue", "vuejs", "nuxtjs", "angular",
  "svelte", "solidjs", "astro", "tailwind", "sass", "bootstrap", "materialui", "redux",
  "vite", "webpack", "jquery", "threejs", "alpinejs", "ember", "gatsby", "styledcomponents",
]);

const BACKEND_SET = new Set([
  "nodejs", "express", "nestjs", "python", "django", "fastapi", "flask", "java", "spring",
  "go", "rust", "cpp", "c", "cs", "php", "laravel", "ruby", "rails", "kotlin", "swift",
  "elixir", "scala", "haskell", "graphql", "deno", "bun", "dotnet",
]);

const CLOUD_DB_SET = new Set([
  "postgres", "mysql", "mongodb", "redis", "sqlite", "firebase", "supabase", "prisma",
  "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "vercel", "netlify",
  "heroku", "cloudflare", "nginx", "dynamodb", "cassandra",
]);

function inferCategory(id: string): DevIconItem["category"] {
  if (FRONTEND_SET.has(id)) return "Frontend";
  if (BACKEND_SET.has(id)) return "Backend";
  if (CLOUD_DB_SET.has(id)) return "Database & Cloud";
  return "Tools";
}

export const DEVELOPER_ICONS: DevIconItem[] = (
  rawIcons as Array<{ id: string; name: string; file: string }>
).map((item) => {
  const mappedId = ID_ALIASES[item.id] || item.id;
  return {
    id: mappedId,
    name: item.name,
    file: item.file,
    category: inferCategory(mappedId),
    color: "#7C6BFF",
  };
});

const CATEGORIES: Array<"All" | DevIconItem["category"]> = [
  "All",
  "Frontend",
  "Backend",
  "Database & Cloud",
  "Tools",
];

interface DeveloperIconPickerProps {
  open: boolean;
  onClose: () => void;
  selectedSkills: string[];
  onApplySkills: (skills: string[]) => void;
}

export function DeveloperIconPicker({
  open,
  onClose,
  selectedSkills,
  onApplySkills,
}: DeveloperIconPickerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | DevIconItem["category"]>("All");
  const [draft, setDraft] = useState<string[]>(selectedSkills);

  React.useEffect(() => {
    if (open) {
      setDraft(selectedSkills);
    }
  }, [open, selectedSkills]);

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

  const toggleIcon = (id: string) => {
    setDraft((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Developer Icons (${DEVELOPER_ICONS.length})`}
      description="Select HTML, CSS, and developer stack icons to add to your README."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search HTML, CSS, React, Python, Docker..."
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Preview */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)] mr-1">
              Selected ({draft.length}):
            </span>
            {draft.length === 0 ? (
              <span className="text-xs text-[var(--text-secondary)]">None selected</span>
            ) : (
              draft.map((id) => (
                <Badge key={id} variant="accent" className="text-[11px]">
                  {id}
                </Badge>
              ))
            )}
          </div>
          {draft.length > 0 && (
            <button
              type="button"
              onClick={() => setDraft([])}
              className="text-xs text-rose-500 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Icons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
          {filtered.map((icon) => {
            const active = draft.includes(icon.id);
            return (
              <button
                key={icon.file}
                type="button"
                onClick={() => toggleIcon(icon.id)}
                className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-all cursor-pointer ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm"
                    : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)]/60"
                }`}
              >
                {active && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/skill-icons/${icon.file}`}
                  alt={icon.name}
                  className="h-9 w-9 rounded-lg"
                  loading="lazy"
                />
                <span className="text-xs font-medium text-[var(--text-primary)] truncate w-full">
                  {icon.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => {
              onApplySkills(draft);
              onClose();
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Add Selected Icons ({draft.length})
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
