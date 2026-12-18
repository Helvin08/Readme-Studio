"use client";

import React from "react";
import { ReadmeTemplate } from "@/types/readme";

export function TemplateThumbnail({ template }: { template: ReadmeTemplate }) {
  const { accentColor, bgColor, previewVariant } = template;

  return (
    <div
      className="relative h-44 w-full overflow-hidden rounded-t-xl border-b border-[var(--border-subtle)] p-4 select-none"
      style={{ backgroundColor: bgColor }}
    >
      {/* Subtle layout-specific visual identity */}
      {previewVariant === "terminal-cli" && (
        <div className="h-full rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-[10px] text-emerald-400 flex flex-col justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500/80" />
            <span className="h-2 w-2 rounded-full bg-amber-400/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-white/40">zsh — README.md</span>
          </div>
          <div className="space-y-1.5">
            <div className="text-emerald-400">$ whoami</div>
            <div className="h-2 w-3/4 rounded bg-white/15" />
            <div className="text-emerald-400/80">$ ls ./stack</div>
            <div className="flex gap-1.5">
              <span className="h-3 w-10 rounded bg-emerald-500/20 border border-emerald-500/30" />
              <span className="h-3 w-12 rounded bg-emerald-500/20 border border-emerald-500/30" />
              <span className="h-3 w-9 rounded bg-emerald-500/20 border border-emerald-500/30" />
            </div>
          </div>
          <div className="h-1.5 w-1/3 rounded bg-emerald-500/40" />
        </div>
      )}

      {previewVariant === "neon-cyber" && (
        <div className="h-full flex flex-col items-center justify-center gap-2.5 text-center">
          <div
            className="px-3 py-1 rounded-full text-[9px] font-mono font-bold tracking-widest uppercase border"
            style={{
              color: accentColor,
              borderColor: `${accentColor}66`,
              backgroundColor: `${accentColor}15`,
            }}
          >
            {template.readmeType}
          </div>
          <div className="h-3.5 w-36 rounded bg-white/90" />
          <div className="h-2 w-24 rounded" style={{ backgroundColor: accentColor }} />
          <div className="grid grid-cols-2 gap-2 w-full max-w-[200px] mt-1">
            <div
              className="h-10 rounded-md border bg-white/5"
              style={{ borderColor: `${accentColor}40` }}
            />
            <div
              className="h-10 rounded-md border bg-white/5"
              style={{ borderColor: `${accentColor}40` }}
            />
          </div>
        </div>
      )}

      {previewVariant === "rainbow-pastel" && (
        <div className="h-full flex flex-col items-center justify-between py-1">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-10 rounded-full bg-pink-300/70" />
            <span className="h-2.5 w-10 rounded-full bg-violet-300/70" />
            <span className="h-2.5 w-10 rounded-full bg-emerald-200/70" />
          </div>
          <div className="text-center space-y-1.5 w-full flex flex-col items-center">
            <div className="h-3.5 w-32 rounded-full bg-white/85" />
            <div className="h-2 w-44 rounded-full bg-white/30" />
          </div>
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-6 w-6 rounded-lg bg-white/10 border border-white/15" />
            ))}
          </div>
        </div>
      )}

      {previewVariant === "editorial-serif" && (
        <div className="h-full flex flex-col justify-between px-2 py-1">
          <div className="space-y-1.5">
            <div className="text-[9px] uppercase tracking-[0.2em]" style={{ color: accentColor }}>
              Monograph
            </div>
            <div className="h-4 w-40 rounded-sm bg-white/90" />
            <div className="h-[1px] w-full bg-white/15 my-2" />
          </div>
          <div className="border-l-2 pl-2.5 space-y-1.5" style={{ borderColor: accentColor }}>
            <div className="h-2 w-4/5 rounded-sm bg-white/50" />
            <div className="h-2 w-3/5 rounded-sm bg-white/30" />
          </div>
          <div className="flex justify-between items-center pt-2">
            <div className="h-2 w-16 rounded-sm bg-white/25" />
            <div className="h-2 w-10 rounded-sm" style={{ backgroundColor: accentColor }} />
          </div>
        </div>
      )}

      {previewVariant === "glass-card" && (
        <div className="h-full flex items-center justify-center">
          <div className="w-full h-full rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-sm p-3 flex flex-col justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="h-7 w-7 rounded-full border border-white/20"
                style={{ backgroundColor: `${accentColor}40` }}
              />
              <div className="space-y-1">
                <div className="h-2.5 w-24 rounded bg-white/80" />
                <div className="h-1.5 w-16 rounded bg-white/35" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="h-8 rounded-lg bg-white/10" />
              <div className="h-8 rounded-lg bg-white/10" />
              <div className="h-8 rounded-lg bg-white/10" />
            </div>
            <div className="h-2 w-2/3 mx-auto rounded-full bg-white/20" />
          </div>
        </div>
      )}

      {previewVariant === "bento-grid" && (
        <div className="h-full grid grid-cols-3 grid-rows-3 gap-2">
          <div className="col-span-2 row-span-2 rounded-lg border border-white/10 bg-white/5 p-2.5 flex flex-col justify-between">
            <div className="h-2.5 w-20 rounded" style={{ backgroundColor: accentColor }} />
            <div className="space-y-1">
              <div className="h-2 w-full rounded bg-white/60" />
              <div className="h-2 w-2/3 rounded bg-white/30" />
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5" />
          <div className="rounded-lg border border-white/10 bg-white/5" />
          <div className="col-span-3 rounded-lg border border-white/10 bg-white/5 flex items-center px-2.5 gap-2">
            <span className="h-2 w-8 rounded-full" style={{ backgroundColor: accentColor }} />
            <span className="h-2 w-12 rounded-full bg-white/25" />
            <span className="h-2 w-10 rounded-full bg-white/25" />
          </div>
        </div>
      )}

      {previewVariant === "technical-docs" && (
        <div className="h-full flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="h-3 w-28 rounded bg-white/85" />
            <div className="flex gap-1">
              <span className="h-3 w-8 rounded" style={{ backgroundColor: `${accentColor}55` }} />
              <span className="h-3 w-8 rounded bg-emerald-500/35" />
            </div>
          </div>
          <div className="rounded-md border border-white/10 bg-black/40 p-2 font-mono text-[9px] text-white/60 space-y-1">
            <div>npm install @acme/sdk</div>
            <div style={{ color: accentColor }}>const client = new Client()</div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="h-4 rounded bg-white/10" />
            <div className="h-4 rounded bg-white/10" />
          </div>
        </div>
      )}

      {previewVariant === "animated-wave" && (
        <div className="h-full flex flex-col items-center justify-between py-1">
          <div
            className="w-full rounded-lg border px-3 py-2 text-center"
            style={{ borderColor: `${accentColor}50`, backgroundColor: `${accentColor}12` }}
          >
            <div className="h-2 w-32 mx-auto rounded" style={{ backgroundColor: accentColor }} />
          </div>
          <div className="grid grid-cols-2 gap-2 w-full">
            <div className="h-14 rounded-lg border border-white/10 bg-white/5 p-2 flex flex-col justify-between">
              <div className="h-1.5 w-10 rounded bg-white/40" />
              <div className="h-4 w-14 rounded" style={{ backgroundColor: `${accentColor}60` }} />
            </div>
            <div className="h-14 rounded-lg border border-white/10 bg-white/5 p-2 flex flex-col justify-between">
              <div className="h-1.5 w-10 rounded bg-white/40" />
              <div className="flex gap-1 items-end h-5">
                <div className="w-2 h-2 rounded-sm bg-white/30" />
                <div className="w-2 h-4 rounded-sm" style={{ backgroundColor: accentColor }} />
                <div className="w-2 h-3 rounded-sm bg-white/30" />
                <div className="w-2 h-5 rounded-sm" style={{ backgroundColor: accentColor }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {(previewVariant === "minimal-clean" ||
        previewVariant === "corporate-pro" ||
        previewVariant === "creative-studio" ||
        previewVariant === "portfolio-split" ||
        previewVariant === "dark-monolith") && (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
              <div className="h-3 w-32 rounded bg-white/85" />
            </div>
            <div className="h-2 w-48 rounded bg-white/30" />
          </div>
          <div className="space-y-1.5 border-t border-white/10 pt-2.5">
            <div className="h-2 w-full rounded bg-white/20" />
            <div className="h-2 w-5/6 rounded bg-white/15" />
            <div className="h-2 w-2/3 rounded bg-white/15" />
          </div>
          <div className="flex gap-1.5">
            <span
              className="h-4 w-12 rounded-md"
              style={{ backgroundColor: `${accentColor}40` }}
            />
            <span className="h-4 w-12 rounded-md bg-white/10" />
            <span className="h-4 w-12 rounded-md bg-white/10" />
          </div>
        </div>
      )}
    </div>
  );
}
