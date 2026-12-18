"use client";

import React from "react";
import {
  AlignmentType,
  BadgeStyle,
  BorderStyleType,
  ReadmeTheme,
} from "@/types/readme";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const PRESET_ACCENTS = [
  "#8B7CFF",
  "#38BDF8",
  "#10B981",
  "#F472B6",
  "#F97316",
  "#EAB308",
  "#EF4444",
];

interface ThemeCustomizerProps {
  theme: ReadmeTheme;
  onChange: (partial: Partial<ReadmeTheme>) => void;
}

export function ThemeCustomizer({ theme, onChange }: ThemeCustomizerProps) {
  return (
    <div className="space-y-4 text-xs">
      {/* Accent Presets */}
      <div>
        <label className="block font-medium text-[var(--text-secondary)] mb-2">
          Accent Color
        </label>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {PRESET_ACCENTS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange({ accentColor: hex })}
              className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                theme.accentColor.toLowerCase() === hex.toLowerCase()
                  ? "scale-110 border-white"
                  : "border-transparent"
              }`}
              style={{ backgroundColor: hex }}
              aria-label={`Select accent color ${hex}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={theme.accentColor}
            onChange={(e) => onChange({ accentColor: e.target.value })}
            className="h-8 w-10 rounded cursor-pointer bg-transparent border-0"
          />
          <Input
            value={theme.accentColor}
            onChange={(e) => onChange({ accentColor: e.target.value })}
            className="h-8 font-mono text-xs"
          />
        </div>
      </div>

      {/* Background & Text */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Preview Background
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={theme.backgroundColor}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className="h-8 w-8 rounded cursor-pointer bg-transparent border-0"
            />
            <Input
              value={theme.backgroundColor}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className="h-8 font-mono text-[11px]"
            />
          </div>
        </div>
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Preview Text
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={theme.textColor}
              onChange={(e) => onChange({ textColor: e.target.value })}
              className="h-8 w-8 rounded cursor-pointer bg-transparent border-0"
            />
            <Input
              value={theme.textColor}
              onChange={(e) => onChange({ textColor: e.target.value })}
              className="h-8 font-mono text-[11px]"
            />
          </div>
        </div>
      </div>

      {/* Typography */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Font Family
          </label>
          <Select
            value={theme.fontFamily}
            onChange={(e) =>
              onChange({ fontFamily: e.target.value as ReadmeTheme["fontFamily"] })
            }
          >
            <option value="Inter">Inter (Sans)</option>
            <option value="JetBrains Mono">JetBrains Mono</option>
            <option value="Space Grotesk">Space Grotesk</option>
            <option value="Georgia">Georgia (Serif)</option>
          </Select>
        </div>
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Font Size
          </label>
          <Select
            value={theme.fontSize}
            onChange={(e) =>
              onChange({ fontSize: e.target.value as ReadmeTheme["fontSize"] })
            }
          >
            <option value="sm">Compact</option>
            <option value="base">Default</option>
            <option value="lg">Large</option>
          </Select>
        </div>
      </div>

      {/* Spacing & Alignment */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Section Spacing
          </label>
          <Select
            value={theme.sectionSpacing}
            onChange={(e) =>
              onChange({
                sectionSpacing: e.target.value as ReadmeTheme["sectionSpacing"],
              })
            }
          >
            <option value="compact">Compact</option>
            <option value="normal">Normal</option>
            <option value="relaxed">Relaxed</option>
          </Select>
        </div>
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Default Alignment
          </label>
          <Select
            value={theme.alignment}
            onChange={(e) =>
              onChange({ alignment: e.target.value as AlignmentType })
            }
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </Select>
        </div>
      </div>

      {/* Borders & Badges */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Border Style
          </label>
          <Select
            value={theme.borderStyle}
            onChange={(e) =>
              onChange({ borderStyle: e.target.value as BorderStyleType })
            }
          >
            <option value="subtle">Subtle</option>
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="accent">Accent</option>
            <option value="none">None</option>
          </Select>
        </div>
        <div>
          <label className="block font-medium text-[var(--text-secondary)] mb-1">
            Badge Style
          </label>
          <Select
            value={theme.badgeStyle}
            onChange={(e) =>
              onChange({ badgeStyle: e.target.value as BadgeStyle })
            }
          >
            <option value="for-the-badge">For The Badge</option>
            <option value="flat">Flat</option>
            <option value="flat-square">Flat Square</option>
            <option value="plastic">Plastic</option>
            <option value="social">Social</option>
          </Select>
        </div>
      </div>
    </div>
  );
}
