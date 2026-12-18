"use client";

import React, { useState } from "react";
import { Plus, Trash2, Wrench } from "lucide-react";
import { AlignmentType, ReadmeSection, SectionData } from "@/types/readme";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { generateId } from "@/lib/utils";
import { DeveloperIconPicker } from "./developer-icon-picker";

interface SectionVisualFormProps {
  section: ReadmeSection | undefined;
  onChange: (updater: (sec: ReadmeSection) => ReadmeSection) => void;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
      {children}
    </label>
  );
}

export function SectionVisualForm({ section, onChange }: SectionVisualFormProps) {
  const [iconPickerOpen, setIconPickerOpen] = useState(false);

  if (!section) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center text-sm text-[var(--text-secondary)]">
        Select a section from the left panel to edit its content visually.
      </div>
    );
  }

  const updateData = (partial: Partial<SectionData>) => {
    onChange((prev) => ({
      ...prev,
      data: { ...prev.data, ...partial },
    }));
  };

  const d = section.data;

  return (
    <div className="space-y-5 p-1">
      {/* Common Section Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <FieldLabel>Section Title</FieldLabel>
          <Input
            value={section.title}
            onChange={(e) => onChange((prev) => ({ ...prev, title: e.target.value }))}
          />
        </div>
        <div>
          <FieldLabel>Alignment</FieldLabel>
          <Select
            value={section.alignment || "left"}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                alignment: e.target.value as AlignmentType,
              }))
            }
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </Select>
        </div>
      </div>

      {/* Header Section */}
      {section.type === "header" && (
        <div className="space-y-4">
          <div>
            <FieldLabel>Main Heading</FieldLabel>
            <Input
              value={d.heading || ""}
              onChange={(e) => updateData({ heading: e.target.value })}
              placeholder="Hi there, I'm Alex"
            />
          </div>
          <div>
            <FieldLabel>Subheading / Tagline</FieldLabel>
            <Input
              value={d.subheading || ""}
              onChange={(e) => updateData({ subheading: e.target.value })}
              placeholder="Full-Stack Developer & Open Source Maintainer"
            />
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2.5 bg-[var(--bg-secondary)]/60">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel>README Logo / Avatar URL</FieldLabel>
              <div className="flex items-center gap-1">
                {[
                  {
                    label: "Code",
                    url: "https://api.iconify.design/lucide/code-2.svg?color=%237C6BFF",
                  },
                  {
                    label: "Rocket",
                    url: "https://api.iconify.design/lucide/rocket.svg?color=%237C6BFF",
                  },
                  {
                    label: "Terminal",
                    url: "https://api.iconify.design/lucide/terminal.svg?color=%237C6BFF",
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => updateData({ logoUrl: preset.url, logoAlt: preset.label })}
                    className="rounded px-2 py-0.5 text-[10px] font-medium bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-85 transition-opacity cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
                {d.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateData({ logoUrl: "", logoAlt: "" })}
                    className="rounded px-2 py-0.5 text-[10px] font-medium bg-rose-500/10 text-rose-600 hover:opacity-85 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <Input
                className="col-span-9"
                value={d.logoUrl || ""}
                onChange={(e) => updateData({ logoUrl: e.target.value })}
                placeholder="https://github.com/username.png or SVG logo URL"
              />
              <Select
                className="col-span-3"
                value={String(d.logoSize || 80)}
                onChange={(e) => updateData({ logoSize: Number(e.target.value) })}
                aria-label="Logo size"
              >
                <option value="48">48px</option>
                <option value="64">64px</option>
                <option value="80">80px</option>
                <option value="96">96px</option>
                <option value="120">120px</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel>Banner Image / GIF URL (Optional)</FieldLabel>
            <Input
              value={d.bannerUrl || ""}
              onChange={(e) => updateData({ bannerUrl: e.target.value })}
              placeholder="https://example.com/banner.png"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
            <div>
              <p className="text-xs font-medium">Animated Typing SVG</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Render animated typing lines below the heading
              </p>
            </div>
            <Switch
              checked={Boolean(d.useTypingSvg)}
              onCheckedChange={(v) => updateData({ useTypingSvg: v })}
              ariaLabel="Toggle Animated Typing SVG"
            />
          </div>

          {d.useTypingSvg && (
            <div>
              <FieldLabel>Typing Lines (one per line)</FieldLabel>
              <Textarea
                value={(d.typingLines || []).join("\n")}
                onChange={(e) =>
                  updateData({ typingLines: e.target.value.split("\n").filter(Boolean) })
                }
                rows={3}
              />
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <FieldLabel>Header Badges</FieldLabel>
              <Switch
                checked={Boolean(d.showBadges)}
                onCheckedChange={(v) => updateData({ showBadges: v })}
                ariaLabel="Toggle Header Badges"
              />
            </div>
            {d.showBadges && (
              <div className="space-y-2">
                {(d.badges || []).map((badge, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <Input
                      className="col-span-4"
                      placeholder="Label"
                      value={badge.label}
                      onChange={(e) => {
                        const next = [...(d.badges || [])];
                        next[idx] = { ...badge, label: e.target.value };
                        updateData({ badges: next });
                      }}
                    />
                    <Input
                      className="col-span-4"
                      placeholder="Message"
                      value={badge.message}
                      onChange={(e) => {
                        const next = [...(d.badges || [])];
                        next[idx] = { ...badge, message: e.target.value };
                        updateData({ badges: next });
                      }}
                    />
                    <Input
                      className="col-span-3"
                      placeholder="Hex"
                      value={badge.color}
                      onChange={(e) => {
                        const next = [...(d.badges || [])];
                        next[idx] = { ...badge, color: e.target.value };
                        updateData({ badges: next });
                      }}
                    />
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="col-span-1 text-rose-400"
                      onClick={() => {
                        const next = (d.badges || []).filter((_, i) => i !== idx);
                        updateData({ badges: next });
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateData({
                      badges: [
                        ...(d.badges || []),
                        { label: "Status", message: "Active", color: "8B7CFF" },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Badge
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* About Section */}
      {section.type === "about" && (
        <div className="space-y-4">
          <div>
            <FieldLabel>Bio / Overview</FieldLabel>
            <Textarea
              value={d.content || ""}
              onChange={(e) => updateData({ content: e.target.value })}
              rows={4}
            />
          </div>
          <div>
            <FieldLabel>Highlights (one bullet per line)</FieldLabel>
            <Textarea
              value={(d.highlights || []).join("\n")}
              onChange={(e) => updateData({ highlights: e.target.value.split("\n") })}
              rows={4}
            />
          </div>
          <div>
            <FieldLabel>Quote (Optional)</FieldLabel>
            <Input
              value={d.quote || ""}
              onChange={(e) => updateData({ quote: e.target.value })}
              placeholder="Simplicity is prerequisite for reliability."
            />
          </div>
        </div>
      )}

      {/* Skills Section */}
      {section.type === "skills" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
            <div>
              <p className="text-xs font-medium">Use Skill Icons</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Render graphical icons via skillicons.dev instead of text badges
              </p>
            </div>
            <Switch
              checked={Boolean(d.useSkillIcons)}
              onCheckedChange={(v) => updateData({ useSkillIcons: v })}
              ariaLabel="Toggle skill icons"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <FieldLabel>Skills (comma-separated, e.g. html, css, js, react)</FieldLabel>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-7 text-xs"
                onClick={() => setIconPickerOpen(true)}
              >
                <Wrench className="h-3.5 w-3.5" />
                Browse Developer Icons
              </Button>
            </div>
            <Textarea
              value={(d.skills || []).join(", ")}
              onChange={(e) =>
                updateData({
                  skills: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              rows={3}
            />
          </div>
          <DeveloperIconPicker
            open={iconPickerOpen}
            onClose={() => setIconPickerOpen(false)}
            selectedSkills={d.skills || []}
            onApplySkills={(skills) => updateData({ skills, useSkillIcons: true })}
          />
        </div>
      )}

      {/* Tech Stack Section */}
      {section.type === "tech-stack" && (
        <div className="space-y-3">
          <FieldLabel>Categorized Stack Rows</FieldLabel>
          {(d.skillCategories || []).map((cat, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={cat.category}
                  placeholder="Category (e.g. Frontend)"
                  onChange={(e) => {
                    const next = [...(d.skillCategories || [])];
                    next[idx] = { ...cat, category: e.target.value };
                    updateData({ skillCategories: next });
                  }}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-rose-400"
                  onClick={() => {
                    const next = (d.skillCategories || []).filter((_, i) => i !== idx);
                    updateData({ skillCategories: next });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Input
                value={cat.items.join(", ")}
                placeholder="TypeScript, React, Next.js"
                onChange={(e) => {
                  const next = [...(d.skillCategories || [])];
                  next[idx] = {
                    ...cat,
                    items: e.target.value
                      .split(",")
                      .map((i) => i.trim())
                      .filter(Boolean),
                  };
                  updateData({ skillCategories: next });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateData({
                skillCategories: [
                  ...(d.skillCategories || []),
                  { category: "Tools", items: ["Git", "VS Code"] },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Category
          </Button>
        </div>
      )}

      {/* GitHub Stats & Contribution Graph */}
      {(section.type === "github-stats" || section.type === "contribution-graph") && (
        <div className="space-y-4">
          <div>
            <FieldLabel>GitHub Username</FieldLabel>
            <Input
              value={d.githubUsername || ""}
              onChange={(e) => updateData({ githubUsername: e.target.value })}
              placeholder="octocat"
            />
          </div>
          <div>
            <FieldLabel>Card Theme</FieldLabel>
            <Select
              value={d.statsTheme || "tokyonight"}
              onChange={(e) => updateData({ statsTheme: e.target.value })}
            >
              <option value="tokyonight">Tokyo Night</option>
              <option value="radical">Radical</option>
              <option value="dracula">Dracula</option>
              <option value="dark">Dark</option>
              <option value="nord">Nord</option>
              <option value="synthwave">Synthwave</option>
              <option value="github_dark">GitHub Dark</option>
            </Select>
          </div>
          {section.type === "github-stats" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
                <span className="text-xs font-medium">Show GitHub Stats Card</span>
                <Switch
                  checked={d.showStatsCard !== false}
                  onCheckedChange={(v) => updateData({ showStatsCard: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
                <span className="text-xs font-medium">Show Top Languages Card</span>
                <Switch
                  checked={Boolean(d.showTopLangs)}
                  onCheckedChange={(v) => updateData({ showTopLangs: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
                <span className="text-xs font-medium">Show Streak Stats</span>
                <Switch
                  checked={Boolean(d.showStreak)}
                  onCheckedChange={(v) => updateData({ showStreak: v })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Projects */}
      {section.type === "projects" && (
        <div className="space-y-3">
          <FieldLabel>Projects</FieldLabel>
          {(d.projects || []).map((proj, idx) => (
            <div
              key={proj.id}
              className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={proj.name}
                  placeholder="Project Name"
                  onChange={(e) => {
                    const next = [...(d.projects || [])];
                    next[idx] = { ...proj, name: e.target.value };
                    updateData({ projects: next });
                  }}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-rose-400"
                  onClick={() =>
                    updateData({
                      projects: (d.projects || []).filter((p) => p.id !== proj.id),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Input
                value={proj.description}
                placeholder="Short description"
                onChange={(e) => {
                  const next = [...(d.projects || [])];
                  next[idx] = { ...proj, description: e.target.value };
                  updateData({ projects: next });
                }}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={proj.url}
                  placeholder="https://github.com/..."
                  onChange={(e) => {
                    const next = [...(d.projects || [])];
                    next[idx] = { ...proj, url: e.target.value };
                    updateData({ projects: next });
                  }}
                />
                <Input
                  value={proj.tech}
                  placeholder="TypeScript, Next.js"
                  onChange={(e) => {
                    const next = [...(d.projects || [])];
                    next[idx] = { ...proj, tech: e.target.value };
                    updateData({ projects: next });
                  }}
                />
              </div>
            </div>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateData({
                projects: [
                  ...(d.projects || []),
                  {
                    id: generateId("proj"),
                    name: "New Project",
                    description: "Brief description of what this project does",
                    url: "https://github.com",
                    tech: "TypeScript",
                  },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Project
          </Button>
        </div>
      )}

      {/* Experience */}
      {section.type === "experience" && (
        <div className="space-y-3">
          {(d.experiences || []).map((exp, idx) => (
            <div
              key={exp.id}
              className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={exp.role}
                  placeholder="Role"
                  onChange={(e) => {
                    const next = [...(d.experiences || [])];
                    next[idx] = { ...exp, role: e.target.value };
                    updateData({ experiences: next });
                  }}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-rose-400"
                  onClick={() =>
                    updateData({
                      experiences: (d.experiences || []).filter((x) => x.id !== exp.id),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={exp.company}
                  placeholder="Company"
                  onChange={(e) => {
                    const next = [...(d.experiences || [])];
                    next[idx] = { ...exp, company: e.target.value };
                    updateData({ experiences: next });
                  }}
                />
                <Input
                  value={exp.period}
                  placeholder="2023 — Present"
                  onChange={(e) => {
                    const next = [...(d.experiences || [])];
                    next[idx] = { ...exp, period: e.target.value };
                    updateData({ experiences: next });
                  }}
                />
              </div>
              <Textarea
                value={exp.description}
                placeholder="Key achievements"
                rows={2}
                onChange={(e) => {
                  const next = [...(d.experiences || [])];
                  next[idx] = { ...exp, description: e.target.value };
                  updateData({ experiences: next });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateData({
                experiences: [
                  ...(d.experiences || []),
                  {
                    id: generateId("exp"),
                    role: "Software Engineer",
                    company: "Acme Corp",
                    period: "2024 — Present",
                    description: "Built scalable web applications and developer APIs.",
                  },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Experience
          </Button>
        </div>
      )}

      {/* Education */}
      {section.type === "education" && (
        <div className="space-y-3">
          {(d.educations || []).map((edu, idx) => (
            <div
              key={edu.id}
              className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={edu.degree}
                  placeholder="Degree"
                  onChange={(e) => {
                    const next = [...(d.educations || [])];
                    next[idx] = { ...edu, degree: e.target.value };
                    updateData({ educations: next });
                  }}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-rose-400"
                  onClick={() =>
                    updateData({
                      educations: (d.educations || []).filter((x) => x.id !== edu.id),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={edu.institution}
                  placeholder="Institution"
                  onChange={(e) => {
                    const next = [...(d.educations || [])];
                    next[idx] = { ...edu, institution: e.target.value };
                    updateData({ educations: next });
                  }}
                />
                <Input
                  value={edu.period}
                  placeholder="2018 — 2022"
                  onChange={(e) => {
                    const next = [...(d.educations || [])];
                    next[idx] = { ...edu, period: e.target.value };
                    updateData({ educations: next });
                  }}
                />
              </div>
              <Input
                value={edu.details}
                placeholder="Details or honors"
                onChange={(e) => {
                  const next = [...(d.educations || [])];
                  next[idx] = { ...edu, details: e.target.value };
                  updateData({ educations: next });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateData({
                educations: [
                  ...(d.educations || []),
                  {
                    id: generateId("edu"),
                    degree: "B.S. Computer Science",
                    institution: "State University",
                    period: "2019 — 2023",
                    details: "Graduated with Honors",
                  },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Education
          </Button>
        </div>
      )}

      {/* Certifications */}
      {section.type === "certifications" && (
        <div className="space-y-3">
          {(d.certifications || []).map((cert, idx) => (
            <div
              key={cert.id}
              className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={cert.name}
                  placeholder="Certification Name"
                  onChange={(e) => {
                    const next = [...(d.certifications || [])];
                    next[idx] = { ...cert, name: e.target.value };
                    updateData({ certifications: next });
                  }}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-rose-400"
                  onClick={() =>
                    updateData({
                      certifications: (d.certifications || []).filter((x) => x.id !== cert.id),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={cert.issuer}
                  placeholder="Issuer"
                  onChange={(e) => {
                    const next = [...(d.certifications || [])];
                    next[idx] = { ...cert, issuer: e.target.value };
                    updateData({ certifications: next });
                  }}
                />
                <Input
                  value={cert.year}
                  placeholder="Year"
                  onChange={(e) => {
                    const next = [...(d.certifications || [])];
                    next[idx] = { ...cert, year: e.target.value };
                    updateData({ certifications: next });
                  }}
                />
              </div>
            </div>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateData({
                certifications: [
                  ...(d.certifications || []),
                  {
                    id: generateId("cert"),
                    name: "Certified Kubernetes Administrator",
                    issuer: "CNCF",
                    year: "2025",
                  },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Certification
          </Button>
        </div>
      )}

      {/* Social Links */}
      {section.type === "social-links" && (
        <div className="space-y-3">
          {(d.socialLinks || []).map((link, idx) => (
            <div
              key={link.id}
              className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2"
            >
              <div className="grid grid-cols-12 gap-2 items-center">
                <Input
                  className="col-span-4"
                  value={link.platform}
                  placeholder="Platform"
                  onChange={(e) => {
                    const next = [...(d.socialLinks || [])];
                    next[idx] = { ...link, platform: e.target.value };
                    updateData({ socialLinks: next });
                  }}
                />
                <Input
                  className="col-span-4"
                  value={link.label}
                  placeholder="Handle / Label"
                  onChange={(e) => {
                    const next = [...(d.socialLinks || [])];
                    next[idx] = { ...link, label: e.target.value };
                    updateData({ socialLinks: next });
                  }}
                />
                <Input
                  className="col-span-3"
                  value={link.color}
                  placeholder="Hex"
                  onChange={(e) => {
                    const next = [...(d.socialLinks || [])];
                    next[idx] = { ...link, color: e.target.value };
                    updateData({ socialLinks: next });
                  }}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="col-span-1 text-rose-400"
                  onClick={() =>
                    updateData({
                      socialLinks: (d.socialLinks || []).filter((x) => x.id !== link.id),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Input
                value={link.url}
                placeholder="https://..."
                onChange={(e) => {
                  const next = [...(d.socialLinks || [])];
                  next[idx] = { ...link, url: e.target.value };
                  updateData({ socialLinks: next });
                }}
              />
            </div>
          ))}
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateData({
                socialLinks: [
                  ...(d.socialLinks || []),
                  {
                    id: generateId("soc"),
                    platform: "X",
                    label: "@username",
                    url: "https://x.com",
                    color: "111318",
                  },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Social Link
          </Button>
        </div>
      )}

      {/* Custom HTML */}
      {section.type === "custom-html" && (
        <div>
          <FieldLabel>Custom HTML (GitHub-permitted tags)</FieldLabel>
          <Textarea
            value={d.rawHtml || ""}
            onChange={(e) => updateData({ rawHtml: e.target.value })}
            rows={10}
            className="font-mono text-xs"
          />
        </div>
      )}

      {/* Custom Markdown */}
      {section.type === "custom-markdown" && (
        <div>
          <FieldLabel>Custom Markdown Block</FieldLabel>
          <Textarea
            value={d.rawMarkdown || ""}
            onChange={(e) => updateData({ rawMarkdown: e.target.value })}
            rows={10}
            className="font-mono text-xs"
          />
        </div>
      )}

      {/* Footer */}
      {section.type === "footer" && (
        <div className="space-y-4">
          <div>
            <FieldLabel>Footer Message</FieldLabel>
            <Textarea
              value={d.footerText || ""}
              onChange={(e) => updateData({ footerText: e.target.value })}
              rows={2}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
            <span className="text-xs font-medium">Show Visitor Counter Badge</span>
            <Switch
              checked={Boolean(d.showVisitorBadge)}
              onCheckedChange={(v) => updateData({ showVisitorBadge: v })}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
            <span className="text-xs font-medium">Show Back to Top Link</span>
            <Switch
              checked={Boolean(d.showBackToTop)}
              onCheckedChange={(v) => updateData({ showBackToTop: v })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
