"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { ReadmeTheme } from "@/types/readme";
import { cn } from "@/lib/utils";

const githubSanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    div: [...(defaultSchema.attributes?.div || []), "align"],
    p: [...(defaultSchema.attributes?.p || []), "align"],
    h1: [...(defaultSchema.attributes?.h1 || []), "align"],
    h2: [...(defaultSchema.attributes?.h2 || []), "align"],
    h3: [...(defaultSchema.attributes?.h3 || []), "align"],
    img: [...(defaultSchema.attributes?.img || []), "src", "alt", "width", "height", "align"],
    a: [...(defaultSchema.attributes?.a || []), "href", "target", "rel"],
  },
};

interface MarkdownPreviewProps {
  markdown: string;
  theme?: ReadmeTheme;
  device?: "desktop" | "mobile";
  className?: string;
}

function isDarkHex(hex?: string): boolean {
  if (!hex || !hex.startsWith("#") || (hex.length !== 7 && hex.length !== 4)) {
    return false;
  }
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export function MarkdownPreview({
  markdown,
  theme,
  device = "desktop",
  className,
}: MarkdownPreviewProps) {
  const bg = theme?.backgroundColor || "#FFFFFF";
  const darkBg = isDarkHex(bg);
  const resolvedTextColor = darkBg
    ? isDarkHex(theme?.textColor) || !theme?.textColor
      ? "#F4F4F5"
      : theme.textColor
    : !theme?.textColor || !isDarkHex(theme?.textColor)
    ? "#171717"
    : theme.textColor;
  const fontClass =
    theme?.fontFamily === "JetBrains Mono"
      ? "font-mono"
      : theme?.fontFamily === "Georgia"
      ? "font-serif"
      : "font-sans";

  const sizeClass =
    theme?.fontSize === "sm"
      ? "text-[13px]"
      : theme?.fontSize === "lg"
      ? "text-[16px]"
      : "text-[14.5px]";

  const borderClass =
    theme?.borderStyle === "none"
      ? "border-transparent"
      : theme?.borderStyle === "solid"
      ? "border-2 border-[var(--border-subtle)]"
      : theme?.borderStyle === "dashed"
      ? "border border-dashed border-[var(--border-subtle)]"
      : theme?.borderStyle === "accent"
      ? "border"
      : "border border-[var(--border-subtle)]";

  return (
    <div
      className={cn(
        "mx-auto transition-all duration-200 rounded-xl overflow-hidden",
        device === "mobile" ? "max-w-[390px] shadow-xl" : "w-full",
        borderClass,
        className
      )}
      style={{
        backgroundColor: bg,
        color: resolvedTextColor,
        borderColor:
          theme?.borderStyle === "accent" ? theme.accentColor : undefined,
      }}
    >
      <div
        className={cn(
          "markdown-body p-6 sm:p-8",
          fontClass,
          sizeClass
        )}
        style={
          {
            "--accent": theme?.accentColor || "#8B7CFF",
          } as React.CSSProperties
        }
      >
        {markdown.trim() ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, [rehypeSanitize, githubSanitizeSchema]]}
          >
            {markdown}
          </ReactMarkdown>
        ) : (
          <div className="py-16 text-center text-sm opacity-60">
            Your README preview will appear here as you add sections or write Markdown.
          </div>
        )}
      </div>
    </div>
  );
}
