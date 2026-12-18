import { ReadmeProject } from "@/types/readme";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateHeaderBannerSvg(project: ReadmeProject): string {
  const header = project.sections.find((s) => s.type === "header");
  const title = escapeXml(header?.data.heading || project.title || "README Studio");
  const subtitle = escapeXml(
    header?.data.subheading || project.description || "Create. Customize. Showcase."
  );
  const bg = project.theme.backgroundColor || "#111318";
  const accent = project.theme.accentColor || "#8B7CFF";
  const text = project.theme.textColor || "#FFFFFF";

  return `<svg width="1200" height="300" viewBox="0 0 1200 300" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.04"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${text}" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="300" rx="16" fill="${bg}"/>
  <rect width="1200" height="300" rx="16" fill="url(#grid)"/>
  <rect width="1200" height="300" rx="16" fill="url(#accentGrad)"/>
  <rect x="1.5" y="1.5" width="1197" height="297" rx="14.5" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <circle cx="96" cy="96" r="10" fill="${accent}"/>
  <text x="122" y="103" fill="${accent}" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" letter-spacing="1.5">README STUDIO</text>
  <text x="86" y="168" fill="${text}" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="800">${title}</text>
  <text x="86" y="212" fill="${text}" fill-opacity="0.72" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="400">${subtitle}</text>
</svg>`;
}

export function generateTypingSvg(lines: string[], accentColor = "#8B7CFF"): string {
  const safeLines = (lines.length > 0 ? lines : ["Full-Stack Developer", "Open Source Builder"]).map(
    escapeXml
  );
  const display = safeLines.join("  •  ");
  return `<svg width="720" height="56" viewBox="0 0 720 56" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="720" height="56" rx="10" fill="#111318" fill-opacity="0.85"/>
  <rect x="0.5" y="0.5" width="719" height="55" rx="9.5" stroke="${accentColor}" stroke-opacity="0.4"/>
  <text x="360" y="34" text-anchor="middle" fill="${accentColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="18" font-weight="600">${display}</text>
</svg>`;
}

export function generateReadmeLogoSvg(project: ReadmeProject): string {
  const header = project.sections.find((s) => s.type === "header");
  const title = header?.data.heading || project.title || "RS";
  const initials = escapeXml(
    title
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "RS"
  );
  const accent = project.theme.accentColor || "#7C6BFF";

  return `<svg width="128" height="128" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="128" height="128" rx="28" fill="${accent}"/>
  <rect x="6" y="6" width="116" height="116" rx="22" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="2"/>
  <text x="64" y="76" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800">${initials}</text>
</svg>`;
}

export function generateProjectAssets(project: ReadmeProject): Array<{ path: string; content: string }> {
  const assets: Array<{ path: string; content: string }> = [];
  assets.push({
    path: "assets/readme-logo.svg",
    content: generateReadmeLogoSvg(project),
  });
  assets.push({
    path: "assets/header-banner.svg",
    content: generateHeaderBannerSvg(project),
  });

  const header = project.sections.find((s) => s.type === "header");
  if (header?.data.useTypingSvg && header.data.typingLines?.length) {
    assets.push({
      path: "assets/typing-banner.svg",
      content: generateTypingSvg(header.data.typingLines, project.theme.accentColor),
    });
  }

  return assets;
}
