import { AiProposedChange, AiToolName } from "@/types/ai";
import { ReadmeTheme, SectionType } from "@/types/readme";
import { generateId } from "@/lib/utils";
import { sanitizeHexColor } from "@/lib/validators";

const VALID_TOOLS: Set<AiToolName> = new Set([
  "generate_readme",
  "improve_section",
  "fix_markdown",
  "suggest_template",
  "generate_svg",
  "customize_theme",
  "explain_markdown",
]);

const VALID_SECTION_TYPES: Set<SectionType> = new Set([
  "header",
  "about",
  "skills",
  "tech-stack",
  "github-stats",
  "contribution-graph",
  "projects",
  "experience",
  "education",
  "certifications",
  "social-links",
  "custom-html",
  "custom-markdown",
  "footer",
]);

export const AI_TOOL_DEFINITIONS = [
  {
    name: "generate_readme",
    description: "Generate a complete README.md or replace the active README Markdown.",
  },
  {
    name: "improve_section",
    description: "Improve or add a specific README section (e.g., About Me, Header, Skills, Projects).",
  },
  {
    name: "fix_markdown",
    description: "Fix Markdown syntax, table formatting, links, or GitHub Flavored Markdown issues.",
  },
  {
    name: "suggest_template",
    description: "Suggest one of README Studio's templates by ID.",
  },
  {
    name: "generate_svg",
    description: "Generate a safe static SVG header or footer banner.",
  },
  {
    name: "customize_theme",
    description: "Propose theme color, font, spacing, or badge style updates.",
  },
  {
    name: "explain_markdown",
    description: "Explain Markdown or GitHub README concepts without modifying the editor.",
  },
];

/**
 * Extracts and validates a structured <readme_action>{...}</readme_action> JSON block
 * from an AI response, stripping any unsafe scripts or invalid fields.
 */
export function parseAndValidateProposal(rawText: string): {
  cleanText: string;
  proposal?: AiProposedChange;
} {
  const match = rawText.match(/<readme_action>\s*([\s\S]*?)\s*<\/readme_action>/i);
  if (!match) {
    return { cleanText: rawText };
  }

  const cleanText = rawText.replace(match[0], "").trim();

  try {
    const parsed = JSON.parse(match[1]) as Record<string, unknown>;
    const tool = parsed.tool as AiToolName;
    if (!VALID_TOOLS.has(tool)) {
      return { cleanText };
    }

    const proposal: AiProposedChange = {
      id: generateId("prop"),
      tool,
      summary:
        typeof parsed.summary === "string" && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 180)
          : `Proposed ${tool.replace(/_/g, " ")}`,
    };

    if (typeof parsed.markdown === "string") {
      proposal.markdown = parsed.markdown;
    }
    if (typeof parsed.sectionId === "string") {
      proposal.sectionId = parsed.sectionId;
    }
    if (typeof parsed.sectionType === "string" && VALID_SECTION_TYPES.has(parsed.sectionType as SectionType)) {
      proposal.sectionType = parsed.sectionType as SectionType;
    }
    if (typeof parsed.sectionTitle === "string") {
      proposal.sectionTitle = parsed.sectionTitle.slice(0, 80);
    }
    if (typeof parsed.templateId === "string") {
      proposal.templateId = parsed.templateId;
    }
    if (typeof parsed.svgCode === "string") {
      // Strip script tags, foreignObject, javascript: URIs, and event handlers for safety
      const safeSvg = parsed.svgCode
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
        .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
        .replace(/javascript:/gi, "")
        .replace(/\son\w+\s*=\s*["'][^"']*["']/gi, "")
        .trim();
      if (safeSvg.startsWith("<svg") && safeSvg.endsWith("</svg>")) {
        proposal.svgCode = safeSvg;
      }
    }
    if (parsed.themePatch && typeof parsed.themePatch === "object") {
      const tp = parsed.themePatch as Record<string, unknown>;
      const validPatch: Partial<ReadmeTheme> = {};
      if (typeof tp.accentColor === "string") {
        validPatch.accentColor = sanitizeHexColor(tp.accentColor, "#7C6BFF");
      }
      if (typeof tp.backgroundColor === "string") {
        validPatch.backgroundColor = sanitizeHexColor(tp.backgroundColor, "#FFFFFF");
      }
      if (typeof tp.secondaryColor === "string") {
        validPatch.secondaryColor = sanitizeHexColor(tp.secondaryColor, "#FFF9EB");
      }
      if (typeof tp.textColor === "string") {
        validPatch.textColor = sanitizeHexColor(tp.textColor, "#171717");
      }
      if (
        tp.fontFamily === "Inter" ||
        tp.fontFamily === "JetBrains Mono" ||
        tp.fontFamily === "Space Grotesk" ||
        tp.fontFamily === "Georgia" ||
        tp.fontFamily === "System"
      ) {
        validPatch.fontFamily = tp.fontFamily;
      }
      if (tp.fontSize === "sm" || tp.fontSize === "base" || tp.fontSize === "lg") {
        validPatch.fontSize = tp.fontSize;
      }
      if (
        tp.sectionSpacing === "compact" ||
        tp.sectionSpacing === "normal" ||
        tp.sectionSpacing === "relaxed"
      ) {
        validPatch.sectionSpacing = tp.sectionSpacing;
      }
      if (
        tp.borderStyle === "none" ||
        tp.borderStyle === "subtle" ||
        tp.borderStyle === "solid" ||
        tp.borderStyle === "dashed" ||
        tp.borderStyle === "accent"
      ) {
        validPatch.borderStyle = tp.borderStyle;
      }
      if (tp.alignment === "left" || tp.alignment === "center" || tp.alignment === "right") {
        validPatch.alignment = tp.alignment;
      }
      if (
        tp.badgeStyle === "flat" ||
        tp.badgeStyle === "flat-square" ||
        tp.badgeStyle === "for-the-badge" ||
        tp.badgeStyle === "plastic" ||
        tp.badgeStyle === "social"
      ) {
        validPatch.badgeStyle = tp.badgeStyle;
      }
      proposal.themePatch = validPatch;
    }

    return { cleanText, proposal };
  } catch {
    return { cleanText };
  }
}

export interface DiffLine {
  type: "added" | "removed" | "context";
  text: string;
}

export function computeSimpleLineDiff(before: string, after: string): DiffLine[] {
  const oldLines = before.split("\n");
  const newLines = after.split("\n");
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);
  const result: DiffLine[] = [];

  for (const line of oldLines) {
    if (!newSet.has(line) && line.trim() !== "") {
      result.push({ type: "removed", text: line });
    }
  }
  for (const line of newLines) {
    if (!oldSet.has(line)) {
      result.push({ type: "added", text: line });
    } else {
      result.push({ type: "context", text: line });
    }
  }
  return result.slice(0, 80);
}
