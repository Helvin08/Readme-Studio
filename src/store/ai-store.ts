"use client";

import { create } from "zustand";
import { AiConversation, AiMessage } from "@/types/ai";
import { ReadmeType } from "@/types/readme";
import { generateId } from "@/lib/utils";

const STORAGE_KEY_AI = "readme-studio-ai-conversations-v1";
const STORAGE_KEY_ONBOARDING = "readme-studio-ai-onboarding-v1";

export interface OnboardingProfile {
  githubUsername: string;
  avatarUrl?: string;
  fullName: string;
  professionalTitle: string;
  aboutMe: string;
  location?: string;
  skills: string[];
  projects: Array<{ name: string; description: string; url: string; tech: string }>;
  education?: string;
  socialLinks: Array<{ platform: string; url: string }>;
  readmeType: ReadmeType;
}

interface AiStoreState {
  conversations: AiConversation[];
  activeConversationId: string | null;
  onboardingProfile: OnboardingProfile | null;
  onboardingCompleted: boolean;
  hydrated: boolean;

  hydrate: () => void;
  setOnboardingProfile: (profile: OnboardingProfile, completed?: boolean) => void;
  resetOnboarding: () => void;
  createConversation: (projectId?: string, title?: string) => AiConversation;
  setActiveConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
  clearConversation: (id: string) => void;
  addMessage: (conversationId: string, message: AiMessage) => void;
  updateMessage: (
    conversationId: string,
    messageId: string,
    updater: (msg: AiMessage) => AiMessage
  ) => void;
  removeMessagesAfter: (conversationId: string, messageId: string) => void;
}

function persistConversations(conversations: AiConversation[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_AI, JSON.stringify(conversations));
    } catch {
      // ignore quota errors
    }
  }
}

function persistOnboarding(profile: OnboardingProfile | null, completed: boolean) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(
        STORAGE_KEY_ONBOARDING,
        JSON.stringify({ profile, completed })
      );
    } catch {
      // ignore
    }
  }
}

export const useAiStore = create<AiStoreState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  onboardingProfile: null,
  onboardingCompleted: false,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated || typeof window === "undefined") return;
    let loaded: AiConversation[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AI);
      if (raw) loaded = JSON.parse(raw);
    } catch {
      loaded = [];
    }

    let onboardingProfile: OnboardingProfile | null = null;
    let onboardingCompleted = false;
    try {
      const rawOb = localStorage.getItem(STORAGE_KEY_ONBOARDING);
      if (rawOb) {
        const parsed = JSON.parse(rawOb);
        onboardingProfile = parsed.profile || null;
        onboardingCompleted = Boolean(parsed.completed);
      }
    } catch {
      // ignore
    }

    if (loaded.length === 0) {
      const initial: AiConversation = {
        id: generateId("conv"),
        title: "New README Chat",
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      loaded = [initial];
      persistConversations(loaded);
    }

    set({
      conversations: loaded,
      activeConversationId: loaded[0]?.id ?? null,
      onboardingProfile,
      onboardingCompleted,
      hydrated: true,
    });
  },

  setOnboardingProfile: (profile, completed = true) => {
    persistOnboarding(profile, completed);
    set({ onboardingProfile: profile, onboardingCompleted: completed });
  },

  resetOnboarding: () => {
    persistOnboarding(get().onboardingProfile, false);
    set({ onboardingCompleted: false });
  },

  createConversation: (projectId, title = "New README Chat") => {
    const conv: AiConversation = {
      id: generateId("conv"),
      title,
      projectId,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const next = [conv, ...get().conversations];
    persistConversations(next);
    set({ conversations: next, activeConversationId: conv.id });
    return conv;
  },

  setActiveConversation: (id) => set({ activeConversationId: id }),

  renameConversation: (id, title) => {
    const clean = title.trim();
    if (!clean) return;
    const next = get().conversations.map((c) =>
      c.id === id ? { ...c, title: clean, updatedAt: new Date().toISOString() } : c
    );
    persistConversations(next);
    set({ conversations: next });
  },

  deleteConversation: (id) => {
    let next = get().conversations.filter((c) => c.id !== id);
    if (next.length === 0) {
      next = [
        {
          id: generateId("conv"),
          title: "New README Chat",
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    }
    persistConversations(next);
    set((state) => ({
      conversations: next,
      activeConversationId:
        state.activeConversationId === id ? next[0].id : state.activeConversationId,
    }));
  },

  clearConversation: (id) => {
    const next = get().conversations.map((c) =>
      c.id === id ? { ...c, messages: [], updatedAt: new Date().toISOString() } : c
    );
    persistConversations(next);
    set({ conversations: next });
  },

  addMessage: (conversationId, message) => {
    const next = get().conversations.map((c) => {
      if (c.id !== conversationId) return c;
      const isFirstUser = c.messages.length === 0 && message.role === "user";
      return {
        ...c,
        title: isFirstUser
          ? message.content.slice(0, 38) + (message.content.length > 38 ? "..." : "")
          : c.title,
        messages: [...c.messages, message],
        updatedAt: new Date().toISOString(),
      };
    });
    persistConversations(next);
    set({ conversations: next });
  },

  updateMessage: (conversationId, messageId, updater) => {
    const next = get().conversations.map((c) => {
      if (c.id !== conversationId) return c;
      return {
        ...c,
        messages: c.messages.map((m) => (m.id === messageId ? updater(m) : m)),
        updatedAt: new Date().toISOString(),
      };
    });
    persistConversations(next);
    set({ conversations: next });
  },

  removeMessagesAfter: (conversationId, messageId) => {
    const next = get().conversations.map((c) => {
      if (c.id !== conversationId) return c;
      const idx = c.messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return c;
      return {
        ...c,
        messages: c.messages.slice(0, idx + 1),
        updatedAt: new Date().toISOString(),
      };
    });
    persistConversations(next);
    set({ conversations: next });
  },
}));
