"use client";

import React, { useState } from "react";
import { Loader2, Sparkles, Wand2, Check } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

type AiAction = "generate-full" | "improve" | "write-bio" | "generate-docs";

interface AiAssistantModalProps {
  open: boolean;
  onClose: () => void;
  projectTitle: string;
  readmeType: string;
  currentMarkdown: string;
  onApplyMarkdown: (markdown: string, mode: "replace" | "append") => void;
}

const ACTIONS: Array<{ id: AiAction; label: string; placeholder: string }> = [
  {
    id: "generate-full",
    label: "Generate Full README",
    placeholder: "e.g. Full-stack TypeScript & React engineer building developer tools and open-source CLIs...",
  },
  {
    id: "improve",
    label: "Polish Current README",
    placeholder: "e.g. Make it more concise, add badges, and improve section headings...",
  },
  {
    id: "write-bio",
    label: "Write About / Bio",
    placeholder: "e.g. 5 years building Next.js SaaS apps, design systems, and cloud APIs...",
  },
  {
    id: "generate-docs",
    label: "Install & Usage Docs",
    placeholder: "e.g. A CLI tool and TypeScript SDK for validating API schemas...",
  },
];

export function AiAssistantModal({
  open,
  onClose,
  projectTitle,
  readmeType,
  currentMarkdown,
  onApplyMarkdown,
}: AiAssistantModalProps) {
  const { toast } = useToast();
  const [action, setAction] = useState<AiAction>("generate-full");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [provider, setProvider] = useState<string | null>(null);

  const activeAction = ACTIONS.find((a) => a.id === action) || ACTIONS[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && action !== "improve") {
      toast({
        title: "Enter a prompt",
        description: "Describe what you want AI to generate.",
        type: "info",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          prompt,
          readmeType,
          currentMarkdown,
          projectTitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "AI generation failed.");
      }
      setResult(data.markdown || "");
      setProvider(data.provider || "local-smart");
    } catch (err) {
      toast({
        title: "AI generation failed",
        description: err instanceof Error ? err.message : "Unknown error",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="AI README Assistant"
      description="Generate, polish, or expand your README Markdown with AI."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Action Pills */}
        <div className="flex flex-wrap gap-1.5">
          {ACTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAction(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                action === item.id
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Prompt Form */}
        <form onSubmit={handleGenerate} className="space-y-3">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={activeAction.placeholder}
            rows={3}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--text-secondary)]">
              Powered by Google Gemini (`GEMINI_API_KEY` configured on server).
            </span>
            <Button type="submit" size="sm" disabled={loading}>
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {loading ? "Generating..." : "Generate"}
            </Button>
          </div>
        </form>

        {/* Output Preview */}
        {result && (
          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Generated Markdown
              </span>
              {provider && (
                <Badge variant="accent" className="text-[10px]">
                  GOOGLE GEMINI
                </Badge>
              )}
            </div>
            <pre className="max-h-60 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 font-mono text-xs whitespace-pre-wrap text-[var(--text-primary)]">
              {result}
            </pre>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  onApplyMarkdown(result, "append");
                  onClose();
                }}
              >
                <Wand2 className="h-3.5 w-3.5" />
                Append to README
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onApplyMarkdown(result, "replace");
                  onClose();
                }}
              >
                <Check className="h-3.5 w-3.5" />
                Replace README
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
