<div align="center">

<img src="public/brand/logo-icon.svg" alt="README Studio Logo" width="72" />

# README Studio

**Create. Customize. Showcase.**

An all-in-one GitHub README generator platform combining visual section building, a Monaco Markdown source editor, 32+ templates, 240+ developer icons, and Google Gemini AI.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-readme--studio--psi.vercel.app-AA8AF5?style=for-the-badge)](https://readme-studio-psi.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-171717?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-5795F5?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-7BD995?style=for-the-badge)](LICENSE)

[Live Website](https://readme-studio-psi.vercel.app) · [Templates](https://readme-studio-psi.vercel.app/templates) · [Editor](https://readme-studio-psi.vercel.app/editor/starter-profile) · [README AI](https://readme-studio-psi.vercel.app/ai) · [Developer Icons](https://readme-studio-psi.vercel.app/icons)

</div>

---

## How It Works

1. **Pick a Template or Start with README AI**
   Choose from 32+ curated templates across **Profile**, **Repository**, **Project**, and **Organization** READMEs—or launch **README AI** (`/ai`) for a guided 10-step onboarding that fetches your real GitHub profile and repositories.
2. **Customize Visually or in Markdown**
   Use the three-panel editor (`/editor/[id]`) to drag-and-drop 14 section types, customize colors, typography, borders, and badges, browse 240+ local developer icons (`/icons`), or edit raw GitHub Flavored Markdown in Monaco Editor.
3. **Preview & Export**
   Inspect desktop and mobile GitHub rendering in real time, then copy Markdown, download `README.md`, or export a complete `.zip` bundle with generated SVG banners and theme configuration.

---

## Features

- **Three-Panel Resizable Editor**: Left section builder (`@dnd-kit`), center Visual Form / Monaco Markdown Source editor, and right live GitHub preview.
- **32+ Distinct Templates**: Across 13 categories (`Minimal`, `Professional`, `Dark`, `Colorful`, `Rainbow Pastel`, `Creative`, `Neon`, `Animated`, `Terminal`, `Technical`, `Portfolio`, `Glassmorphism`, `Editorial`).
- **README AI (Google Gemini)**: Streaming ChatGPT-style assistant with 10-step onboarding, image/screenshot UI reference analysis (PNG/JPG/WebP), before-and-after diff previews, and individual change approval with Undo/Redo.
- **GitHub REST API Integration**: Safely import public profile details, avatar, bio, social links, and top starred repositories.
- **Developer Icons Library**: 402 local SVG assets from `tandpfun/skill-icons` searchable by category (`Frontend`, `Backend`, `Database & Cloud`, `Tools`).
- **Export System**: Copy to clipboard, download `README.md`, or export a ZIP bundle (`README.md`, `assets/readme-logo.svg`, `assets/header-banner.svg`, `assets/theme-config.json`).
- **Dashboard & Cloud Sync**: Project management with local storage fallback and optional Firebase Authentication + Firestore sync.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 (Neo-Brutalist + Paper UI)
- **State Management**: Zustand
- **Editor & Preview**: `@monaco-editor/react`, `react-markdown`, `remark-gfm`, `rehype-raw`, `rehype-sanitize`
- **Drag & Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`
- **AI**: Google Gen AI SDK (`@google/genai`)
- **Export**: `jszip`
- **Auth & Storage (Optional)**: Firebase

---

## Local Development

```bash
git clone https://github.com/Helvin08/Readme-Studio.git
cd Readme-Studio
npm install
```

Copy `.env.example` to `.env.local` and configure any optional keys:

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
GITHUB_TOKEN=
NEXT_PUBLIC_SITE_URL=https://readme-studio-psi.vercel.app
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
