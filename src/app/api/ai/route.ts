import { NextRequest, NextResponse } from "next/server";
import { generateGeminiText, isGeminiConfigured } from "@/lib/ai/provider";

type AiAction = "generate-full" | "improve" | "write-bio" | "generate-docs";

interface AiRequestBody {
  action: AiAction;
  prompt: string;
  readmeType?: string;
  currentMarkdown?: string;
  projectTitle?: string;
}

function buildSystemPrompt(action: AiAction, readmeType: string): string {
  const base =
    "You are an expert developer-relations writer and senior software engineer. Output clean, idiomatic GitHub Flavored Markdown only (no wrapping ```markdown fences).";
  switch (action) {
    case "generate-full":
      return `${base} Create a complete, well-structured ${readmeType} README.md based on the user's description.`;
    case "improve":
      return `${base} Improve and polish the provided README.md for clarity, structure, and developer appeal while preserving factual details.`;
    case "write-bio":
      return `${base} Write an engaging, concise "About Me" or "Overview" Markdown section.`;
    case "generate-docs":
      return `${base} Write a clear Installation, Quickstart, and Usage Markdown section with realistic shell and code examples.`;
  }
}

export async function POST(request: NextRequest) {
  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        code: "MISSING_CREDENTIALS",
        error:
          "Google Gemini API key is not configured. Set GEMINI_API_KEY in .env.local to use AI generation.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as AiRequestBody;
    if (!body.action) {
      return NextResponse.json({ error: "Missing AI action." }, { status: 400 });
    }

    const systemPrompt = buildSystemPrompt(body.action, body.readmeType || "profile");
    const userContent =
      body.action === "improve"
        ? `User instructions: ${body.prompt || "Polish structure and readability."}\n\nCurrent README:\n${body.currentMarkdown || ""}`
        : `Project Title: ${body.projectTitle || "Untitled"}\nREADME Type: ${body.readmeType || "profile"}\nPrompt: ${body.prompt}`;

    const markdown = await generateGeminiText(userContent, systemPrompt);
    return NextResponse.json({ markdown, provider: "gemini" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process Gemini AI request.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
