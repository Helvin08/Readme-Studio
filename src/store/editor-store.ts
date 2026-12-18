"use client";

import { create } from "zustand";
import {
  ReadmeProject,
  ReadmeSection,
  ReadmeTemplate,
  ReadmeTheme,
  ReadmeType,
  SectionType,
} from "@/types/readme";
import {
  createDefaultSection,
  createDefaultSectionsForType,
  DEFAULT_THEME,
  generateMarkdownFromSections,
} from "@/lib/markdown";
import { generateId } from "@/lib/utils";
import { saveProjectToCloud, deleteProjectFromCloud } from "@/lib/firebase";

const STORAGE_KEY_PROJECTS = "readme-studio-projects-v1";
const STORAGE_KEY_FAVORITES = "readme-studio-favorite-templates-v1";

interface HistorySnapshot {
  sections: ReadmeSection[];
  markdownSource: string;
  isMarkdownDirty: boolean;
  theme: ReadmeTheme;
}

interface EditorState {
  projects: ReadmeProject[];
  favoriteTemplateIds: string[];
  activeProjectId: string | null;
  selectedSectionId: string | null;
  editorMode: "visual" | "markdown";
  previewDevice: "desktop" | "mobile";
  autosaveStatus: "saved" | "saving" | "local";
  userId: string | null;
  hydrated: boolean;
  past: HistorySnapshot[];
  future: HistorySnapshot[];

  hydrate: () => void;
  setUserId: (uid: string | null) => void;
  setProjectsFromCloud: (cloudProjects: ReadmeProject[]) => void;

  setActiveProject: (id: string) => void;
  setSelectedSectionId: (id: string | null) => void;
  setEditorMode: (mode: "visual" | "markdown") => void;
  setPreviewDevice: (device: "desktop" | "mobile") => void;

  createProject: (opts: { title: string; description?: string; type: ReadmeType }) => ReadmeProject;
  createProjectFromTemplate: (template: ReadmeTemplate, customTitle?: string) => ReadmeProject;
  renameProject: (id: string, title: string) => void;
  duplicateProject: (id: string) => ReadmeProject | null;
  deleteProject: (id: string) => void;

  addSection: (type: SectionType) => void;
  updateSection: (sectionId: string, updater: (sec: ReadmeSection) => ReadmeSection) => void;
  deleteSection: (sectionId: string) => void;
  duplicateSection: (sectionId: string) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  reorderSections: (activeId: string, overId: string) => void;

  updateTheme: (partial: Partial<ReadmeTheme>) => void;
  setMarkdownSource: (markdown: string) => void;
  syncMarkdownFromSections: () => void;
  updateProjectMeta: (partial: Partial<Pick<ReadmeProject, "title" | "description" | "githubUsername" | "type">>) => void;

  undo: () => void;
  redo: () => void;
  toggleFavoriteTemplate: (templateId: string) => void;
}

function persistProjects(projects: ReadmeProject[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
    } catch {
      // ignore storage quota errors
    }
  }
}

function persistFavorites(ids: string[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(ids));
    } catch {
      // ignore
    }
  }
}

function createStarterProject(): ReadmeProject {
  const sections = createDefaultSectionsForType("profile");
  const theme = { ...DEFAULT_THEME };
  return {
    id: "starter-profile",
    title: "Developer Profile README",
    description: "Clean modern GitHub profile with skills, featured projects & stats",
    type: "profile",
    sections,
    markdownSource: generateMarkdownFromSections(sections, theme),
    isMarkdownDirty: false,
    theme,
    githubUsername: "octocat",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const useEditorStore = create<EditorState>((set, get) => {
  const commitProjectChange = (
    mutator: (project: ReadmeProject) => ReadmeProject,
    recordHistory = true
  ) => {
    const state = get();
    const current = state.projects.find((p) => p.id === state.activeProjectId);
    if (!current) return;

    const snapshot: HistorySnapshot = {
      sections: JSON.parse(JSON.stringify(current.sections)),
      markdownSource: current.markdownSource,
      isMarkdownDirty: current.isMarkdownDirty,
      theme: { ...current.theme },
    };

    const updated = {
      ...mutator(current),
      updatedAt: new Date().toISOString(),
    };

    const nextProjects = state.projects.map((p) => (p.id === updated.id ? updated : p));
    persistProjects(nextProjects);

    set({
      projects: nextProjects,
      past: recordHistory ? [...state.past.slice(-40), snapshot] : state.past,
      future: recordHistory ? [] : state.future,
      autosaveStatus: state.userId ? "saving" : "local",
    });

    if (state.userId) {
      saveProjectToCloud(state.userId, updated)
        .then(() => set({ autosaveStatus: "saved" }))
        .catch(() => set({ autosaveStatus: "local" }));
    }
  };

  return {
    projects: [],
    favoriteTemplateIds: [],
    activeProjectId: null,
    selectedSectionId: null,
    editorMode: "visual",
    previewDevice: "desktop",
    autosaveStatus: "local",
    userId: null,
    hydrated: false,
    past: [],
    future: [],

    hydrate: () => {
      if (get().hydrated || typeof window === "undefined") return;
      let loadedProjects: ReadmeProject[] = [];
      let loadedFavs: string[] = [];

      try {
        const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
        if (raw) loadedProjects = JSON.parse(raw);
      } catch {
        loadedProjects = [];
      }

      try {
        const rawFav = localStorage.getItem(STORAGE_KEY_FAVORITES);
        if (rawFav) loadedFavs = JSON.parse(rawFav);
      } catch {
        loadedFavs = [];
      }

      if (loadedProjects.length === 0) {
        loadedProjects = [createStarterProject()];
        persistProjects(loadedProjects);
      }

      set({
        projects: loadedProjects,
        favoriteTemplateIds: loadedFavs,
        activeProjectId: loadedProjects[0]?.id ?? null,
        selectedSectionId: loadedProjects[0]?.sections[0]?.id ?? null,
        hydrated: true,
      });
    },

    setUserId: (uid) => set({ userId: uid, autosaveStatus: uid ? "saved" : "local" }),

    setProjectsFromCloud: (cloudProjects) => {
      if (cloudProjects.length === 0) return;
      const local = get().projects;
      const mergedMap = new Map<string, ReadmeProject>();
      local.forEach((p) => mergedMap.set(p.id, p));
      cloudProjects.forEach((p) => mergedMap.set(p.id, p));
      const merged = Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      persistProjects(merged);
      set({ projects: merged });
    },

    setActiveProject: (id) => {
      const proj = get().projects.find((p) => p.id === id);
      set({
        activeProjectId: id,
        selectedSectionId: proj?.sections[0]?.id ?? null,
        past: [],
        future: [],
      });
    },

    setSelectedSectionId: (id) => set({ selectedSectionId: id }),
    setEditorMode: (mode) => set({ editorMode: mode }),
    setPreviewDevice: (device) => set({ previewDevice: device }),

    createProject: ({ title, description, type }) => {
      const sections = createDefaultSectionsForType(type);
      const theme = { ...DEFAULT_THEME };
      const project: ReadmeProject = {
        id: generateId("readme"),
        title: title.trim() || "Untitled README",
        description: description?.trim() || `${type} README created with README Studio`,
        type,
        sections,
        markdownSource: generateMarkdownFromSections(sections, theme),
        isMarkdownDirty: false,
        theme,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const next = [project, ...get().projects];
      persistProjects(next);
      set({
        projects: next,
        activeProjectId: project.id,
        selectedSectionId: sections[0]?.id ?? null,
        past: [],
        future: [],
      });
      const uid = get().userId;
      if (uid) {
        saveProjectToCloud(uid, project).catch(() => {});
      }
      return project;
    },

    createProjectFromTemplate: (template, customTitle) => {
      const clonedSections: ReadmeSection[] = JSON.parse(JSON.stringify(template.sections)).map(
        (s: ReadmeSection) => ({
          ...s,
          id: generateId("sec"),
        })
      );
      const clonedTheme: ReadmeTheme = { ...template.theme };
      const project: ReadmeProject = {
        id: generateId("readme"),
        title: customTitle || template.name,
        description: template.description,
        type: template.readmeType,
        templateId: template.id,
        sections: clonedSections,
        markdownSource: generateMarkdownFromSections(clonedSections, clonedTheme),
        isMarkdownDirty: false,
        theme: clonedTheme,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const next = [project, ...get().projects];
      persistProjects(next);
      set({
        projects: next,
        activeProjectId: project.id,
        selectedSectionId: clonedSections[0]?.id ?? null,
        past: [],
        future: [],
      });
      const uid = get().userId;
      if (uid) {
        saveProjectToCloud(uid, project).catch(() => {});
      }
      return project;
    },

    renameProject: (id, title) => {
      const clean = title.trim();
      if (!clean) return;
      const next = get().projects.map((p) =>
        p.id === id ? { ...p, title: clean, updatedAt: new Date().toISOString() } : p
      );
      persistProjects(next);
      set({ projects: next });
      const updated = next.find((p) => p.id === id);
      const uid = get().userId;
      if (uid && updated) {
        saveProjectToCloud(uid, updated).catch(() => {});
      }
    },

    duplicateProject: (id) => {
      const source = get().projects.find((p) => p.id === id);
      if (!source) return null;
      const copy: ReadmeProject = {
        ...JSON.parse(JSON.stringify(source)),
        id: generateId("readme"),
        title: `${source.title} (Copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const next = [copy, ...get().projects];
      persistProjects(next);
      set({ projects: next });
      const uid = get().userId;
      if (uid) {
        saveProjectToCloud(uid, copy).catch(() => {});
      }
      return copy;
    },

    deleteProject: (id) => {
      const next = get().projects.filter((p) => p.id !== id);
      persistProjects(next);
      set((state) => ({
        projects: next,
        activeProjectId: state.activeProjectId === id ? next[0]?.id ?? null : state.activeProjectId,
      }));
      if (get().userId) {
        deleteProjectFromCloud(id).catch(() => {});
      }
    },

    addSection: (type) => {
      const newSec = createDefaultSection(type);
      commitProjectChange((p) => {
        const sections = [...p.sections, newSec];
        return {
          ...p,
          sections,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(sections, p.theme),
        };
      });
      set({ selectedSectionId: newSec.id });
    },

    updateSection: (sectionId, updater) => {
      commitProjectChange((p) => {
        const sections = p.sections.map((s) => (s.id === sectionId ? updater(s) : s));
        return {
          ...p,
          sections,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(sections, p.theme),
        };
      });
    },

    deleteSection: (sectionId) => {
      commitProjectChange((p) => {
        const sections = p.sections.filter((s) => s.id !== sectionId);
        return {
          ...p,
          sections,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(sections, p.theme),
        };
      });
      if (get().selectedSectionId === sectionId) {
        const current = get().projects.find((p) => p.id === get().activeProjectId);
        set({ selectedSectionId: current?.sections[0]?.id ?? null });
      }
    },

    duplicateSection: (sectionId) => {
      const newId = generateId("sec");
      commitProjectChange((p) => {
        const idx = p.sections.findIndex((s) => s.id === sectionId);
        if (idx === -1) return p;
        const cloned: ReadmeSection = {
          ...JSON.parse(JSON.stringify(p.sections[idx])),
          id: newId,
          title: `${p.sections[idx].title} (Copy)`,
        };
        const sections = [...p.sections];
        sections.splice(idx + 1, 0, cloned);
        return {
          ...p,
          sections,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(sections, p.theme),
        };
      });
      set({ selectedSectionId: newId });
    },

    toggleSectionVisibility: (sectionId) => {
      commitProjectChange((p) => {
        const sections = p.sections.map((s) =>
          s.id === sectionId ? { ...s, visible: !s.visible } : s
        );
        return {
          ...p,
          sections,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(sections, p.theme),
        };
      });
    },

    reorderSections: (activeId, overId) => {
      if (activeId === overId) return;
      commitProjectChange((p) => {
        const oldIdx = p.sections.findIndex((s) => s.id === activeId);
        const newIdx = p.sections.findIndex((s) => s.id === overId);
        if (oldIdx === -1 || newIdx === -1) return p;
        const sections = [...p.sections];
        const [moved] = sections.splice(oldIdx, 1);
        sections.splice(newIdx, 0, moved);
        return {
          ...p,
          sections,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(sections, p.theme),
        };
      });
    },

    updateTheme: (partial) => {
      commitProjectChange((p) => {
        const theme = { ...p.theme, ...partial };
        return {
          ...p,
          theme,
          markdownSource: p.isMarkdownDirty
            ? p.markdownSource
            : generateMarkdownFromSections(p.sections, theme),
        };
      });
    },

    setMarkdownSource: (markdown) => {
      commitProjectChange((p) => ({
        ...p,
        markdownSource: markdown,
        isMarkdownDirty: true,
      }));
    },

    syncMarkdownFromSections: () => {
      commitProjectChange((p) => ({
        ...p,
        markdownSource: generateMarkdownFromSections(p.sections, p.theme),
        isMarkdownDirty: false,
      }));
    },

    updateProjectMeta: (partial) => {
      commitProjectChange((p) => ({ ...p, ...partial }), false);
    },

    undo: () => {
      const state = get();
      if (state.past.length === 0) return;
      const current = state.projects.find((p) => p.id === state.activeProjectId);
      if (!current) return;

      const previous = state.past[state.past.length - 1];
      const currentSnap: HistorySnapshot = {
        sections: JSON.parse(JSON.stringify(current.sections)),
        markdownSource: current.markdownSource,
        isMarkdownDirty: current.isMarkdownDirty,
        theme: { ...current.theme },
      };

      const restored: ReadmeProject = {
        ...current,
        sections: previous.sections,
        markdownSource: previous.markdownSource,
        isMarkdownDirty: previous.isMarkdownDirty,
        theme: previous.theme,
        updatedAt: new Date().toISOString(),
      };

      const nextProjects = state.projects.map((p) => (p.id === restored.id ? restored : p));
      persistProjects(nextProjects);
      set({
        projects: nextProjects,
        past: state.past.slice(0, -1),
        future: [currentSnap, ...state.future],
      });
    },

    redo: () => {
      const state = get();
      if (state.future.length === 0) return;
      const current = state.projects.find((p) => p.id === state.activeProjectId);
      if (!current) return;

      const nextSnap = state.future[0];
      const currentSnap: HistorySnapshot = {
        sections: JSON.parse(JSON.stringify(current.sections)),
        markdownSource: current.markdownSource,
        isMarkdownDirty: current.isMarkdownDirty,
        theme: { ...current.theme },
      };

      const restored: ReadmeProject = {
        ...current,
        sections: nextSnap.sections,
        markdownSource: nextSnap.markdownSource,
        isMarkdownDirty: nextSnap.isMarkdownDirty,
        theme: nextSnap.theme,
        updatedAt: new Date().toISOString(),
      };

      const nextProjects = state.projects.map((p) => (p.id === restored.id ? restored : p));
      persistProjects(nextProjects);
      set({
        projects: nextProjects,
        past: [...state.past, currentSnap],
        future: state.future.slice(1),
      });
    },

    toggleFavoriteTemplate: (templateId) => {
      const favs = get().favoriteTemplateIds;
      const next = favs.includes(templateId)
        ? favs.filter((id) => id !== templateId)
        : [...favs, templateId];
      persistFavorites(next);
      set({ favoriteTemplateIds: next });
    },
  };
});
