import { ReadmeTemplate, TemplateCategory } from "@/types/readme";
import { PROFILE_TEMPLATES } from "./profile-templates";
import { REPO_PROJECT_ORG_TEMPLATES } from "./repo-project-org-templates";

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Minimal",
  "Professional",
  "Dark",
  "Colorful",
  "Rainbow Pastel",
  "Creative",
  "Neon",
  "Animated",
  "Terminal",
  "Technical",
  "Portfolio",
  "Glassmorphism",
  "Editorial",
];

export const ALL_TEMPLATES: ReadmeTemplate[] = [
  ...PROFILE_TEMPLATES,
  ...REPO_PROJECT_ORG_TEMPLATES,
];

export function getTemplateById(id: string): ReadmeTemplate | undefined {
  return ALL_TEMPLATES.find((t) => t.id === id);
}
