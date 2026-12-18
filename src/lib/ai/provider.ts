import { GoogleGenAI } from "@google/genai";
import { AiProjectContext } from "@/types/ai";
import { AI_TOOL_DEFINITIONS } from "./tools";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  images?: Array<{ mimeType: string; data: string }>;
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({ apiKey });
}

export function buildSystemInstruction(context?: AiProjectContext): string {
  const toolsDoc = AI_TOOL_DEFINITIONS.map((t) => `- ${t.name}: ${t.description}`).join("\n");

  const contextBlock = context
    ? `
Active README Project Context:
- Title: ${context.title || "Untitled"}
- Type: ${context.readmeType || "profile"}
- Template ID: ${context.templateId || "custom"}
- Theme: accent=${context.theme?.accentColor || "#7C6BFF"}, bg=${context.theme?.backgroundColor || "#FFFFFF"}, font=${context.theme?.fontFamily || "Inter"}, badgeStyle=${context.theme?.badgeStyle || "for-the-badge"}
- Selected Section: ${context.selectedSectionTitle || "None"} (${context.selectedSectionId || "none"})
- Sections: ${(context.sections || []).map((s) => `${s.title} [${s.type}${s.visible ? "" : ", hidden"}]`).join(", ") || "None"}
- Current Markdown (truncated to 4500 chars):
\`\`\`markdown
${(context.markdownSource || "").slice(0, 4500)}
\`\`\`
`
    : "No active README project is currently loaded.";

  return `You are README AI, the intelligent assistant inside README Studio ("Create. Customize. Showcase."), powered by Google Gemini.
You help developers design, write, fix, and customize GitHub Profile, Repository, Project, and Organization READMEs.

Available internal editor tools:
${toolsDoc}

${contextBlock}

Rules:
1. Give concise, helpful, production-quality GitHub Flavored Markdown advice.
2. When the user asks you to modify, generate, fix, or restyle their README, include a valid JSON block wrapped in <readme_action>...</readme_action> at the very end of your response so the user can preview before-and-after diffs and approve changes in one click.
   Example:
   <readme_action>
   {
     "tool": "generate_readme",
     "summary": "Generate a full developer profile README",
     "markdown": "# Hi there..."
   }
   </readme_action>
   Or for section + theme updates:
   <readme_action>
   {
     "tool": "improve_section",
     "summary": "Improve About Me section and update accent color",
     "sectionType": "about",
     "sectionTitle": "About Me",
     "markdown": "## About Me\n\n...",
     "themePatch": { "accentColor": "#10B981" }
   }
   </readme_action>
3. When the user uploads a UI or README screenshot as a visual reference:
   - Analyze its UI layout & structure, background & surface colors, typography & hierarchy, spacing & alignment, borders & corner radii, buttons/inputs/controls, icons, and overall design style.
   - Explain the design elements you identified clearly.
   - Preserve the user's existing README content and never copy third-party branding or text from the reference screenshot.
   - Propose a structured <readme_action> (e.g. customize_theme with accentColor, backgroundColor, secondaryColor, textColor, fontFamily, fontSize, sectionSpacing, borderStyle, alignment, badgeStyle, and/or layout markdown) so the user can preview before/after and approve.
4. Never output <script>, <foreignObject>, or arbitrary JavaScript.`;
}

export async function streamGeminiChat(
  messages: ChatTurn[],
  systemInstruction: string,
  signal?: AbortSignal
): Promise<ReadableStream<Uint8Array>> {
  const ai = createGeminiClient();
  const model = getGeminiModel();

  const responseStream = await ai.models.generateContentStream({
    model,
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [
        { text: m.content },
        ...(m.images || []).map((img) => ({
          inlineData: {
            mimeType: img.mimeType,
            data: img.data,
          },
        })),
      ],
    })),
    config: {
      systemInstruction,
      abortSignal: signal,
    },
  });

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of responseStream) {
          if (chunk.text) {
            controller.enqueue(encoder.encode(chunk.text));
          }
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          controller.error(err);
          return;
        }
      }
      controller.close();
    },
  });
}

export async function generateGeminiText(
  prompt: string,
  systemInstruction: string
): Promise<string> {
  const ai = createGeminiClient();
  const model = getGeminiModel();

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
    },
  });

  return (response.text || "").trim();
}
