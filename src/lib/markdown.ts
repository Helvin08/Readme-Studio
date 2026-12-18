import {
  BadgeStyle,
  ReadmeSection,
  ReadmeTheme,
  ReadmeType,
  SectionType,
} from "@/types/readme";
import { generateId } from "./utils";

function encodeShieldsText(val: string): string {
  return encodeURIComponent(val.replace(/-/g, "--").replace(/_/g, "__"));
}

function buildBadgeUrl(
  label: string,
  message: string,
  color: string,
  style: BadgeStyle
): string {
  const cleanColor = color.replace("#", "");
  if (message) {
    return `https://img.shields.io/badge/${encodeShieldsText(label)}-${encodeShieldsText(
      message
    )}-${cleanColor}?style=${style}`;
  }
  return `https://img.shields.io/badge/${encodeShieldsText(label)}-${cleanColor}?style=${style}`;
}

function wrapAlignment(content: string, align?: "left" | "center" | "right"): string {
  if (!align || align === "left") return content;
  return `<div align="${align}">\n\n${content}\n\n</div>`;
}

export function sectionToMarkdown(section: ReadmeSection, theme: ReadmeTheme): string {
  if (!section.visible) return "";
  const align = section.alignment ?? theme.alignment ?? "left";
  const d = section.data;

  switch (section.type) {
    case "header": {
      const lines: string[] = [];
      if (d.bannerUrl) {
        lines.push(`![Banner](${d.bannerUrl})`);
        lines.push("");
      }
      if (d.logoUrl) {
        const size = d.logoSize || 80;
        const alt = d.logoAlt || d.heading || "Logo";
        lines.push(`<img src="${d.logoUrl}" alt="${alt}" width="${size}" />`);
        lines.push("");
      }
      if (d.heading) {
        lines.push(`# ${d.heading}`);
      }
      if (d.subheading) {
        lines.push(`**${d.subheading}**`);
      }
      if (d.useTypingSvg && d.typingLines && d.typingLines.length > 0) {
        const joined = d.typingLines.map((l) => encodeURIComponent(l)).join(";");
        const accentHex = theme.accentColor.replace("#", "");
        lines.push("");
        lines.push(
          `[![Typing SVG](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&pause=1000&color=${accentHex}&center=${
            align === "center" ? "true" : "false"
          }&vCenter=true&width=560&lines=${joined})](https://git.io/typing-svg)`
        );
      }
      if (d.showBadges && d.badges && d.badges.length > 0) {
        lines.push("");
        const badgeImgs = d.badges
          .map(
            (b) =>
              `![${b.label}](${buildBadgeUrl(b.label, b.message, b.color || theme.accentColor, theme.badgeStyle)})`
          )
          .join(" ");
        lines.push(badgeImgs);
      }
      return wrapAlignment(lines.join("\n"), align);
    }

    case "about": {
      const lines: string[] = [`## ${section.title}`];
      if (d.content) {
        lines.push("");
        lines.push(d.content);
      }
      if (d.highlights && d.highlights.length > 0) {
        lines.push("");
        d.highlights.forEach((h) => {
          if (h.trim()) lines.push(`- ${h}`);
        });
      }
      if (d.quote) {
        lines.push("");
        lines.push(`> ${d.quote}`);
      }
      return lines.join("\n");
    }

    case "skills": {
      const lines: string[] = [`## ${section.title}`];
      if (d.useSkillIcons && d.skills && d.skills.length > 0) {
        const iconList = d.skills
          .map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ""))
          .filter(Boolean)
          .join(",");
        if (iconList) {
          lines.push("");
          lines.push(`[![Skills](https://skillicons.dev/icons?i=${iconList})](https://skillicons.dev)`);
        }
      } else if (d.skills && d.skills.length > 0) {
        lines.push("");
        const badges = d.skills
          .map(
            (skill) =>
              `![${skill}](${buildBadgeUrl(skill, "", theme.accentColor, theme.badgeStyle)})`
          )
          .join(" ");
        lines.push(badges);
      }
      return wrapAlignment(lines.join("\n"), align === "center" ? "center" : "left");
    }

    case "tech-stack": {
      const lines: string[] = [`## ${section.title}`];
      if (d.skillCategories && d.skillCategories.length > 0) {
        lines.push("");
        lines.push("| Category | Technologies |");
        lines.push("| :--- | :--- |");
        d.skillCategories.forEach((cat) => {
          const items = cat.items.map((i) => `\`${i}\``).join(" · ");
          lines.push(`| **${cat.category}** | ${items} |`);
        });
      } else if (d.skills && d.skills.length > 0) {
        lines.push("");
        lines.push(d.skills.map((s) => `- \`${s}\``).join("\n"));
      }
      return lines.join("\n");
    }

    case "github-stats": {
      const username = d.githubUsername?.trim() || "octocat";
      const statsTheme = d.statsTheme || "tokyonight";
      const lines: string[] = [`## ${section.title}`, ""];
      if (d.showStatsCard !== false) {
        lines.push(
          `![${username}'s GitHub stats](https://github-readme-stats.vercel.app/api?username=${encodeURIComponent(
            username
          )}&show_icons=true&theme=${statsTheme}&hide_border=true)`
        );
      }
      if (d.showTopLangs) {
        lines.push(
          `![Top Langs](https://github-readme-stats.vercel.app/api/top-langs/?username=${encodeURIComponent(
            username
          )}&layout=compact&theme=${statsTheme}&hide_border=true)`
        );
      }
      if (d.showStreak) {
        lines.push(
          `[![GitHub Streak](https://streak-stats.demolab.com?user=${encodeURIComponent(
            username
          )}&theme=${statsTheme}&hide_border=true)](https://git.io/streak-stats)`
        );
      }
      return wrapAlignment(lines.join("\n"), align === "center" ? "center" : "left");
    }

    case "contribution-graph": {
      const username = d.githubUsername?.trim() || "octocat";
      const statsTheme = d.statsTheme || "tokyo-night";
      const lines: string[] = [
        `## ${section.title}`,
        "",
        `[![GitHub Activity Graph](https://github-readme-activity-graph.vercel.app/graph?username=${encodeURIComponent(
          username
        )}&theme=${statsTheme}&hide_border=true)](https://github.com/${encodeURIComponent(username)})`,
      ];
      return wrapAlignment(lines.join("\n"), align === "center" ? "center" : "left");
    }

    case "projects": {
      const lines: string[] = [`## ${section.title}`];
      if (d.projects && d.projects.length > 0) {
        lines.push("");
        lines.push("| Project | Description | Stack |");
        lines.push("| :--- | :--- | :--- |");
        d.projects.forEach((p) => {
          const titleCell = p.url ? `[**${p.name}**](${p.url})` : `**${p.name}**`;
          const stars = p.stars ? ` ★ ${p.stars}` : "";
          lines.push(`| ${titleCell}${stars} | ${p.description} | \`${p.tech}\` |`);
        });
      }
      return lines.join("\n");
    }

    case "experience": {
      const lines: string[] = [`## ${section.title}`];
      if (d.experiences && d.experiences.length > 0) {
        d.experiences.forEach((exp) => {
          lines.push("");
          lines.push(`### ${exp.role} — ${exp.company}`);
          lines.push(`*${exp.period}*`);
          if (exp.description) {
            lines.push("");
            lines.push(exp.description);
          }
        });
      }
      return lines.join("\n");
    }

    case "education": {
      const lines: string[] = [`## ${section.title}`];
      if (d.educations && d.educations.length > 0) {
        d.educations.forEach((edu) => {
          lines.push("");
          lines.push(`- **${edu.degree}** — ${edu.institution} (*${edu.period}*)`);
          if (edu.details) lines.push(`  ${edu.details}`);
        });
      }
      return lines.join("\n");
    }

    case "certifications": {
      const lines: string[] = [`## ${section.title}`, ""];
      if (d.certifications && d.certifications.length > 0) {
        d.certifications.forEach((cert) => {
          const label = cert.url ? `[${cert.name}](${cert.url})` : `**${cert.name}**`;
          lines.push(`- ${label} — ${cert.issuer} (${cert.year})`);
        });
      }
      return lines.join("\n");
    }

    case "social-links": {
      const lines: string[] = [`## ${section.title}`, ""];
      if (d.socialLinks && d.socialLinks.length > 0) {
        const badges = d.socialLinks
          .map((link) => {
            const img = buildBadgeUrl(
              link.platform,
              link.label,
              link.color || theme.accentColor,
              theme.badgeStyle
            );
            return `[![${link.platform}](${img})](${link.url})`;
          })
          .join(" ");
        lines.push(badges);
      }
      return wrapAlignment(lines.join("\n"), align === "center" ? "center" : "left");
    }

    case "custom-html": {
      return d.rawHtml || "";
    }

    case "custom-markdown": {
      return d.rawMarkdown || "";
    }

    case "footer": {
      const lines: string[] = ["---", ""];
      if (d.footerText) {
        lines.push(d.footerText);
      }
      if (d.showVisitorBadge) {
        lines.push("");
        lines.push(
          `![Profile Views](https://komarev.com/ghpvc/?username=readme-studio&color=${theme.accentColor.replace(
            "#",
            ""
          )}&style=${theme.badgeStyle})`
        );
      }
      if (d.showBackToTop) {
        lines.push("");
        lines.push("[Back to top ↑](#)");
      }
      return wrapAlignment(lines.join("\n"), align === "center" ? "center" : "left");
    }

    default:
      return "";
  }
}

export function generateMarkdownFromSections(
  sections: ReadmeSection[],
  theme: ReadmeTheme
): string {
  const separator =
    theme.sectionSpacing === "compact"
      ? "\n\n"
      : theme.sectionSpacing === "relaxed"
      ? "\n\n<br />\n\n"
      : "\n\n";

  return sections
    .map((s) => sectionToMarkdown(s, theme))
    .filter((block) => block.trim().length > 0)
    .join(separator);
}

export const DEFAULT_THEME: ReadmeTheme = {
  backgroundColor: "#FFFFFF",
  secondaryColor: "#F5F5F7",
  accentColor: "#7C6BFF",
  textColor: "#111318",
  fontFamily: "Inter",
  fontSize: "base",
  sectionSpacing: "normal",
  alignment: "left",
  borderStyle: "subtle",
  badgeStyle: "for-the-badge",
};

export function createDefaultSection(type: SectionType): ReadmeSection {
  const id = generateId("sec");
  switch (type) {
    case "header":
      return {
        id,
        type,
        title: "Header",
        visible: true,
        alignment: "center",
        data: {
          heading: "Hi there, I'm Alex Rivera",
          subheading: "Senior Full-Stack Engineer & Open Source Maintainer",
          useTypingSvg: false,
          typingLines: ["Building developer tools", "TypeScript & Rust enthusiast"],
          showBadges: true,
          badges: [
            { label: "Focus", message: "Developer Tools", color: "8B7CFF" },
            { label: "Status", message: "Open to Collaborate", color: "10B981" },
          ],
        },
      };
    case "about":
      return {
        id,
        type,
        title: "About Me",
        visible: true,
        data: {
          content:
            "I design and build fast, reliable developer products, design systems, and cloud-native web applications.",
          highlights: [
            "Currently building next-generation collaborative tooling in TypeScript",
            "Passionate about clean architecture, accessibility, and DX",
            "Ask me about Next.js, distributed systems, or UI engineering",
          ],
          quote: "Simplicity is prerequisite for reliability. — Edsger W. Dijkstra",
        },
      };
    case "skills":
      return {
        id,
        type,
        title: "Skills",
        visible: true,
        data: {
          useSkillIcons: true,
          skills: ["ts", "react", "nextjs", "tailwind", "nodejs", "postgres", "docker", "rust"],
        },
      };
    case "tech-stack":
      return {
        id,
        type,
        title: "Tech Stack",
        visible: true,
        data: {
          skillCategories: [
            { category: "Frontend", items: ["TypeScript", "React", "Next.js", "Tailwind CSS"] },
            { category: "Backend", items: ["Node.js", "PostgreSQL", "Redis", "GraphQL"] },
            { category: "Infrastructure", items: ["Docker", "GitHub Actions", "Vercel", "AWS"] },
          ],
        },
      };
    case "github-stats":
      return {
        id,
        type,
        title: "GitHub Statistics",
        visible: true,
        alignment: "center",
        data: {
          githubUsername: "octocat",
          showStatsCard: true,
          showTopLangs: true,
          showStreak: false,
          statsTheme: "tokyonight",
        },
      };
    case "contribution-graph":
      return {
        id,
        type,
        title: "Contribution Activity",
        visible: true,
        alignment: "center",
        data: {
          githubUsername: "octocat",
          statsTheme: "tokyo-night",
        },
      };
    case "projects":
      return {
        id,
        type,
        title: "Featured Projects",
        visible: true,
        data: {
          projects: [
            {
              id: generateId("proj"),
              name: "README Studio",
              description: "Visual + Markdown GitHub README builder with live preview & ZIP export",
              url: "https://github.com/octocat/readme-studio",
              tech: "Next.js, TypeScript",
              stars: 420,
            },
            {
              id: generateId("proj"),
              name: "Pulse CLI",
              description: "Zero-config terminal profiler for Node.js & Edge workers",
              url: "https://github.com/octocat/pulse-cli",
              tech: "Rust, WebAssembly",
              stars: 185,
            },
          ],
        },
      };
    case "experience":
      return {
        id,
        type,
        title: "Experience",
        visible: true,
        data: {
          experiences: [
            {
              id: generateId("exp"),
              role: "Staff Frontend Engineer",
              company: "Vercel",
              period: "2023 — Present",
              description: "Leading editor infrastructure and real-time collaborative workflows.",
            },
          ],
        },
      };
    case "education":
      return {
        id,
        type,
        title: "Education",
        visible: true,
        data: {
          educations: [
            {
              id: generateId("edu"),
              degree: "B.S. in Computer Science",
              institution: "University of California, Berkeley",
              period: "2017 — 2021",
              details: "Focus on Distributed Systems & Human-Computer Interaction",
            },
          ],
        },
      };
    case "certifications":
      return {
        id,
        type,
        title: "Certifications",
        visible: true,
        data: {
          certifications: [
            {
              id: generateId("cert"),
              name: "AWS Certified Solutions Architect",
              issuer: "Amazon Web Services",
              year: "2024",
            },
          ],
        },
      };
    case "social-links":
      return {
        id,
        type,
        title: "Connect With Me",
        visible: true,
        alignment: "center",
        data: {
          socialLinks: [
            {
              id: generateId("soc"),
              platform: "GitHub",
              label: "@alexrivera",
              url: "https://github.com",
              color: "181717",
            },
            {
              id: generateId("soc"),
              platform: "LinkedIn",
              label: "Connect",
              url: "https://linkedin.com",
              color: "0A66C2",
            },
            {
              id: generateId("soc"),
              platform: "Portfolio",
              label: "alexrivera.dev",
              url: "https://example.com",
              color: "8B7CFF",
            },
          ],
        },
      };
    case "custom-html":
      return {
        id,
        type,
        title: "Custom HTML",
        visible: true,
        data: {
          rawHtml: `<div align="center">\n  <h3>Built with precision</h3>\n  <p>Custom HTML block supported by GitHub Flavored Markdown.</p>\n</div>`,
        },
      };
    case "custom-markdown":
      return {
        id,
        type,
        title: "Custom Markdown",
        visible: true,
        data: {
          rawMarkdown: `### Quick Start\n\n\`\`\`bash\nnpm install readme-studio\nnpx readme-studio dev\n\`\`\`\n\n- [x] Zero-config setup\n- [x] Full TypeScript support`,
        },
      };
    case "footer":
      return {
        id,
        type,
        title: "Footer",
        visible: true,
        alignment: "center",
        data: {
          footerText: "Thanks for visiting! Feel free to star a repository or reach out.",
          showVisitorBadge: false,
          showBackToTop: true,
        },
      };
  }
}

export function createDefaultSectionsForType(type: ReadmeType): ReadmeSection[] {
  switch (type) {
    case "profile":
      return [
        createDefaultSection("header"),
        createDefaultSection("about"),
        createDefaultSection("skills"),
        createDefaultSection("projects"),
        createDefaultSection("github-stats"),
        createDefaultSection("social-links"),
        createDefaultSection("footer"),
      ];
    case "repository": {
      const header = createDefaultSection("header");
      header.data.heading = "Awesome Repository";
      header.data.subheading = "Fast, modular, production-ready toolkit for modern teams.";
      header.data.badges = [
        { label: "License", message: "MIT", color: "10B981" },
        { label: "Build", message: "Passing", color: "8B7CFF" },
        { label: "Version", message: "v2.4.0", color: "3B82F6" },
      ];
      const about = createDefaultSection("about");
      about.title = "Overview";
      about.data.content =
        "A lightweight, zero-dependency library designed for high-throughput TypeScript applications.";
      about.data.highlights = [
        "Type-safe API with full IntelliSense support",
        "Tree-shakeable ESM & CJS builds under 4KB gzipped",
        "Comprehensive test suite with 98% coverage",
      ];
      const install = createDefaultSection("custom-markdown");
      install.title = "Installation & Usage";
      install.data.rawMarkdown = `## Installation\n\n\`\`\`bash\nnpm install awesome-repo\n\`\`\`\n\n## Usage\n\n\`\`\`ts\nimport { createClient } from "awesome-repo";\n\nconst client = createClient({ mode: "production" });\nawait client.run();\n\`\`\``;
      return [
        header,
        about,
        install,
        createDefaultSection("tech-stack"),
        createDefaultSection("footer"),
      ];
    }
    case "project": {
      const header = createDefaultSection("header");
      header.data.heading = "Project Nova";
      header.data.subheading = "Next-generation collaborative workspace for engineering teams.";
      const about = createDefaultSection("about");
      about.title = "Problem & Solution";
      about.data.content =
        "Project Nova unifies documentation, issue tracking, and live previews in a single fast interface.";
      const roadmap = createDefaultSection("custom-markdown");
      roadmap.title = "Roadmap";
      roadmap.data.rawMarkdown = `## Roadmap\n\n- [x] Core Markdown & Visual Editor\n- [x] Live GitHub Preview\n- [ ] Real-time multiplayer cursors\n- [ ] Automated changelog generation`;
      return [
        header,
        about,
        createDefaultSection("tech-stack"),
        roadmap,
        createDefaultSection("projects"),
        createDefaultSection("footer"),
      ];
    }
    case "organization": {
      const header = createDefaultSection("header");
      header.data.heading = "Octyra Labs";
      header.data.subheading = "Open-source infrastructure, developer tools, and design systems.";
      header.data.badges = [
        { label: "Open Source", message: "Apache-2.0", color: "8B7CFF" },
        { label: "Community", message: "Discord", color: "5865F2" },
      ];
      const about = createDefaultSection("about");
      about.title = "Our Mission";
      about.data.content =
        "We build foundational open-source software that empowers developers to ship faster with confidence.";
      about.data.highlights = [
        "12+ active open-source repositories maintained by 40+ contributors",
        "Weekly community office hours and public RFCs",
        "Production-tested across thousands of developer workflows",
      ];
      return [
        header,
        about,
        createDefaultSection("projects"),
        createDefaultSection("tech-stack"),
        createDefaultSection("social-links"),
        createDefaultSection("footer"),
      ];
    }
  }
}
