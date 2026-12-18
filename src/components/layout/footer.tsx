import React from "react";
import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t-2 border-[#171717] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <Logo />
            <p className="max-w-sm text-sm text-[var(--text-secondary)] leading-relaxed">
              The all-in-one GitHub README generator combining visual section building, Monaco
              Markdown editing, live GitHub preview, and one-click ZIP asset export.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-3">
              Product
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/templates" className="hover:text-[var(--text-primary)] transition-colors">
                  Template Marketplace
                </Link>
              </li>
              <li>
                <Link
                  href="/editor/starter-profile"
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  README Editor
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                  Project Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/preview/starter-profile"
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  Live Preview
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-3">
              README Types
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>GitHub Profile README</li>
              <li>Repository Documentation</li>
              <li>Open-Source Project</li>
              <li>Organization Overview</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-secondary)]">
          <p>© 2026 README Studio. Built for developers.</p>
          <p>Supports GitHub Flavored Markdown, Monaco Editor & SVG Asset Export.</p>
        </div>
      </div>
    </footer>
  );
}
