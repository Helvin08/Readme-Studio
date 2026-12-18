import {
  PreviewVariant,
  ReadmeSection,
  ReadmeTemplate,
  ReadmeTheme,
  ReadmeType,
  SectionType,
  TemplateCategory,
} from "@/types/readme";
import { createDefaultSection, DEFAULT_THEME } from "@/lib/markdown";

export interface TemplateBlueprint {
  id: string;
  name: string;
  category: TemplateCategory;
  readmeType: ReadmeType;
  description: string;
  accentColor: string;
  bgColor: string;
  previewVariant: PreviewVariant;
  tags: string[];
  themeOverrides?: Partial<ReadmeTheme>;
  sections: Array<{
    type: SectionType;
    title?: string;
    alignment?: "left" | "center" | "right";
    data?: Record<string, unknown>;
  }>;
}

export function buildTemplate(bp: TemplateBlueprint): ReadmeTemplate {
  const theme: ReadmeTheme = {
    ...DEFAULT_THEME,
    backgroundColor: bp.bgColor,
    accentColor: bp.accentColor,
    ...bp.themeOverrides,
  };

  const sections: ReadmeSection[] = bp.sections.map((s, idx) => {
    const base = createDefaultSection(s.type);
    return {
      ...base,
      id: `${bp.id}_sec_${idx}`,
      title: s.title ?? base.title,
      alignment: s.alignment ?? base.alignment,
      data: {
        ...base.data,
        ...(s.data || {}),
      },
    };
  });

  return {
    id: bp.id,
    name: bp.name,
    category: bp.category,
    readmeType: bp.readmeType,
    description: bp.description,
    accentColor: bp.accentColor,
    bgColor: bp.bgColor,
    previewVariant: bp.previewVariant,
    tags: bp.tags,
    theme,
    sections,
  };
}
