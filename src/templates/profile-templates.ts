import { buildTemplate } from "./template-helpers";
import { ReadmeTemplate } from "@/types/readme";

export const PROFILE_TEMPLATES: ReadmeTemplate[] = [
  buildTemplate({
    id: "prof-minimal-zen",
    name: "Zen Minimalist",
    category: "Minimal",
    readmeType: "profile",
    description: "Ultra-clean typography-first profile with subtle dividers and zero visual noise.",
    accentColor: "#8B7CFF",
    bgColor: "#111318",
    previewVariant: "minimal-clean",
    tags: ["clean", "typography", "lightweight"],
    themeOverrides: { alignment: "left", badgeStyle: "flat", borderStyle: "subtle" },
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "Elena Vance",
          subheading: "Staff Systems Engineer — Distributed Storage & Rust",
          showBadges: false,
          useTypingSvg: false,
        },
      },
      {
        type: "about",
        title: "About",
        data: {
          content:
            "I build low-latency storage engines and developer CLIs. Previously infrastructure at Stripe and Cloudflare.",
          highlights: [
            "Maintaining open-source Raft consensus crates",
            "Writing about systems architecture at elenavance.dev",
          ],
          quote: "",
        },
      },
      {
        type: "projects",
        title: "Selected Work",
      },
      {
        type: "social-links",
        alignment: "left",
      },
    ],
  }),

  buildTemplate({
    id: "prof-terminal-zsh",
    name: "Zsh Terminal",
    category: "Terminal",
    readmeType: "profile",
    description: "Command-line inspired profile with monospace aesthetics and ASCII-style blocks.",
    accentColor: "#22C55E",
    bgColor: "#0B0F14",
    previewVariant: "terminal-cli",
    tags: ["cli", "monospace", "linux"],
    themeOverrides: {
      fontFamily: "JetBrains Mono",
      badgeStyle: "flat-square",
      borderStyle: "solid",
    },
    sections: [
      {
        type: "custom-markdown",
        title: "Terminal Prompt",
        data: {
          rawMarkdown: `\`\`\`bash\n$ whoami\nmarcus-chen — Principal DevOps & Kubernetes Architect\n$ cat ./status.txt\nShipping resilient cloud infrastructure & Terraform modules.\n\`\`\``,
        },
      },
      {
        type: "tech-stack",
        title: "$ ls ./stack",
      },
      {
        type: "github-stats",
        title: "$ gh stats --summary",
        data: { statsTheme: "matrix", showStatsCard: true, showTopLangs: true },
      },
      {
        type: "social-links",
        title: "$ ping --contact",
        alignment: "left",
      },
    ],
  }),

  buildTemplate({
    id: "prof-neon-synth",
    name: "Cyber Neon",
    category: "Neon",
    readmeType: "profile",
    description: "High-contrast electric cyan and violet aesthetic with animated typing header.",
    accentColor: "#00F5D4",
    bgColor: "#0A0B14",
    previewVariant: "neon-cyber",
    tags: ["cyberpunk", "neon", "typing"],
    themeOverrides: { badgeStyle: "for-the-badge", borderStyle: "accent" },
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "KAI // ARCHITECT",
          subheading: "WebGPU · Shaders · Creative Engineering",
          useTypingSvg: true,
          typingLines: ["Crafting 60fps WebGL Worlds", "Building Next-Gen UI Engines"],
          showBadges: true,
          badges: [
            { label: "WebGPU", message: "Active", color: "00F5D4" },
            { label: "Three.js", message: "Maintainer", color: "8B7CFF" },
          ],
        },
      },
      {
        type: "skills",
        alignment: "center",
        data: {
          useSkillIcons: true,
          skills: ["ts", "threejs", "webgl", "rust", "wasm", "react", "vite"],
        },
      },
      {
        type: "github-stats",
        alignment: "center",
        data: { statsTheme: "synthwave", showStatsCard: true, showStreak: true },
      },
      {
        type: "footer",
        alignment: "center",
      },
    ],
  }),

  buildTemplate({
    id: "prof-rainbow-pastel",
    name: "Pastel Prism",
    category: "Rainbow Pastel",
    readmeType: "profile",
    description: "Soft lavender, mint, and peach accents for a warm, approachable developer profile.",
    accentColor: "#F472B6",
    bgColor: "#181822",
    previewVariant: "rainbow-pastel",
    tags: ["pastel", "friendly", "design"],
    themeOverrides: { badgeStyle: "for-the-badge", alignment: "center" },
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "Hi, I'm Maya Lin",
          subheading: "Design Engineer & Accessibility Advocate",
          showBadges: true,
          badges: [
            { label: "Design Systems", message: "Figma + React", color: "F472B6" },
            { label: "A11y", message: "WCAG AAA", color: "A7F3D0" },
            { label: "Open Source", message: "Contributor", color: "C4B5FD" },
          ],
        },
      },
      {
        type: "about",
        title: "A Little About Me",
      },
      {
        type: "skills",
        alignment: "center",
      },
      {
        type: "social-links",
        alignment: "center",
      },
    ],
  }),

  buildTemplate({
    id: "prof-editorial-serif",
    name: "Editorial Monograph",
    category: "Editorial",
    readmeType: "profile",
    description: "Magazine-inspired longform layout with Georgia serif typography and pull quotes.",
    accentColor: "#EAB308",
    bgColor: "#161513",
    previewVariant: "editorial-serif",
    tags: ["editorial", "writing", "serif"],
    themeOverrides: { fontFamily: "Georgia", fontSize: "lg", sectionSpacing: "relaxed" },
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "Julian Mercer",
          subheading: "Engineering Leader, Author & Conference Speaker",
          showBadges: false,
        },
      },
      {
        type: "about",
        title: "Essay & Philosophy",
        data: {
          content:
            "Software is a craft of clarity. Over the past decade I have led platform teams building resilient developer ecosystems.",
          quote: "Good architecture makes the right thing easy and the wrong thing obvious.",
        },
      },
      {
        type: "experience",
        title: "Career Timeline",
      },
      {
        type: "education",
        title: "Academic Background",
      },
    ],
  }),

  buildTemplate({
    id: "prof-glass-aurora",
    name: "Glass Aurora",
    category: "Glassmorphism",
    readmeType: "profile",
    description: "Translucent card-inspired structure with centered badges and clean visual rhythm.",
    accentColor: "#60A5FA",
    bgColor: "#121726",
    previewVariant: "glass-card",
    tags: ["glass", "modern", "centered"],
    themeOverrides: { alignment: "center", badgeStyle: "flat" },
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "Sora Takahashi",
          subheading: "Cloud Native Engineer · Go · Kubernetes",
        },
      },
      {
        type: "skills",
        alignment: "center",
      },
      {
        type: "contribution-graph",
        alignment: "center",
      },
      {
        type: "social-links",
        alignment: "center",
      },
    ],
  }),

  buildTemplate({
    id: "prof-animated-wave",
    name: "Dynamic Motion",
    category: "Animated",
    readmeType: "profile",
    description: "Features animated typing SVG banners, streak stats, and live activity graphs.",
    accentColor: "#8B7CFF",
    bgColor: "#111318",
    previewVariant: "animated-wave",
    tags: ["animated", "svg", "streak"],
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "Devon Brooks",
          subheading: "Full-Stack TypeScript & AI Tooling",
          useTypingSvg: true,
          typingLines: [
            "Building AI-Native Developer Workflows",
            "Next.js · Python · Vector Databases",
          ],
        },
      },
      {
        type: "github-stats",
        alignment: "center",
        data: { showStatsCard: true, showTopLangs: true, showStreak: true },
      },
      {
        type: "contribution-graph",
        alignment: "center",
      },
      {
        type: "footer",
        alignment: "center",
        data: { showVisitorBadge: true, showBackToTop: true },
      },
    ],
  }),

  buildTemplate({
    id: "prof-portfolio-showcase",
    name: "Maker Portfolio",
    category: "Portfolio",
    readmeType: "profile",
    description: "Highlights shipped products, case studies, and tech stack in structured tables.",
    accentColor: "#F97316",
    bgColor: "#141416",
    previewVariant: "portfolio-split",
    tags: ["portfolio", "indie", "products"],
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "Liam O'Connor — Indie Maker",
          subheading: "Shipping 12 developer micro-SaaS tools in public.",
        },
      },
      {
        type: "projects",
        title: "Shipped Products",
      },
      {
        type: "tech-stack",
        title: "Preferred Stack",
      },
      {
        type: "social-links",
        alignment: "left",
      },
    ],
  }),

  buildTemplate({
    id: "prof-dark-monolith",
    name: "Obsidian Monolith",
    category: "Dark",
    readmeType: "profile",
    description: "Deep charcoal surfaces with crisp white typography and structured career sections.",
    accentColor: "#A1A1AA",
    bgColor: "#090A0D",
    previewVariant: "dark-monolith",
    tags: ["dark", "sleek", "senior"],
    sections: [
      { type: "header", alignment: "left" },
      { type: "about" },
      { type: "experience" },
      { type: "certifications" },
      { type: "footer", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "prof-pro-executive",
    name: "Executive Engineer",
    category: "Professional",
    readmeType: "profile",
    description: "Polished, recruiter-ready profile with experience, education, and certifications.",
    accentColor: "#3B82F6",
    bgColor: "#131720",
    previewVariant: "corporate-pro",
    tags: ["career", "resume", "professional"],
    sections: [
      { type: "header", alignment: "left" },
      { type: "about" },
      { type: "experience" },
      { type: "education" },
      { type: "certifications" },
      { type: "social-links", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "prof-creative-bento",
    name: "Creative Bento",
    category: "Creative",
    readmeType: "profile",
    description: "Playful bento-inspired layout combining custom HTML badges and project highlights.",
    accentColor: "#EC4899",
    bgColor: "#17131E",
    previewVariant: "bento-grid",
    tags: ["creative", "bento", "html"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "custom-html", title: "Spotlight" },
      { type: "skills", alignment: "center" },
      { type: "projects" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "prof-colorful-spectrum",
    name: "Spectrum Pop",
    category: "Colorful",
    readmeType: "profile",
    description: "Vibrant multi-color badge palette designed to stand out in GitHub feeds.",
    accentColor: "#10B981",
    bgColor: "#13191D",
    previewVariant: "creative-studio",
    tags: ["colorful", "badges", "vibrant"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about" },
      { type: "skills", alignment: "center", data: { useSkillIcons: false } },
      { type: "social-links", alignment: "center" },
    ],
  }),
];
