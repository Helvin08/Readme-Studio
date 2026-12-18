<div align="center">

<img src="public/brand/logo-icon.svg" alt="README Studio Logo" width="76" />

# README Studio

**Create. Customize. Showcase.**

An all-in-one GitHub README generator platform combining visual section building, a Monaco Markdown source editor, 32+ templates, 240+ developer icons, and Google Gemini AI.

[![Live Website](https://img.shields.io/badge/Live%20Website-readme--studio--psi.vercel.app-AA8AF5?style=for-the-badge)](https://readme-studio-psi.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-171717?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-5795F5?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini AI](https://img.shields.io/badge/Google%20Gemini-AI%20Powered-FF6FAE?style=for-the-badge)](https://aistudio.google.com/apikey)
[![License](https://img.shields.io/badge/License-MIT-7BD995?style=for-the-badge)](LICENSE)

[Live App](https://readme-studio-psi.vercel.app) · [Templates](https://readme-studio-psi.vercel.app/templates) · [Editor](https://readme-studio-psi.vercel.app/editor/starter-profile) · [README AI](https://readme-studio-psi.vercel.app/ai) · [Developer Icons](https://readme-studio-psi.vercel.app/icons) · [Dashboard](https://readme-studio-psi.vercel.app/dashboard)

</div>

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Complete Feature Documentation](#2-complete-feature-documentation)
- [3. How to Use README Studio](#3-how-to-use-readme-studio)
- [4. Installation Guide](#4-installation-guide)
- [5. Screenshots](#5-screenshots)
- [6. Technology Stack](#6-technology-stack)
- [7. Project Structure](#7-project-structure)
- [8. Additional Documentation](#8-additional-documentation)

---

## 1. Project Overview

**README Studio** is a full-stack web application designed to help developers, open-source maintainers, students, and engineering organizations craft polished GitHub READMEs without fighting raw Markdown formatting.

### Why README Studio Was Created

Writing a great GitHub README usually means switching back and forth between a text editor, shields.io badge generators, skill-icon URLs, and GitHub commits just to see how a table or alignment block renders. README Studio brings visual section editing, a real Monaco code editor, live GitHub-style Markdown rendering, and AI assistance together in one workspace.

### Who Can Use It

- **Individual Developers & Students** building standout GitHub Profile READMEs (`username/username`).
- **Open-Source Maintainers** documenting libraries, CLIs, SDKs, and frameworks.
- **Product Builders & Hackathon Teams** showcasing project roadmaps, demos, and tech stacks.
- **Engineering Organizations** creating `.github` organization overview pages.

### What Makes README Studio Different

- **Dual Visual + Code Workflow**: Edit structured section forms or write raw GitHub Flavored Markdown in Monaco Editor without losing custom edits.
- **Context-Aware Gemini AI**: Chat with **README AI**, upload UI reference screenshots, and review line-by-line before-and-after diffs before approving any edit.
- **Real Asset Export**: Download a single `README.md` or export a complete `.zip` bundle containing generated SVG logos, header banners, and theme configuration.

---

## 2. Complete Feature Documentation

### README AI (`/ai` and Editor Drawer)

- **Google Gemini Integration**: Powered by the official `@google/genai` SDK (`GEMINI_API_KEY` + `GEMINI_MODEL`, defaulting to `gemini-3.5-flash-lite`) via a secure server-side streaming endpoint (`/api/ai/chat`).
- **Guided 10-Step Onboarding**: On your first visit to `/ai`, README AI walks you through one question at a time (GitHub username, full name, professional title, About Me, location, skills, projects, education, social links, and desired README type) with Back and Skip controls.
- **Automatic GitHub Fetching**: Entering your GitHub username fetches your real public profile (`avatar_url`, `name`, `bio`, `location`, `blog`, `twitter_username`) and top public repositories via `/api/github` for confirmation before generating your README.
- **Content Generation & Markdown Fixing**: Generate full READMEs, improve existing sections, fix Markdown tables/links, or explain Markdown syntax.
- **Before-and-After Change Previews**: Every AI proposal renders an inline `+` / `-` diff preview with individual approval checkboxes (`Markdown / Section`, `Theme Styling`, `SVG Asset`) and full Undo/Redo support.
- **Screenshot Upload & Vision Analysis**: Attach up to 4 PNG, JPG, JPEG, or WebP screenshots (max 4 MB each) via click or drag-and-drop. Gemini analyzes layout, colors, typography, spacing, and borders to propose theme and layout updates while preserving your existing content.

### Visual README Builder (`/editor/[id]`)

- **Drag-and-Drop Section Builder**: Powered by `@dnd-kit/core` and `@dnd-kit/sortable` to add, delete, duplicate, show/hide, and reorder 14 section types:
  - `Header & Banner` (with custom **README Logo / Avatar URL**, size selector, quick presets, banner URL, animated typing SVG, and badges)
  - `About Me`
  - `Skills & Icons`
  - `Tech Stack Table`
  - `GitHub Statistics`
  - `Contribution Graph`
  - `Projects`
  - `Experience`
  - `Education`
  - `Certifications`
  - `Social Links`
  - `Custom HTML`
  - `Custom Markdown`
  - `Footer`
- **Developer Icon Library (`/icons`)**: Includes **402 local SVG files** (240 unique developer icons) from `tandpfun/skill-icons`, searchable and filterable by `Frontend`, `Backend`, `Database & Cloud`, and `Tools`. Copy individual Markdown snippets or add selected icons directly to your active README.

### Markdown Editor (`/editor/[id]`)

- **Monaco Editor**: Full `@monaco-editor/react` Markdown source editor with syntax highlighting, line numbers, word wrap, and tab formatting.
- **GitHub Flavored Markdown (GFM)**: Supports tables, task lists, fenced code blocks, links, images, shields.io badges, and GitHub-permitted HTML (`<div align="center">`, `<img />`).
- **Safe Mode Switching**: Custom edits made in Monaco are preserved (`isMarkdownDirty` flag) with an explicit **Sync from Visual** button so visual changes never silently overwrite manual Markdown.

### Template Marketplace (`/templates`)

- **32 Distinct Templates** across **13 Categories**:
  - `Minimal`, `Professional`, `Dark`, `Colorful`, `Rainbow Pastel`, `Creative`, `Neon`, `Animated`, `Terminal`, `Technical`, `Portfolio`, `Glassmorphism`, `Editorial`.
- **Included Templates**:
  - *Profile (12)*: Zen Minimalist, Zsh Terminal, Cyber Neon, Pastel Prism, Editorial Monograph, Glass Aurora, Dynamic Motion, Maker Portfolio, Obsidian Monolith, Executive Engineer, Creative Bento, Spectrum Pop.
  - *Repository (10)*: SDK Reference, Tiny Library, CLI Tool Docs, Next-Gen Framework, Enterprise Core, Dark Engine, Pastel Design Kit, Glass API Docs, Full-Stack Starter, Specification & RFC.
  - *Project (6)*: SaaS Product Launch, Motion Showcase, Hackathon Winner, AI / ML Research, Design Case Study, Security Audit Tool.
  - *Organization (4)*: Engineering Org Hub, Design Collective, Open Source Foundation, Developer Community.
- **Search, Filter, Favorite & Preview**: Filter by category or README type, sort by featured/name/category, heart favorite templates, preview rendered output in a modal, and click **Customize** to open in the editor.

### GitHub Integration (`/api/github`)

- Server-side Next.js Route Handler calling `https://api.github.com/users/{username}` and `/repos` safely without exposing tokens to the browser.
- Imports public avatar, display name, bio, website, X/Twitter handle, and top starred repositories into your README sections.

### Theme Customization

- Customize preview background color, text color, accent color (with presets + color picker), font family (`Inter`, `JetBrains Mono`, `Space Grotesk`, `Georgia`), font size (`sm`, `base`, `lg`), section spacing (`compact`, `normal`, `relaxed`), alignment (`left`, `center`, `right`), border style (`none`, `subtle`, `solid`, `dashed`, `accent`), and shields.io badge style (`for-the-badge`, `flat`, `flat-square`, `plastic`, `social`).

### Live Preview (`/editor/[id]` and `/preview/[id]`)

- Real-time Markdown rendering using `react-markdown`, `remark-gfm`, `rehype-raw`, and `rehype-sanitize`.
- Automatic luminance-based text contrast resolution so dark and light template previews remain readable.
- Desktop and Mobile preview width switcher inside the editor, plus a dedicated GitHub-style `/preview/[id]` page with line and character counts.

### Export System

- **Copy Markdown**: Copies the generated or edited `README.md` directly to your clipboard.
- **Download `README.md`**: Downloads the Markdown file directly to your computer.
- **Export ZIP Bundle**: Uses `jszip` to package `README.md`, `assets/readme-logo.svg`, `assets/header-banner.svg`, `assets/typing-banner.svg` (when enabled), and `assets/theme-config.json`.

### Dashboard (`/dashboard`)

- Create new README projects from scratch by choosing a title, description, and README type.
- Search, rename, duplicate, delete, edit, and preview saved projects.
- View favorited templates from the Template Marketplace.
- **Storage Behavior**: Works out of the box in **Local Mode** using browser `localStorage` (`readme-studio-projects-v1`, `readme-studio-favorite-templates-v1`, `readme-studio-ai-conversations-v1`). When Firebase environment variables are configured, users can sign in with Google to sync projects to Cloud Firestore.

---

## 3. How to Use README Studio

If you have never built a GitHub README before, follow these 16 steps from start to finish:

1. **Open README Studio**: Visit [https://readme-studio-psi.vercel.app](https://readme-studio-psi.vercel.app) (or `http://localhost:3000` locally).
2. **Create a New README**: Click **Create Your README** on the homepage or go to **Dashboard** (`/dashboard`) and click **Create New README**.
3. **Choose a README Type**: Select **GitHub Profile**, **Repository**, **Project**, or **Organization** depending on where you will publish the file.
4. **Select a Template (Optional)**: Visit **Templates** (`/templates`), browse the 32+ designs, click **Preview** to inspect one, and click **Customize** to load it into the editor.
5. **Use README AI (Optional)**: Click **README AI** (`/ai`) in the top navigation bar—or the floating **README AI** button inside the editor—to start the guided 10-step onboarding or chat directly.
6. **Enter Your GitHub Username**: During onboarding (or in the editor's **GitHub** left-panel tab), type your GitHub username (for example, `octocat`).
7. **Fetch GitHub Profile Information**: Click **Fetch Profile** to load your public avatar, bio, location, links, and top starred repositories.
8. **Review and Edit Personal Information**: Confirm the retrieved details in the confirmation card, then edit your name, title, About Me, skills, projects, education, or social links.
9. **Customize README Sections**: In the editor's left **Sections** panel, drag and drop sections using the grip handle to reorder them, click **Add** to insert new blocks, or use the eye, copy, and trash icons to hide, duplicate, or delete sections.
10. **Use the Visual Editor**: Click any section on the left and edit its fields (headings, logo URL, skills, project table rows, or stats toggles) in the center **Visual Editor** tab.
11. **Edit Markdown Using Monaco**: Switch the center panel to **Markdown Source** to edit raw GitHub Flavored Markdown with syntax highlighting and line numbers.
12. **Customize the Theme**: Open the left **Style** tab to change accent colors, preview background/text colors, font family, spacing, borders, and badge styles.
13. **View the Live Preview**: Inspect your README in real time on the right panel. Use the Desktop and Mobile icons at the top-right of the preview panel to check responsiveness, or click **Preview** in the top bar for the full `/preview/[id]` view.
14. **Export `README.md`**: Click **Copy** to copy the Markdown to your clipboard, or click **README.md** to download the file.
15. **Download the ZIP Bundle**: Click **Export ZIP** (in the editor) or **Export Assets (ZIP)** (on the preview page) to download `README.md` alongside generated SVG logos and banners.
16. **Use the Generated README in Your GitHub Repository**:
    - For a **GitHub Profile README**, create a public repository on GitHub whose name matches your exact GitHub username (e.g., `yourname/yourname`).
    - For a **Repository, Project, or Organization README**, open the target repository (or `.github` repository for an organization).
    - Upload your downloaded `README.md` (and `assets/` folder if using the SVG files) or paste the copied Markdown into `README.md` and commit to `main`.

---

## 4. Installation Guide

### Prerequisites

- **Node.js** 20+ (tested on Node `v22.14.0`)
- **npm** 10+

### 1. Clone the Repository

```bash
git clone https://github.com/Helvin08/Readme-Studio.git
cd Readme-Studio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root. All environment variables below are optional—the app works in local mode without them, and **README AI** activates once `GEMINI_API_KEY` is set:

```env
# Google Gemini API (Server-side only — required for /api/ai and /api/ai/chat)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite

# GitHub REST API (Optional server-side token for higher API rate limits)
GITHUB_TOKEN=

# Public Site URL (Optional — used by sitemap.ts, robots.ts, and metadataBase)
NEXT_PUBLIC_SITE_URL=https://readme-studio-psi.vercel.app

# Firebase (Optional — enables Google Sign-In and Firestore cloud project sync)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### 4. Obtain a Google Gemini API Key

1. Visit [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API key** and copy the generated key.
3. Paste it into `.env.local` as `GEMINI_API_KEY=your_key_here`.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for Production

```bash
npm run build
npm start
```

---

## 5. Screenshots

> Add real screenshots to `docs/screenshots/` using the filenames below. See [docs/screenshots/README.md](docs/screenshots/README.md) for details.

| View | Preview Placeholder |
| :--- | :--- |
| **Homepage (`/`)** | `docs/screenshots/homepage.png` |
| **Template Marketplace (`/templates`)** | `docs/screenshots/templates.png` |
| **README Editor (`/editor/[id]`)** | `docs/screenshots/editor.png` |
| **README AI & Onboarding (`/ai`)** | `docs/screenshots/readme-ai-onboarding.png` |
| **Dashboard (`/dashboard`)** | `docs/screenshots/dashboard.png` |
| **Live Preview (`/preview/[id]`)** | `docs/screenshots/live-preview.png` |
| **Theme Customization** | `docs/screenshots/theme-customization.png` |
| **Export Bundle** | `docs/screenshots/export.png` |

---

## 6. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Runtime** | Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `^5` |
| **Styling & Motion** | Tailwind CSS `4.3.3`, `clsx`, `tailwind-merge`, `class-variance-authority`, Framer Motion `^15.0.3`, Lucide React `^1.94.0` |
| **State Management** | Zustand `^5.1.0` (`editor-store.ts`, `ai-store.ts`) |
| **Code & Markdown Editor** | `@monaco-editor/react` `^4.7.0`, `react-markdown` `^10.1.0`, `remark-gfm` `^4.0.1`, `rehype-raw` `^7.0.0`, `rehype-sanitize` `^6.0.0` |
| **Drag & Drop** | `@dnd-kit/core` `^6.3.1`, `@dnd-kit/sortable` `^10.0.0`, `@dnd-kit/utilities` `^3.2.2` |
| **AI Integration** | Official Google Gen AI SDK (`@google/genai` `^3.11.1`) |
| **External APIs** | GitHub REST API (via `/api/github`) |
| **Export** | `jszip` `^3.10.2` + custom SVG asset generator |
| **Auth & Cloud Storage** | Firebase `^13.5.1` (optional Google Sign-In + Firestore) |

---

## 7. Project Structure

```text
README Studio/
├── docs/
│   └── screenshots/          # Screenshot placeholders & guide
├── public/
│   ├── brand/                # Vector logos, favicons, apple-touch-icon, og-image
│   ├── skill-icons/          # 402 local developer SVG icons
│   └── googleeadb183c2e50f238.html
├── src/
│   ├── app/
│   │   ├── ai/               # Dedicated README AI chat & onboarding page
│   │   ├── api/
│   │   │   ├── ai/           # Single-shot Gemini generation route
│   │   │   ├── ai/chat/      # Streaming Gemini chat + Vision route
│   │   │   └── github/       # Server-side GitHub REST API proxy
│   │   ├── dashboard/        # Project & favorite templates dashboard
│   │   ├── editor/[id]/      # Three-panel resizable README editor
│   │   ├── icons/            # Developer icons library page
│   │   ├── preview/[id]/     # GitHub-style full preview & export page
│   │   ├── templates/        # 32-template marketplace
│   │   ├── globals.css       # Neo-Brutalist theme & Markdown preview CSS
│   │   ├── layout.tsx        # Root layout, metadata, GTM script
│   │   ├── page.tsx          # Landing page
│   │   ├── robots.ts         # /robots.txt generator
│   │   └── sitemap.ts        # /sitemap.xml generator
│   ├── components/
│   │   ├── ai/               # ReadmeAiChat, OnboardingFlow
│   │   ├── editor/           # SectionSidebar, SectionVisualForm, Monaco, Theme, GitHub, IconPicker
│   │   ├── layout/           # Navbar, Logo, Footer
│   │   ├── preview/          # MarkdownPreview
│   │   ├── providers/        # ThemeProvider
│   │   ├── templates/        # TemplateThumbnail
│   │   └── ui/               # Button, Input, Textarea, Select, Badge, Dialog, Toast, Icons
│   ├── data/
│   │   └── skill-icons.json  # Manifest of 240 unique developer icons
│   ├── lib/
│   │   ├── ai/               # Gemini provider & structured proposal tools
│   │   ├── export.ts         # Clipboard, README.md, and ZIP export
│   │   ├── firebase.ts       # Optional Firebase Auth & Firestore sync
│   │   ├── github.ts         # Client helper for /api/github
│   │   ├── markdown.ts       # Section-to-Markdown engine & defaults
│   │   ├── svg-assets.ts     # SVG logo, header banner & typing SVG generators
│   │   ├── utils.ts          # cn, generateId, formatRelativeTime
│   │   └── validators.ts     # Username, title, URL & hex color validators
│   ├── store/
│   │   ├── ai-store.ts       # AI conversations & onboarding state
│   │   └── editor-store.ts   # Projects, sections, theme & undo/redo history
│   ├── templates/            # 32 curated templates & helpers
│   └── types/                # TypeScript interfaces (ai.ts, readme.ts)
├── package.json
└── tsconfig.json
```

---

## 8. Additional Documentation

### Supported README Types

1. **GitHub Profile README** (`profile`)
2. **Repository README** (`repository`)
3. **Project README** (`project`)
4. **Organization README** (`organization`)

### Security and API Key Protection

- `GEMINI_API_KEY` and `GITHUB_TOKEN` are read **only** in server-side Route Handlers (`/api/ai`, `/api/ai/chat`, `/api/github`) and are never exposed to client components.
- `/api/ai/chat` enforces input validation, a 40-message / 32,000-character limit, per-IP rate limiting (25 requests/minute), image MIME/size validation, and SVG script sanitization.
- Rendered Markdown in `MarkdownPreview` is sanitized via `rehype-sanitize` with a GitHub-safe attribute schema.

### GitHub API Usage & Privacy

- GitHub lookups fetch only **public** profile and repository data from `api.github.com`.
- In **Local Mode**, projects, favorite templates, and AI chat history are stored in your browser's `localStorage` and never leave your device unless you send a prompt to Gemini AI or sign in with Firebase.

### Troubleshooting

- **"AI Provider Not Configured" in README AI**: Ensure `.env.local` contains a valid `GEMINI_API_KEY` and restart the Next.js server (`npm run dev`).
- **404 Model Not Found from Gemini**: Set `GEMINI_MODEL=gemini-3.5-flash-lite` in `.env.local` and restart the server.
- **GitHub Rate Limit (429)**: Unauthenticated GitHub API requests are limited to 60/hour per IP. Add an optional `GITHUB_TOKEN` to `.env.local` for higher limits.

### Frequently Asked Questions

- **Do I need a Gemini API key or Firebase account to use README Studio?**
  No. The visual editor, Monaco Markdown editor, 32 templates, 240+ icons, GitHub import, and ZIP export all work without any API keys. `GEMINI_API_KEY` is only needed for README AI, and Firebase keys are only needed for cloud sync.
- **Will switching between Visual Editor and Markdown Source overwrite my edits?**
  No. Manual edits in Monaco set `isMarkdownDirty`, preserving your custom Markdown until you explicitly click **Sync from Visual**.

### Planned Roadmap

- [ ] Real-time collaborative editing
- [ ] Direct GitHub OAuth PR/commit publishing
- [ ] Custom user-submitted community templates

### Contributing

1. Fork the repository (`https://github.com/Helvin08/Readme-Studio`).
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Commit your changes and run `npm run build` to verify TypeScript and Next.js build checks.
4. Open a Pull Request.

### License

This project is licensed under the [MIT License](LICENSE).

### Links

- **Live Website**: [https://readme-studio-psi.vercel.app](https://readme-studio-psi.vercel.app)
- **GitHub Repository**: [https://github.com/Helvin08/Readme-Studio](https://github.com/Helvin08/Readme-Studio)
