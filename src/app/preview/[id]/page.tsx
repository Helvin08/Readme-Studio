"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  FileText,
  FolderArchive,
  PenLine,
  ArrowLeft,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarkdownPreview } from "@/components/preview/markdown-preview";
import { useEditorStore } from "@/store/editor-store";
import {
  copyMarkdownToClipboard,
  downloadReadmeMarkdown,
  exportProjectAsZip,
} from "@/lib/export";
import { useToast } from "@/components/ui/toast";

function PreviewWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();
  const hydrate = useEditorStore((s) => s.hydrate);
  const hydrated = useEditorStore((s) => s.hydrated);
  const projects = useEditorStore((s) => s.projects);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const project = projects.find((p) => p.id === id) || projects[0];

  if (!hydrated || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)]">
        Loading Preview...
      </div>
    );
  }

  const lineCount = project.markdownSource.split("\n").length;

  const handleCopy = async () => {
    try {
      await copyMarkdownToClipboard(project.markdownSource);
      setCopied(true);
      toast({ title: "Markdown copied to clipboard", type: "success" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: "Copy failed", type: "error" });
    }
  };

  const handleDownload = () => {
    downloadReadmeMarkdown(project.markdownSource, "README.md");
    toast({ title: "Downloaded README.md", type: "success" });
  };

  const handleExportZip = async () => {
    try {
      await exportProjectAsZip(project);
      toast({
        title: "Exported README + SVG assets",
        description: "ZIP archive downloaded successfully.",
        type: "success",
      });
    } catch {
      toast({ title: "ZIP export failed", type: "error" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <span className="text-[var(--text-secondary)]">/</span>
              <Badge variant="accent" className="capitalize">
                {project.type}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{project.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Markdown
            </Button>
            <Button variant="secondary" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
              Download README.md
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportZip}>
              <FolderArchive className="h-3.5 w-3.5" />
              Export Assets (ZIP)
            </Button>
            <Link href={`/editor/${project.id}`}>
              <Button size="sm">
                <PenLine className="h-3.5 w-3.5" />
                Edit README
              </Button>
            </Link>
          </div>
        </div>

        {/* GitHub-inspired File Container */}
        <div className="rounded-xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717] overflow-hidden shadow-lg">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/60 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-mono font-medium">
              <FileText className="h-4 w-4 text-[var(--accent)]" />
              <span>README.md</span>
            </div>
            <div className="text-[var(--text-secondary)] font-mono">
              {lineCount} lines · {project.markdownSource.length} chars
            </div>
          </div>

          <div className="p-2 sm:p-4">
            <MarkdownPreview
              markdown={project.markdownSource}
              theme={project.theme}
              className="border-0"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)]">
          <Logo variant="icon" size="lg" />
          <span>Loading Preview...</span>
        </div>
      }
    >
      <PreviewWorkspace params={params} />
    </Suspense>
  );
}
