import { NextRequest, NextResponse } from "next/server";
import {
  buildSystemInstruction,
  ChatTurn,
  isGeminiConfigured,
  streamGeminiChat,
} from "@/lib/ai/provider";
import { AiProjectContext } from "@/types/ai";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 25;
const ipRequests = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequests.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return true;
}

const ALLOWED_IMAGE_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_IMAGES_PER_MSG = 4;
const MAX_IMAGE_BASE64_CHARS = 5_600_000; // ~4MB binary

function sanitizeImages(
  raw: unknown
): Array<{ mimeType: string; data: string }> | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const valid: Array<{ mimeType: string; data: string }> = [];
  for (const item of raw.slice(0, MAX_IMAGES_PER_MSG)) {
    if (
      item &&
      typeof item === "object" &&
      typeof (item as { mimeType?: unknown }).mimeType === "string" &&
      ALLOWED_IMAGE_MIME.has((item as { mimeType: string }).mimeType) &&
      typeof (item as { data?: unknown }).data === "string" &&
      (item as { data: string }).data.length > 0 &&
      (item as { data: string }).data.length <= MAX_IMAGE_BASE64_CHARS
    ) {
      valid.push({
        mimeType: (item as { mimeType: string }).mimeType,
        data: (item as { data: string }).data,
      });
    }
  }
  return valid.length > 0 ? valid : undefined;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a minute before sending more messages." },
      { status: 429 }
    );
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        code: "MISSING_CREDENTIALS",
        error: "Google Gemini API key is not configured.",
        instructions:
          "Set GEMINI_API_KEY (and optionally GEMINI_MODEL) in your server .env.local file to enable README AI.",
      },
      { status: 503 }
    );
  }

  let body: { messages?: ChatTurn[]; context?: AiProjectContext };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "Messages array is required and cannot be empty." },
      { status: 400 }
    );
  }

  if (messages.length > 40) {
    return NextResponse.json(
      { error: "Conversation exceeds 40-message context limit. Please start a new chat." },
      { status: 400 }
    );
  }

  const totalChars = messages.reduce(
    (sum, m) => sum + (typeof m.content === "string" ? m.content.length : 0),
    0
  );
  if (totalChars > 32_000) {
    return NextResponse.json(
      { error: "Prompt is too large (max 32,000 characters)." },
      { status: 400 }
    );
  }

  const sanitizedMessages: ChatTurn[] = messages
    .filter(
      (m) =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        (m.content.trim().length > 0 || (Array.isArray(m.images) && m.images.length > 0))
    )
    .map((m) => ({
      role: m.role,
      content: m.content.trim() || "Analyze this UI reference image.",
      images: sanitizeImages(m.images),
    }));

  if (sanitizedMessages.length === 0) {
    return NextResponse.json(
      { error: "No valid messages provided." },
      { status: 400 }
    );
  }

  try {
    const systemInstruction = buildSystemInstruction(body.context);
    const stream = await streamGeminiChat(
      sanitizedMessages,
      systemInstruction,
      request.signal
    );

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to communicate with Google Gemini API.";
    const isAuthError =
      message.includes("401") ||
      message.includes("403") ||
      message.toLowerCase().includes("api key");
    return NextResponse.json(
      {
        error: isAuthError
          ? "Invalid or unauthorized GEMINI_API_KEY. Please verify your server configuration."
          : message,
      },
      { status: isAuthError ? 401 : 502 }
    );
  }
}
