"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  ArrowUp,
  Check,
  Copy,
  Eye,
  ImagePlus,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Trash2,
  Edit3,
  Wand2,
  X,
  MessageSquare,
  Menu,
  UserCheck,
} from "lucide-react";
import { useAiStore } from "@/store/ai-store";
import { useEditorStore } from "@/store/editor-store";
import { AiImageAttachment, AiMessage, AiProjectContext, AiProposedChange } from "@/types/ai";
import { parseAndValidateProposal, computeSimpleLineDiff } from "@/lib/ai/tools";
import { copyMarkdownToClipboard } from "@/lib/export";
import { generateId } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Logo } from "@/components/layout/logo";
import { OnboardingFlow } from "./onboarding-flow";

const SUGGESTED_PROMPTS = [
  "Generate a clean GitHub Profile README for a full-stack TypeScript & Rust engineer",
  "Improve my current README's structure, headings, and badges",
  "Create a modern Installation & Quickstart section for my repository",
  "Suggest an accent color palette and typography for a minimal developer profile",
];

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const codeText = String(children || "").replace(/\n$/, "");
  const match = /language-(\w+)/.exec(className || "");
  const lang = match?.[1] || "code";

  if (!match && !codeText.includes("\n")) {
    return (
      <code className="rounded bg-[#AA8AF5]/15 px-1.5 py-0.5 font-mono text-[12px] text-[#171717]">
        {children}
      </code>
    );
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border-2 border-[#171717] bg-[#FFF4D9]">
      <div className="flex items-center justify-between border-b-2 border-[#171717] bg-[#FFD66B]/60 px-3.5 py-1.5 text-[11px] text-[#4A4A4A]">
        <span className="font-mono uppercase">{lang}</span>
        <button
          type="button"
          onClick={async () => {
            await copyMarkdownToClipboard(codeText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-[#FFD66B] hover:text-[#171717] transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[#171717]">
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

interface ReadmeAiChatProps {
  embedded?: boolean;
  onCloseDrawer?: () => void;
}

export function ReadmeAiChat({ embedded = false, onCloseDrawer }: ReadmeAiChatProps) {
  const { toast } = useToast();

  const hydrateAi = useAiStore((s) => s.hydrate);
  const conversations = useAiStore((s) => s.conversations);
  const activeConversationId = useAiStore((s) => s.activeConversationId);
  const onboardingProfile = useAiStore((s) => s.onboardingProfile);
  const onboardingCompleted = useAiStore((s) => s.onboardingCompleted);
  const setOnboardingProfile = useAiStore((s) => s.setOnboardingProfile);
  const createConversation = useAiStore((s) => s.createConversation);
  const setActiveConversation = useAiStore((s) => s.setActiveConversation);
  const renameConversation = useAiStore((s) => s.renameConversation);
  const deleteConversation = useAiStore((s) => s.deleteConversation);
  const clearConversation = useAiStore((s) => s.clearConversation);
  const addMessage = useAiStore((s) => s.addMessage);
  const updateMessage = useAiStore((s) => s.updateMessage);
  const removeMessagesAfter = useAiStore((s) => s.removeMessagesAfter);

  const hydrateEditor = useEditorStore((s) => s.hydrate);
  const projects = useEditorStore((s) => s.projects);
  const activeProjectId = useEditorStore((s) => s.activeProjectId);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const setMarkdownSource = useEditorStore((s) => s.setMarkdownSource);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const addSection = useEditorStore((s) => s.addSection);
  const updateSection = useEditorStore((s) => s.updateSection);
  const setEditorMode = useEditorStore((s) => s.setEditorMode);

  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(!embedded);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [previewProposalId, setPreviewProposalId] = useState<string | null>(null);
  const [dismissedProposals, setDismissedProposals] = useState<Set<string>>(new Set());
  const [approvedParts, setApprovedParts] = useState<
    Record<string, { markdown: boolean; theme: boolean; svg: boolean }>
  >({});
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [missingCredsBanner, setMissingCredsBanner] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [pendingImages, setPendingImages] = useState<AiImageAttachment[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    hydrateAi();
    hydrateEditor();
  }, [hydrateAi, hydrateEditor]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const isFirstVisitOnboarding =
    !embedded &&
    !onboardingCompleted &&
    (!activeConversation || activeConversation.messages.length === 0);

  const activeProject =
    projects.find((p) => p.id === (activeConversation?.projectId || activeProjectId)) ||
    projects[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, isStreaming]);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, search]);

  const buildContext = (): AiProjectContext | undefined => {
    if (!activeProject) return undefined;
    const sel = activeProject.sections.find((s) => s.id === selectedSectionId);
    return {
      projectId: activeProject.id,
      title: activeProject.title,
      readmeType: activeProject.type,
      templateId: activeProject.templateId,
      theme: activeProject.theme,
      selectedSectionId,
      selectedSectionTitle: sel?.title,
      sections: activeProject.sections.map((s) => ({
        id: s.id,
        type: s.type,
        title: s.title,
        visible: s.visible,
      })),
      markdownSource: activeProject.markdownSource,
    };
  };

  const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
  const MAX_FILE_BYTES = 4 * 1024 * 1024;
  const MAX_IMAGES = 4;

  const processImageFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (pendingImages.length + list.length > MAX_IMAGES) {
      toast({
        title: "Too many images",
        description: `You can attach up to ${MAX_IMAGES} images per message.`,
        type: "error",
      });
      return;
    }

    const nextImages: AiImageAttachment[] = [];
    for (const file of list) {
      if (!ALLOWED_TYPES.has(file.type)) {
        toast({
          title: "Unsupported format",
          description: `${file.name}: Only PNG, JPG, JPEG, and WebP images are supported.`,
          type: "error",
        });
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        toast({
          title: "File too large",
          description: `${file.name}: Maximum image size is 4 MB.`,
          type: "error",
        });
        continue;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      nextImages.push({
        id: generateId("img"),
        name: file.name,
        mimeType: file.type as AiImageAttachment["mimeType"],
        dataUrl,
      });
    }

    if (nextImages.length > 0) {
      setPendingImages((prev) => [...prev, ...nextImages]);
    }
  };

  const toApiHistory = (msgs: AiMessage[]) =>
    msgs
      .filter((m) => !m.error)
      .map((m) => ({
        role: m.role,
        content: m.content,
        images: m.images?.map((img) => ({
          mimeType: img.mimeType,
          data: img.dataUrl.split(",")[1] || "",
        })),
      }));

  const runChatCompletion = async (
    convId: string,
    historyForApi: Array<{
      role: "user" | "assistant";
      content: string;
      images?: Array<{ mimeType: string; data: string }>;
    }>
  ) => {
    setIsStreaming(true);
    setMissingCredsBanner(null);
    const controller = new AbortController();
    abortRef.current = controller;

    const assistantMsgId = generateId("msg");
    addMessage(convId, {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    });

    let accumulated = "";

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyForApi,
          context: buildContext(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (errData?.code === "MISSING_CREDENTIALS") {
          setMissingCredsBanner(
            errData.instructions ||
              "Configure OPENAI_API_KEY or GEMINI_API_KEY in .env.local to enable README AI."
          );
        }
        throw new Error(errData?.error || `Request failed (${res.status})`);
      }

      if (!res.body) {
        throw new Error("Streaming response body was empty.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        updateMessage(convId, assistantMsgId, (m) => ({
          ...m,
          content: accumulated,
        }));
      }

      const { cleanText, proposal } = parseAndValidateProposal(accumulated);
      updateMessage(convId, assistantMsgId, (m) => ({
        ...m,
        content: cleanText || accumulated,
        proposal,
      }));
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        updateMessage(convId, assistantMsgId, (m) => ({
          ...m,
          content: accumulated || "*Generation stopped.*",
        }));
      } else {
        const msgText =
          err instanceof Error ? err.message : "Failed to reach AI provider.";
        updateMessage(convId, assistantMsgId, (m) => ({
          ...m,
          content: msgText,
          error: true,
        }));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleSend = async (customPrompt?: string) => {
    const text = (customPrompt ?? input).trim();
    const imagesToSend = customPrompt ? [] : pendingImages;
    if ((!text && imagesToSend.length === 0) || isStreaming || !activeConversation) return;
    if (!customPrompt) {
      setInput("");
      setPendingImages([]);
    }

    const userMsg: AiMessage = {
      id: generateId("msg"),
      role: "user",
      content: text || "Analyze this UI reference image and suggest design improvements.",
      images: imagesToSend.length > 0 ? imagesToSend : undefined,
      createdAt: new Date().toISOString(),
    };
    addMessage(activeConversation.id, userMsg);

    const history = toApiHistory([...activeConversation.messages, userMsg]);
    await runChatCompletion(activeConversation.id, history);
  };

  const handleRegenerate = async (assistantMsgId: string) => {
    if (!activeConversation || isStreaming) return;
    const idx = activeConversation.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;
    const priorUser = activeConversation.messages[idx - 1];
    removeMessagesAfter(activeConversation.id, priorUser.id);

    const history = toApiHistory(activeConversation.messages.slice(0, idx));
    await runChatCompletion(activeConversation.id, history);
  };

  const handleApplyProposal = (msgId: string, proposal: AiProposedChange) => {
    if (!activeProject || !activeConversation) {
      toast({
        title: "No active project",
        description: "Open a README project in the editor first.",
        type: "info",
      });
      return;
    }

    const parts = approvedParts[proposal.id] || {
      markdown: true,
      theme: true,
      svg: true,
    };

    if (proposal.themePatch && parts.theme) {
      updateTheme(proposal.themePatch);
    }

    if (proposal.markdown && parts.markdown) {
      if (proposal.tool === "improve_section") {
        const targetId = proposal.sectionId || selectedSectionId;
        const targetSection = targetId
          ? activeProject.sections.find((s) => s.id === targetId)
          : proposal.sectionType
          ? activeProject.sections.find((s) => s.type === proposal.sectionType)
          : undefined;

        if (targetSection) {
          updateSection(targetSection.id, (s) => ({
            ...s,
            title: proposal.sectionTitle || s.title,
            data: {
              ...s.data,
              rawMarkdown: proposal.markdown,
              content: proposal.markdown,
            },
          }));
        } else {
          addSection(proposal.sectionType || "custom-markdown");
          const latest = useEditorStore
            .getState()
            .projects.find((p) => p.id === activeProject.id);
          const created = latest?.sections[latest.sections.length - 1];
          if (created) {
            updateSection(created.id, (s) => ({
              ...s,
              title: proposal.sectionTitle || s.title,
              data: {
                ...s.data,
                rawMarkdown: proposal.markdown,
                content: proposal.markdown,
              },
            }));
          }
        }
      } else {
        setMarkdownSource(proposal.markdown);
        setEditorMode("markdown");
      }
    }

    if (proposal.svgCode && parts.svg) {
      addSection("custom-html");
      const latest = useEditorStore
        .getState()
        .projects.find((p) => p.id === activeProject.id);
      const created = latest?.sections[latest.sections.length - 1];
      if (created) {
        updateSection(created.id, (s) => ({
          ...s,
          title: proposal.sectionTitle || "Gemini SVG Header",
          data: { ...s.data, rawHtml: proposal.svgCode },
        }));
      }
    }

    updateMessage(activeConversation.id, msgId, (m) => ({
      ...m,
      proposal: m.proposal ? { ...m.proposal, applied: true } : undefined,
    }));

    toast({
      title: "Approved changes applied",
      description: `${proposal.summary} (Undo available in editor)`,
      type: "success",
    });
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#FFF4D9] text-[#171717]">
      {/* Left History Sidebar */}
      {sidebarOpen && (
        <aside className="w-64 shrink-0 border-r-2 border-[#171717] bg-white flex flex-col">
          <div className="p-3 border-b-2 border-[#171717] flex items-center justify-between gap-2">
            {!embedded ? <Logo variant="primary" size="sm" showTagline={false} /> : <span className="text-xs font-semibold text-[#444444]">History</span>}
            <button
              type="button"
              onClick={() => createConversation(activeProject?.id)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#AA8AF5] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#9D90FF] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
          </div>

          <div className="p-2.5">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4A4A4A]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats..."
                className="w-full rounded-lg border-2 border-[#171717] bg-[#FFF4D9] pl-8 pr-2.5 py-1.5 text-xs text-[#171717] placeholder:text-[#4A4A4A] focus:outline-none focus:ring-1 focus:ring-[#8B7CFF]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
            {filteredConversations.map((conv) => {
              const active = conv.id === activeConversation?.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversation(conv.id)}
                  className={`group flex items-center justify-between gap-1.5 rounded-lg px-2.5 py-2 text-xs cursor-pointer transition-colors ${
                    active
                      ? "bg-[#AA8AF5]/20 text-white border border-[#8B7CFF]/40"
                      : "text-[#4A4A4A] hover:bg-[#FFF4D9] hover:text-[#171717]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#171717]" />
                    {renamingId === conv.id ? (
                      <input
                        autoFocus
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            renameConversation(conv.id, renameText);
                            setRenamingId(null);
                          } else if (e.key === "Escape") {
                            setRenamingId(null);
                          }
                        }}
                        onBlur={() => {
                          renameConversation(conv.id, renameText);
                          setRenamingId(null);
                        }}
                        className="w-full bg-[#FFF4D9] rounded px-1 py-0.5 text-xs text-[#171717] focus:outline-none"
                      />
                    ) : (
                      <span className="truncate">{conv.title}</span>
                    )}
                  </div>
                  <div className="hidden group-hover:flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenamingId(conv.id);
                        setRenameText(conv.title);
                      }}
                      className="p-1 rounded hover:bg-[#FFD66B]"
                      aria-label="Rename conversation"
                    >
                      <Edit3 className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(conv.id);
                      }}
                      className="p-1 rounded hover:bg-rose-500/20 hover:text-rose-400"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Top Header */}
        <div className="h-13 shrink-0 border-b-2 border-[#171717] bg-white px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-1.5 text-[#4A4A4A] hover:bg-[#FFD66B] hover:text-[#171717] cursor-pointer"
              aria-label="Toggle chat history"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 text-[#171717] shrink-0" />
              <span className="text-sm font-semibold truncate">README AI</span>
              {activeProject && (
                <span className="hidden sm:inline-flex items-center rounded-full bg-[#AA8AF5]/15 border border-[#8B7CFF]/30 px-2 py-0.5 text-[10px] font-medium text-[#171717] truncate max-w-[180px]">
                  Context: {activeProject.title}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowOnboarding(!showOnboarding)}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-[#171717] bg-[#FFF4D9] px-2.5 py-1 text-xs text-[#444444] hover:bg-[#FFD66B] hover:text-[#171717] transition-colors cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#171717]" />
              <span className="hidden sm:inline">
                {onboardingCompleted ? "Update Profile" : "Profile Setup"}
              </span>
            </button>
            {activeConversation && activeConversation.messages.length > 0 && (
              <button
                type="button"
                onClick={() => clearConversation(activeConversation.id)}
                className="rounded-lg px-2.5 py-1 text-xs text-[#4A4A4A] hover:bg-[#FFD66B] hover:text-[#171717] transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
            {onCloseDrawer && (
              <button
                type="button"
                onClick={onCloseDrawer}
                className="rounded-lg p-1.5 text-[#4A4A4A] hover:bg-[#FFD66B] hover:text-[#171717] cursor-pointer"
                aria-label="Close AI drawer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Missing Credentials Configuration Banner */}
        {missingCredsBanner && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-amber-800">AI Provider Not Configured</p>
              <p className="text-amber-700">{missingCredsBanner}</p>
            </div>
          </div>
        )}

        {/* Messages Feed or Onboarding */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
          {showOnboarding || isFirstVisitOnboarding ? (
            <OnboardingFlow
              initialProfile={onboardingProfile}
              onSkipOnboarding={() => {
                setShowOnboarding(false);
                if (!onboardingCompleted) {
                  setOnboardingProfile(
                    onboardingProfile || {
                      githubUsername: "",
                      fullName: "",
                      professionalTitle: "",
                      aboutMe: "",
                      skills: [],
                      projects: [],
                      socialLinks: [],
                      readmeType: "profile",
                    },
                    true
                  );
                }
              }}
            />
          ) : !activeConversation || activeConversation.messages.length === 0 ? (
            <div className="mx-auto max-w-2xl pt-8 text-center space-y-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#AA8AF5]/20 border border-[#8B7CFF]/40 text-[#171717]">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">How can README AI help?</h2>
                <p className="text-sm text-[#4A4A4A]">
                  Ask me to generate a README, polish your bio, fix Markdown tables, or propose
                  theme &amp; section updates directly for{" "}
                  <span className="text-[#171717] font-medium">
                    {activeProject?.title || "your project"}
                  </span>
                  .
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSend(p)}
                    className="rounded-xl border-2 border-[#171717] bg-white p-3.5 text-xs text-[#444444] hover:border-[#8B7CFF]/50 hover:text-[#171717] transition-all cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-5">
              {activeConversation.messages.map((msg) => {
                const isUser = msg.role === "user";
                const proposal = msg.proposal;
                const isDismissed = proposal && dismissedProposals.has(proposal.id);
                const isPreviewing = proposal && previewProposalId === proposal.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl border-2 border-[#171717] shadow-[3px_3px_0_#171717] px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? "bg-[#AA8AF5] text-[#171717] border-2 border-[#171717] shadow-[2px_2px_0_#171717]"
                          : msg.error
                          ? "bg-rose-50 border border-rose-200 text-rose-700"
                          : "bg-white border-2 border-[#171717] text-[#171717]"
                      }`}
                    >
                      {isUser ? (
                        <div className="space-y-2">
                          {msg.images && msg.images.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {msg.images.map((img) => (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  key={img.id}
                                  src={img.dataUrl}
                                  alt={img.name}
                                  className="h-24 w-24 rounded-lg border-2 border-[#171717] object-cover bg-white"
                                />
                              ))}
                            </div>
                          )}
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="prose  max-w-none text-sm">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                code: ({ className, children }) => (
                                  <CodeBlock className={className}>{children}</CodeBlock>
                                ),
                              }}
                            >
                              {msg.content || (isStreaming ? "Thinking..." : "")}
                            </ReactMarkdown>
                          </div>

                          {/* Proposed Editor Changes Card */}
                          {proposal && !isDismissed && (
                            <div className="rounded-xl border border-[#8B7CFF]/40 bg-[#FFF4D9] p-3.5 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Wand2 className="h-4 w-4 text-[#171717]" />
                                  <span className="text-xs font-semibold text-[#171717]">
                                    {proposal.summary}
                                  </span>
                                </div>
                                <span className="rounded bg-[#AA8AF5]/20 px-2 py-0.5 font-mono text-[10px] text-[#171717]">
                                  {proposal.tool}
                                </span>
                              </div>

                              {/* Individual Change Approval Toggles */}
                              {!proposal.applied && (
                                <div className="flex flex-wrap gap-2 text-[11px]">
                                  {proposal.markdown && (
                                    <label className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#171717] bg-[#FFF4D9] px-2 py-1 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={(approvedParts[proposal.id]?.markdown ?? true)}
                                        onChange={(e) =>
                                          setApprovedParts((prev) => ({
                                            ...prev,
                                            [proposal.id]: {
                                              markdown: e.target.checked,
                                              theme: prev[proposal.id]?.theme ?? true,
                                              svg: prev[proposal.id]?.svg ?? true,
                                            },
                                          }))
                                        }
                                        className="accent-[#8B7CFF]"
                                      />
                                      <span>Markdown / Section</span>
                                    </label>
                                  )}
                                  {proposal.themePatch && (
                                    <label className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#171717] bg-[#FFF4D9] px-2 py-1 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={(approvedParts[proposal.id]?.theme ?? true)}
                                        onChange={(e) =>
                                          setApprovedParts((prev) => ({
                                            ...prev,
                                            [proposal.id]: {
                                              markdown: prev[proposal.id]?.markdown ?? true,
                                              theme: e.target.checked,
                                              svg: prev[proposal.id]?.svg ?? true,
                                            },
                                          }))
                                        }
                                        className="accent-[#8B7CFF]"
                                      />
                                      <span>Theme Styling</span>
                                    </label>
                                  )}
                                  {proposal.svgCode && (
                                    <label className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#171717] bg-[#FFF4D9] px-2 py-1 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={(approvedParts[proposal.id]?.svg ?? true)}
                                        onChange={(e) =>
                                          setApprovedParts((prev) => ({
                                            ...prev,
                                            [proposal.id]: {
                                              markdown: prev[proposal.id]?.markdown ?? true,
                                              theme: prev[proposal.id]?.theme ?? true,
                                              svg: e.target.checked,
                                            },
                                          }))
                                        }
                                        className="accent-[#8B7CFF]"
                                      />
                                      <span>SVG Asset</span>
                                    </label>
                                  )}
                                </div>
                              )}

                              {/* Before & After Diff Preview */}
                              {isPreviewing && (
                                <div className="space-y-2 rounded-lg border-2 border-[#171717] bg-[#FFF4D9] p-3 max-h-56 overflow-y-auto font-mono text-[11px]">
                                  {proposal.markdown && (
                                    <div className="space-y-0.5">
                                      <div className="text-[10px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                                        Before &amp; After Diff
                                      </div>
                                      {computeSimpleLineDiff(
                                        activeProject?.markdownSource || "",
                                        proposal.markdown
                                      ).map((d, i) => (
                                        <div
                                          key={i}
                                          className={
                                            d.type === "added"
                                              ? "bg-emerald-500/15 text-emerald-700 px-1.5 rounded"
                                              : d.type === "removed"
                                              ? "bg-rose-50 text-rose-700 px-1.5 rounded"
                                              : "text-[#4A4A4A] px-1.5"
                                          }
                                        >
                                          {d.type === "added" ? "+ " : d.type === "removed" ? "- " : "  "}
                                          {d.text}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {proposal.themePatch && (
                                    <div className="pt-1 text-[#444444]">
                                      <div className="text-[10px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                                        Theme Changes
                                      </div>
                                      <pre className="text-emerald-700">
                                        {JSON.stringify(proposal.themePatch, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {proposal.svgCode && (
                                    <div className="pt-1 text-[#444444]">
                                      <div className="text-[10px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                                        Validated SVG Output
                                      </div>
                                      <pre className="text-sky-700 whitespace-pre-wrap">
                                        {proposal.svgCode}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-2">
                                {proposal.applied ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                    <Check className="h-3.5 w-3.5" />
                                    Applied to Editor
                                  </span>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleApplyProposal(msg.id, proposal)}
                                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#AA8AF5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#9D90FF] transition-colors cursor-pointer"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                      Apply Approved
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewProposalId(isPreviewing ? null : proposal.id)
                                      }
                                      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#171717] bg-[#FFF4D9] px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#FFD66B] transition-colors cursor-pointer"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      {isPreviewing ? "Hide Diff" : "Preview Before/After"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDismissedProposals((prev) => new Set(prev).add(proposal.id))
                                      }
                                      className="rounded-lg px-2.5 py-1.5 text-xs text-[#4A4A4A] hover:text-[#171717] cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Message Actions */}
                          {!isStreaming && msg.content && (
                            <div className="flex items-center gap-2 pt-1 text-[11px] text-[#4A4A4A]">
                              <button
                                type="button"
                                onClick={async () => {
                                  await copyMarkdownToClipboard(msg.content);
                                  setCopiedMsgId(msg.id);
                                  setTimeout(() => setCopiedMsgId(null), 1500);
                                }}
                                className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer"
                              >
                                {copiedMsgId === msg.id ? (
                                  <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                Copy
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRegenerate(msg.id)}
                                className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer"
                              >
                                <RefreshCw className="h-3 w-3" />
                                Regenerate
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Composer with Drag-and-Drop & Image Attachment */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingOver(true);
          }}
          onDragLeave={() => setIsDraggingOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingOver(false);
            if (e.dataTransfer.files?.length) {
              processImageFiles(e.dataTransfer.files);
            }
          }}
          className={`border-t-2 border-[#171717] bg-white p-3 sm:p-4 transition-colors ${
            isDraggingOver ? "bg-[#FFD66B]/40" : ""
          }`}
        >
          <div className="mx-auto max-w-2xl space-y-2.5">
            {pendingImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {pendingImages.map((img) => (
                  <div
                    key={img.id}
                    className="relative rounded-xl border-2 border-[#171717] bg-[#FFF4D9] p-1 shadow-[2px_2px_0_#171717]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPendingImages((prev) => prev.filter((p) => p.id !== img.id))
                      }
                      className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#171717] bg-[#FF6FAE] text-[#171717] cursor-pointer"
                      aria-label={`Remove ${img.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-2 rounded-2xl border-2 border-[#171717] bg-white p-2 shadow-[3px_3px_0_#171717] focus-within:ring-2 focus-within:ring-[#AA8AF5]"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    processImageFiles(e.target.files);
                    e.target.value = "";
                  }
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#171717] bg-[#FFD66B] text-[#171717] hover:-translate-y-0.5 transition-transform cursor-pointer"
                title="Attach PNG, JPG, or WebP screenshot"
                aria-label="Attach reference image"
              >
                <ImagePlus className="h-4 w-4" />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask README AI or drop a UI screenshot here..."
                rows={1}
                className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[#171717] placeholder:text-[#4A4A4A] focus:outline-none max-h-36"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white border-2 border-[#171717] hover:bg-rose-600 transition-colors cursor-pointer"
                  aria-label="Stop generation"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() && pendingImages.length === 0}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#AA8AF5] text-[#171717] border-2 border-[#171717] shadow-[2px_2px_0_#171717] disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Send message"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
