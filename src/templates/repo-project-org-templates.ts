import { buildTemplate } from "./template-helpers";
import { ReadmeTemplate } from "@/types/readme";

export const REPO_PROJECT_ORG_TEMPLATES: ReadmeTemplate[] = [
  // Repository Templates (10)
  buildTemplate({
    id: "repo-technical-sdk",
    name: "SDK Reference",
    category: "Technical",
    readmeType: "repository",
    description: "Structured API & SDK documentation with installation, quickstart, and TypeScript examples.",
    accentColor: "#38BDF8",
    bgColor: "#0F172A",
    previewVariant: "technical-docs",
    tags: ["sdk", "api", "docs"],
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "@acme/edge-sdk",
          subheading: "Type-safe Edge Runtime SDK with automatic retries and streaming.",
          badges: [
            { label: "npm", message: "v3.2.0", color: "38BDF8" },
            { label: "coverage", message: "99%", color: "10B981" },
            { label: "license", message: "MIT", color: "8B7CFF" },
          ],
        },
      },
      {
        type: "custom-markdown",
        title: "Installation & API",
        data: {
          rawMarkdown: `## Installation\n\n\`\`\`bash\nnpm install @acme/edge-sdk\n\`\`\`\n\n## Quickstart\n\n\`\`\`ts\nimport { EdgeClient } from "@acme/edge-sdk";\n\nconst client = new EdgeClient({ apiKey: process.env.ACME_KEY });\nconst res = await client.ping();\n\`\`\``,
        },
      },
      { type: "tech-stack", title: "Requirements & Compatibility" },
      { type: "footer", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "repo-minimal-lib",
    name: "Tiny Library",
    category: "Minimal",
    readmeType: "repository",
    description: "Concise README for focused utility packages and micro-libraries.",
    accentColor: "#A1A1AA",
    bgColor: "#111318",
    previewVariant: "minimal-clean",
    tags: ["npm", "utility", "tiny"],
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "nano-debounce",
          subheading: "Zero-dependency 320B debounce & throttle utility.",
          showBadges: true,
          badges: [{ label: "gzip", message: "320B", color: "10B981" }],
        },
      },
      {
        type: "custom-markdown",
        title: "Usage",
        data: {
          rawMarkdown: `\`\`\`ts\nimport { debounce } from "nano-debounce";\nconst save = debounce(() => sync(), 250);\n\`\`\``,
        },
      },
      { type: "footer", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "repo-terminal-cli",
    name: "CLI Tool Docs",
    category: "Terminal",
    readmeType: "repository",
    description: "Designed for command-line tools with flag tables, shell examples, and exit codes.",
    accentColor: "#22C55E",
    bgColor: "#0A0E12",
    previewVariant: "terminal-cli",
    tags: ["cli", "rust", "go"],
    themeOverrides: { fontFamily: "JetBrains Mono" },
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "forge-cli",
          subheading: "Blazing fast local scaffolding & task runner.",
        },
      },
      {
        type: "custom-markdown",
        title: "Commands & Flags",
        data: {
          rawMarkdown: `## Commands\n\n| Command | Flag | Description |\n| :--- | :--- | :--- |\n| \`forge init\` | \`--template\` | Scaffold a new workspace |\n| \`forge build\` | \`--watch\` | Incremental production build |\n| \`forge doctor\` | \`--fix\` | Verify environment health |`,
        },
      },
      { type: "footer", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "repo-neon-framework",
    name: "Next-Gen Framework",
    category: "Neon",
    readmeType: "repository",
    description: "Bold hero-first repository README for modern web frameworks and UI kits.",
    accentColor: "#C084FC",
    bgColor: "#0D0B16",
    previewVariant: "neon-cyber",
    tags: ["framework", "ui", "modern"],
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "Prism UI",
          subheading: "Accessible, unstyled primitives for React 19 & Tailwind v4.",
          useTypingSvg: true,
          typingLines: ["Zero-Runtime CSS", "Composable Primitives", "WCAG 2.2 AA Ready"],
        },
      },
      { type: "about", title: "Why Prism UI?" },
      { type: "tech-stack", title: "Architecture" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "repo-pro-enterprise",
    name: "Enterprise Core",
    category: "Professional",
    readmeType: "repository",
    description: "Compliance-ready repository template with security policy, SLAs, and contribution guide.",
    accentColor: "#2563EB",
    bgColor: "#12161F",
    previewVariant: "corporate-pro",
    tags: ["enterprise", "security", "governance"],
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "Core Platform Gateway",
          subheading: "High-availability API gateway for multi-tenant SaaS workloads.",
        },
      },
      { type: "about", title: "Architecture Overview" },
      { type: "tech-stack", title: "Dependencies" },
      {
        type: "custom-markdown",
        title: "Security & Support",
        data: {
          rawMarkdown: `## Security\n\nPlease report vulnerabilities privately to \`security@example.com\`.\n\n- [x] SOC2 Type II Aligned\n- [x] Automated Dependency Scanning`,
        },
      },
    ],
  }),

  buildTemplate({
    id: "repo-dark-engine",
    name: "Dark Engine",
    category: "Dark",
    readmeType: "repository",
    description: "Sleek dark-themed documentation for game engines, graphics libs, and compilers.",
    accentColor: "#F43F5E",
    bgColor: "#0B0B0F",
    previewVariant: "dark-monolith",
    tags: ["engine", "graphics", "cpp"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about", title: "Core Capabilities" },
      { type: "projects", title: "Benchmarks & Modules" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "repo-rainbow-kit",
    name: "Pastel Design Kit",
    category: "Rainbow Pastel",
    readmeType: "repository",
    description: "Delightful README for icon packs, themes, and creative component libraries.",
    accentColor: "#FB7185",
    bgColor: "#191824",
    previewVariant: "rainbow-pastel",
    tags: ["icons", "themes", "figma"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about", title: "What's Included" },
      { type: "skills", title: "Supported Platforms", alignment: "center" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "repo-glass-api",
    name: "Glass API Docs",
    category: "Glassmorphism",
    readmeType: "repository",
    description: "Clean centered API documentation with structured endpoint tables.",
    accentColor: "#60A5FA",
    bgColor: "#111827",
    previewVariant: "glass-card",
    tags: ["rest", "graphql", "api"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "tech-stack", title: "Endpoints & Schemas" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "repo-colorful-starter",
    name: "Full-Stack Starter",
    category: "Colorful",
    readmeType: "repository",
    description: "Energetic starter kit README with quick-deploy badges and feature checklist.",
    accentColor: "#10B981",
    bgColor: "#121A1B",
    previewVariant: "creative-studio",
    tags: ["boilerplate", "nextjs", "saas"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about", title: "Features" },
      { type: "tech-stack", title: "Included Stack" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "repo-editorial-rfc",
    name: "Specification & RFC",
    category: "Editorial",
    readmeType: "repository",
    description: "Long-form specification README for standards, protocols, and RFC repositories.",
    accentColor: "#F59E0B",
    bgColor: "#171512",
    previewVariant: "editorial-serif",
    tags: ["rfc", "spec", "protocol"],
    themeOverrides: { fontFamily: "Georgia" },
    sections: [
      { type: "header", alignment: "left" },
      { type: "about", title: "Abstract" },
      { type: "custom-markdown", title: "Specification" },
      { type: "footer", alignment: "left" },
    ],
  }),

  // Project Templates (6)
  buildTemplate({
    id: "proj-saas-launch",
    name: "SaaS Product Launch",
    category: "Portfolio",
    readmeType: "project",
    description: "Showcase your SaaS app with problem statement, live demo links, and roadmap.",
    accentColor: "#8B7CFF",
    bgColor: "#111318",
    previewVariant: "portfolio-split",
    tags: ["saas", "product", "launch"],
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "README Studio",
          subheading: "Create. Customize. Showcase. — Visual & Markdown GitHub README Builder",
        },
      },
      { type: "about", title: "Why We Built This" },
      { type: "tech-stack", title: "Tech Stack" },
      { type: "custom-markdown", title: "Product Roadmap" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "proj-animated-showcase",
    name: "Motion Showcase",
    category: "Animated",
    readmeType: "project",
    description: "Dynamic project README with animated typing banner and interactive demo highlights.",
    accentColor: "#38BDF8",
    bgColor: "#0F131D",
    previewVariant: "animated-wave",
    tags: ["animation", "demo", "interactive"],
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "MotionFlow",
          subheading: "Declarative spring physics for React interfaces.",
          useTypingSvg: true,
          typingLines: ["60fps Spring Physics", "Gesture-Driven UI", "Tiny 6KB Bundle"],
        },
      },
      { type: "about", title: "Highlights" },
      { type: "projects", title: "Live Examples" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "proj-creative-hackathon",
    name: "Hackathon Winner",
    category: "Creative",
    readmeType: "project",
    description: "Built for hackathons: inspiration, how we built it, challenges, and team credits.",
    accentColor: "#EC4899",
    bgColor: "#18121E",
    previewVariant: "bento-grid",
    tags: ["hackathon", "demo", "team"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about", title: "Inspiration & Impact" },
      { type: "tech-stack", title: "Built With" },
      { type: "social-links", title: "Team", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "proj-technical-ml",
    name: "AI / ML Research",
    category: "Technical",
    readmeType: "project",
    description: "Research project README with model benchmarks, dataset links, and citation block.",
    accentColor: "#14B8A6",
    bgColor: "#0E1618",
    previewVariant: "technical-docs",
    tags: ["ai", "ml", "research"],
    sections: [
      {
        type: "header",
        alignment: "left",
        data: {
          heading: "Vortex-7B",
          subheading: "Open-weights code reasoning model trained on permissive repositories.",
        },
      },
      { type: "about", title: "Model Summary" },
      {
        type: "custom-markdown",
        title: "Benchmarks & Citation",
        data: {
          rawMarkdown: `## Benchmarks\n\n| Benchmark | Score | Baseline |\n| :--- | :--- | :--- |\n| HumanEval | **78.4%** | 69.1% |\n| MBPP | **81.2%** | 72.5% |\n\n\`\`\`bibtex\n@article{vortex2026,\n  title={Vortex-7B: Open Code Reasoning},\n  year={2026}\n}\n\`\`\``,
        },
      },
    ],
  }),

  buildTemplate({
    id: "proj-minimal-case-study",
    name: "Design Case Study",
    category: "Minimal",
    readmeType: "project",
    description: "Clean narrative format for design engineering case studies and prototypes.",
    accentColor: "#A78BFA",
    bgColor: "#131316",
    previewVariant: "minimal-clean",
    tags: ["case-study", "ux", "prototype"],
    sections: [
      { type: "header", alignment: "left" },
      { type: "about", title: "Problem & Outcome" },
      { type: "custom-markdown", title: "Key Decisions" },
      { type: "footer", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "proj-dark-security",
    name: "Security Audit Tool",
    category: "Dark",
    readmeType: "project",
    description: "Focused dark README for security scanners, linters, and static analysis tools.",
    accentColor: "#EF4444",
    bgColor: "#0C0C10",
    previewVariant: "dark-monolith",
    tags: ["security", "audit", "scanner"],
    sections: [
      { type: "header", alignment: "left" },
      { type: "about", title: "Threat Coverage" },
      { type: "tech-stack", title: "Supported Ecosystems" },
      { type: "footer", alignment: "left" },
    ],
  }),

  // Organization Templates (4)
  buildTemplate({
    id: "org-pro-engineering",
    name: "Engineering Org Hub",
    category: "Professional",
    readmeType: "organization",
    description: "Official GitHub `.github` profile README for engineering organizations and labs.",
    accentColor: "#8B7CFF",
    bgColor: "#111318",
    previewVariant: "corporate-pro",
    tags: ["org", "company", "open-source"],
    sections: [
      {
        type: "header",
        alignment: "center",
        data: {
          heading: "Octyra Engineering",
          subheading: "Building open-source developer tools and cloud infrastructure.",
        },
      },
      { type: "about", title: "Who We Are" },
      { type: "projects", title: "Flagship Repositories" },
      { type: "social-links", title: "Community & Careers", alignment: "center" },
      { type: "footer", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "org-creative-collective",
    name: "Design Collective",
    category: "Creative",
    readmeType: "organization",
    description: "Expressive organization README for creative coding collectives and studios.",
    accentColor: "#F472B6",
    bgColor: "#171420",
    previewVariant: "creative-studio",
    tags: ["studio", "collective", "design"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about", title: "Manifesto" },
      { type: "projects", title: "Experiments" },
      { type: "social-links", alignment: "center" },
    ],
  }),

  buildTemplate({
    id: "org-technical-foundation",
    name: "Open Source Foundation",
    category: "Technical",
    readmeType: "organization",
    description: "Governance-first organization profile with project matrix and contributor links.",
    accentColor: "#0EA5E9",
    bgColor: "#0F1622",
    previewVariant: "technical-docs",
    tags: ["foundation", "governance", "oss"],
    sections: [
      { type: "header", alignment: "left" },
      { type: "about", title: "Mission & Charter" },
      { type: "projects", title: "Hosted Projects" },
      { type: "tech-stack", title: "Working Groups" },
      { type: "footer", alignment: "left" },
    ],
  }),

  buildTemplate({
    id: "org-glass-community",
    name: "Developer Community",
    category: "Glassmorphism",
    readmeType: "organization",
    description: "Welcoming community org README highlighting events, Discord, and good first issues.",
    accentColor: "#34D399",
    bgColor: "#111A1D",
    previewVariant: "glass-card",
    tags: ["community", "contributors", "events"],
    sections: [
      { type: "header", alignment: "center" },
      { type: "about", title: "Join the Community" },
      { type: "projects", title: "Start Contributing" },
      { type: "social-links", alignment: "center" },
    ],
  }),
];
