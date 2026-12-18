import { ReadmeTheme, ReadmeType, SectionType } from "./readme";

export type AiToolName =
  | "generate_readme"
  | "improve_section"
  | "fix_markdown"
  | "suggest_template"
  | "generate_svg"
  | "customize_theme"
  | "explain_markdown";

export interface AiProposedChange {
  id: string;
  tool: AiToolName;
  summary: string;
  markdown?: string;
  sectionId?: string;
  sectionType?: SectionType;
  sectionTitle?: string;
  themePatch?: Partial<ReadmeTheme>;
  templateId?: string;
  svgCode?: string;
  reorderSectionIds?: string[];
  applied?: boolean;
}

export interface AiImageAttachment {
  id: string;
  name: string;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  dataUrl: string;
}

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  images?: AiImageAttachment[];
  proposal?: AiProposedChange;
  error?: boolean;
}

export interface AiConversation {
  id: string;
  title: string;
  projectId?: string;
  messages: AiMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AiProjectContext {
  projectId?: string;
  title?: string;
  readmeType?: ReadmeType;
  templateId?: string;
  theme?: ReadmeTheme;
  selectedSectionId?: string | null;
  selectedSectionTitle?: string;
  sections?: Array<{ id: string; type: SectionType; title: string; visible: boolean }>;
  markdownSource?: string;
}
