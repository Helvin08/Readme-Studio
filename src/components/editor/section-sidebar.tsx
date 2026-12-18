"use client";

import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Plus,
} from "lucide-react";
import { ReadmeSection, SectionType } from "@/types/readme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const SECTION_CATALOG: Array<{ type: SectionType; label: string }> = [
  { type: "header", label: "Header & Banner" },
  { type: "about", label: "About Me" },
  { type: "skills", label: "Skills & Icons" },
  { type: "tech-stack", label: "Tech Stack Table" },
  { type: "github-stats", label: "GitHub Statistics" },
  { type: "contribution-graph", label: "Contribution Graph" },
  { type: "projects", label: "Projects" },
  { type: "experience", label: "Experience" },
  { type: "education", label: "Education" },
  { type: "certifications", label: "Certifications" },
  { type: "social-links", label: "Social Links" },
  { type: "custom-html", label: "Custom HTML" },
  { type: "custom-markdown", label: "Custom Markdown" },
  { type: "footer", label: "Footer" },
];

interface SortableItemProps {
  section: ReadmeSection;
  selected: boolean;
  onSelect: () => void;
  onToggleVisibility: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function SortableSectionItem({
  section,
  selected,
  onSelect,
  onToggleVisibility,
  onDuplicate,
  onDelete,
}: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "group flex items-center gap-2 rounded-xl border-2 border-[#171717] px-2.5 py-2 text-xs transition-all cursor-pointer",
        selected
          ? "bg-[#FFD66B] text-[#171717] shadow-[3px_3px_0_#171717]"
          : "bg-white text-[#4A4A4A] hover:text-[#171717] hover:bg-[#FFF9EB] shadow-[2px_2px_0_#171717]",
        !section.visible && "opacity-55",
        isDragging && "z-20 shadow-[4px_4px_0_#171717] opacity-90"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        className="cursor-grab active:cursor-grabbing text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        aria-label={`Drag to reorder ${section.title}`}
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <div className="flex-1 min-w-0">
        <p className="font-medium truncate text-[var(--text-primary)]">{section.title}</p>
        <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
          {section.type}
        </p>
      </div>

      <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisibility();
          }}
          className="p-1 rounded hover:bg-[var(--bg-secondary)]"
          title={section.visible ? "Hide section" : "Show section"}
          aria-label={section.visible ? "Hide section" : "Show section"}
        >
          {section.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="p-1 rounded hover:bg-[var(--bg-secondary)]"
          title="Duplicate section"
          aria-label="Duplicate section"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 rounded hover:bg-rose-500/15 hover:text-rose-400"
          title="Delete section"
          aria-label="Delete section"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

interface SectionSidebarProps {
  sections: ReadmeSection[];
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  onAddSection: (type: SectionType) => void;
  onToggleVisibility: (id: string) => void;
  onDuplicateSection: (id: string) => void;
  onDeleteSection: (id: string) => void;
  onReorderSections: (activeId: string, overId: string) => void;
}

export function SectionSidebar({
  sections,
  selectedSectionId,
  onSelectSection,
  onAddSection,
  onToggleVisibility,
  onDuplicateSection,
  onDeleteSection,
  onReorderSections,
}: SectionSidebarProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorderSections(String(active.id), String(over.id));
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Sections ({sections.length})
        </span>
        <Button
          size="sm"
          variant="secondary"
          className="h-7 px-2.5 text-xs"
          onClick={() => setShowAddMenu(!showAddMenu)}
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      {showAddMenu && (
        <div className="mb-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-2 grid grid-cols-1 gap-1 max-h-56 overflow-y-auto">
          {SECTION_CATALOG.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => {
                onAddSection(item.type);
                setShowAddMenu(false);
              }}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-left hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <span>{item.label}</span>
              <Plus className="h-3 w-3 opacity-60" />
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
        {sections.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-secondary)]">
            No sections yet. Click &ldquo;Add&rdquo; to insert your first block.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {sections.map((sec) => (
                <SortableSectionItem
                  key={sec.id}
                  section={sec}
                  selected={sec.id === selectedSectionId}
                  onSelect={() => onSelectSection(sec.id)}
                  onToggleVisibility={() => onToggleVisibility(sec.id)}
                  onDuplicate={() => onDuplicateSection(sec.id)}
                  onDelete={() => onDeleteSection(sec.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
