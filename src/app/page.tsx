"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Code2,
  Download,
  Layers,
  LayoutTemplate,
  Sparkles,
  Wand2,
  Check,
  Eye,
} from "lucide-react";
import { GitHubIcon } from "@/components/ui/github-icon";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ALL_TEMPLATES } from "@/templates";
import { TemplateThumbnail } from "@/components/templates/template-thumbnail";
import { MarkdownPreview } from "@/components/preview/markdown-preview";
import { generateMarkdownFromSections, DEFAULT_THEME } from "@/lib/markdown";
import { useEditorStore } from "@/store/editor-store";

const BENTO_COLORS = ["#FF6FAE", "#5795F5", "#FFD66B", "#7BD995", "#AA8AF5", "#FF6FAE"];

const FEATURES = [
  {
    icon: Layers,
    title: "Drag-and-Drop Section Builder",
    description:
      "Compose headers, skills, GitHub stats, project tables, experience, and custom HTML or Markdown blocks effortlessly.",
  },
  {
    icon: Code2,
    title: "Dual Visual & Monaco Editor",
    description:
      "Switch seamlessly between structured visual forms and a full Monaco Markdown source editor without losing your edits.",
  },
  {
    icon: LayoutTemplate,
    title: "32+ Distinct Templates",
    description:
      "Curated layouts across Minimal, Terminal, Neon, Editorial, Glassmorphism, Portfolio, and Technical categories.",
  },
  {
    icon: GitHubIcon,
    title: "One-Click GitHub Import",
    description:
      "Fetch your public profile, bio, avatar, links, and top starred repositories via the GitHub REST API.",
  },
  {
    icon: Wand2,
    title: "Deep Theme Customization",
    description:
      "Control background & accent colors, typography, spacing, borders, badge styles, and animated typing SVGs.",
  },
  {
    icon: Download,
    title: "Production ZIP & SVG Export",
    description:
      "Copy Markdown, download README.md, or export a complete ZIP bundle with generated SVG banners and theme config.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    bg: "#FF6FAE",
    title: "Pick a Template or Ask AI",
    description:
      "Choose from Profile, Repository, Project, or Organization READMEs—or let README AI onboard you step by step.",
  },
  {
    step: "02",
    bg: "#FFD66B",
    title: "Customize Visually or in Code",
    description:
      "Reorder sections, import your GitHub repositories, add 240+ developer icons, or edit raw GFM in Monaco.",
  },
  {
    step: "03",
    bg: "#7BD995",
    title: "Preview & Export Anywhere",
    description:
      "Inspect desktop and mobile GitHub rendering, then copy Markdown or download your README + SVG asset bundle.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const createProjectFromTemplate = useEditorStore((s) => s.createProjectFromTemplate);
  const [showcaseTab, setShowcaseTab] = useState<"profile" | "repository">("profile");

  const featuredTemplates = ALL_TEMPLATES.slice(0, 6);
  const profileTemplate = ALL_TEMPLATES[0];
  const repoTemplate = ALL_TEMPLATES.find((t) => t.readmeType === "repository") || ALL_TEMPLATES[12];

  const activeShowcase = showcaseTab === "profile" ? profileTemplate : repoTemplate;
  const showcaseMarkdown = generateMarkdownFromSections(
    activeShowcase.sections,
    activeShowcase.theme
  );

  const handleUseTemplate = (tpl: (typeof ALL_TEMPLATES)[number]) => {
    const proj = createProjectFromTemplate(tpl);
    router.push(`/editor/${proj.id}`);
  };

  return (
    <div className="min-h-screen flex flex-col text-[#171717]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b-2 border-[#171717]">
          <div className="mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-24 lg:pb-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-3xl text-center space-y-6"
            >
              <Badge variant="default" className="px-3.5 py-1 text-xs shadow-[2px_2px_0_#171717]">
                <Sparkles className="h-3.5 w-3.5" />
                Create. Customize. Showcase.
              </Badge>

              <h1 className="text-4xl font-black tracking-tight sm:text-6xl leading-[1.05]">
                Your GitHub README.{" "}
                <span className="inline-block rounded-xl border-2 border-[#171717] bg-[#FFD66B] px-3 py-0.5 shadow-[4px_4px_0_#171717]">
                  Your Style.
                </span>
              </h1>

              <p className="mx-auto max-w-2xl text-base sm:text-lg font-medium text-[#4A4A4A] leading-relaxed">
                The playful, production-grade GitHub README studio combining visual section
                building, Monaco Markdown editing, Google Gemini AI, and live GitHub preview.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <Link href="/editor/starter-profile">
                  <Button size="lg" className="gap-2">
                    Create Your README
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/templates">
                  <Button size="lg" variant="secondary">
                    Explore Templates
                  </Button>
                </Link>
                <Link href="/ai">
                  <Button size="lg" className="bg-[#FF6FAE] text-[#171717]">
                    <Bot className="h-4 w-4" />
                    Try README AI
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Colorful Editorial Bento Grid */}
            <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Bento 1: README AI (Pink) */}
              <div className="md:col-span-5 rounded-2xl border-2 border-[#171717] bg-[#FF6FAE] p-6 shadow-[5px_5px_0_#171717] flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1 text-xs font-bold">
                    GEMINI AI
                  </span>
                  <Bot className="h-6 w-6 text-[#171717]" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black">README AI Assistant</h3>
                  <p className="text-sm font-medium text-[#171717]/85">
                    Guided 10-step onboarding, GitHub profile fetching, and before/after diff previews.
                  </p>
                </div>
                <Link href="/ai" className="inline-flex items-center gap-1.5 text-xs font-bold underline">
                  Launch README AI <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Bento 2: Visual Section Builder (Blue) */}
              <div className="md:col-span-7 rounded-2xl border-2 border-[#171717] bg-[#5795F5] p-6 shadow-[5px_5px_0_#171717] flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1 text-xs font-bold">
                    VISUAL BUILDER
                  </span>
                  <Layers className="h-6 w-6 text-[#171717]" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {["Header & Logo", "About Me", "240+ Dev Icons", "GitHub Stats", "Projects Table", "Social Links"].map(
                    (sec) => (
                      <div
                        key={sec}
                        className="flex items-center justify-between rounded-xl border-2 border-[#171717] bg-white px-3 py-2 text-xs font-bold shadow-[2px_2px_0_#171717]"
                      >
                        <span className="truncate">{sec}</span>
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#171717]" />
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Bento 3: Monaco Markdown (Yellow) */}
              <div className="md:col-span-7 rounded-2xl border-2 border-[#171717] bg-[#FFD66B] p-6 shadow-[5px_5px_0_#171717] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1 text-xs font-bold">
                    MONACO SOURCE
                  </span>
                  <Code2 className="h-6 w-6 text-[#171717]" />
                </div>
                <div className="rounded-xl border-2 border-[#171717] bg-white p-4 font-mono text-xs space-y-1.5 shadow-[3px_3px_0_#171717]">
                  <p className="font-bold text-[#AA8AF5]"># Hi there, I&apos;m Alex Rivera</p>
                  <p className="text-[#4A4A4A]">**Senior Full-Stack Engineer**</p>
                  <p className="text-[#171717]">| Frontend | `TypeScript` `Next.js` |</p>
                </div>
              </div>

              {/* Bento 4: Live Preview & Export (Green) */}
              <div className="md:col-span-5 rounded-2xl border-2 border-[#171717] bg-[#7BD995] p-6 shadow-[5px_5px_0_#171717] flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1 text-xs font-bold">
                    LIVE PREVIEW &amp; ZIP
                  </span>
                  <Eye className="h-6 w-6 text-[#171717]" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black">Export README + SVGs</h3>
                  <p className="text-sm font-medium text-[#171717]/85">
                    Desktop &amp; mobile GitHub rendering with one-click Markdown and ZIP asset export.
                  </p>
                </div>
                <Link href="/preview/starter-profile" className="inline-flex items-center gap-1.5 text-xs font-bold underline">
                  View Live Preview <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Templates */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="accent" className="mb-3">
                32+ Curated Templates
              </Badge>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                Featured Templates
              </h2>
              <p className="text-sm sm:text-base font-medium text-[#4A4A4A] mt-1">
                Every template has a distinct layout, typography, and section architecture.
              </p>
            </div>
            <Link href="/templates">
              <Button variant="secondary" className="gap-1.5">
                Browse All Templates
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="neo-card overflow-hidden transition-transform hover:-translate-y-1 flex flex-col"
              >
                <TemplateThumbnail template={tpl} />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="font-bold text-[#171717]">{tpl.name}</h3>
                      <Badge variant="default">{tpl.category}</Badge>
                    </div>
                    <p className="text-xs text-[#4A4A4A] leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleUseTemplate(tpl)}
                    >
                      Customize
                    </Button>
                    <Link href={`/templates?preview=${tpl.id}`}>
                      <Button size="sm" variant="secondary">
                        Preview
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Features */}
        <section className="border-y-2 border-[#171717] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                Built like a creative developer studio
              </h2>
              <p className="text-sm sm:text-base font-medium text-[#4A4A4A] mt-2">
                No rigid forms or throwaway generators. Edit visually, inspect clean Markdown, and
                export production assets.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                const color = BENTO_COLORS[idx % BENTO_COLORS.length];
                return (
                  <div
                    key={feat.title}
                    className="neo-card p-6 space-y-3 bg-[#FFF9EB]"
                  >
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#171717] shadow-[2px_2px_0_#171717]"
                      style={{ backgroundColor: color }}
                    >
                      <Icon className="h-5 w-5 text-[#171717]" />
                    </div>
                    <h3 className="font-bold text-[#171717]">{feat.title}</h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">How It Works</h2>
            <p className="text-sm sm:text-base font-medium text-[#4A4A4A] mt-2">
              From blank canvas to polished GitHub README in three steps.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="neo-card p-6 space-y-3"
                style={{ backgroundColor: item.bg }}
              >
                <span className="inline-block rounded-lg border-2 border-[#171717] bg-white px-2.5 py-0.5 font-mono text-xs font-black">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-black">{item.title}</h3>
                <p className="text-sm font-medium text-[#171717]/85 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Example README Showcase */}
        <section className="border-t-2 border-[#171717] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                  Example README Showcase
                </h2>
                <p className="text-sm font-medium text-[#4A4A4A] mt-1">
                  Real GitHub Flavored Markdown rendered live with README Studio.
                </p>
              </div>
              <div className="inline-flex rounded-xl border-2 border-[#171717] bg-[#FFF4D9] p-1 gap-1">
                <button
                  onClick={() => setShowcaseTab("profile")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    showcaseTab === "profile"
                      ? "bg-[#AA8AF5] text-[#171717] border-2 border-[#171717]"
                      : "text-[#4A4A4A] hover:text-[#171717]"
                  }`}
                >
                  Profile README
                </button>
                <button
                  onClick={() => setShowcaseTab("repository")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    showcaseTab === "repository"
                      ? "bg-[#FFD66B] text-[#171717] border-2 border-[#171717]"
                      : "text-[#4A4A4A] hover:text-[#171717]"
                  }`}
                >
                  Repository README
                </button>
              </div>
            </div>

            <div className="max-h-[480px] overflow-y-auto rounded-2xl border-2 border-[#171717] shadow-[5px_5px_0_#171717]">
              <MarkdownPreview markdown={showcaseMarkdown} theme={DEFAULT_THEME} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
