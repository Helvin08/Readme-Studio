export type ReadmeType = "profile" | "repository" | "project" | "organization";

export type SectionType =
  | "header"
  | "about"
  | "skills"
  | "tech-stack"
  | "github-stats"
  | "contribution-graph"
  | "projects"
  | "experience"
  | "education"
  | "certifications"
  | "social-links"
  | "custom-html"
  | "custom-markdown"
  | "footer";

export type TemplateCategory =
  | "Minimal"
  | "Professional"
  | "Dark"
  | "Colorful"
  | "Rainbow Pastel"
  | "Creative"
  | "Neon"
  | "Animated"
  | "Terminal"
  | "Technical"
  | "Portfolio"
  | "Glassmorphism"
  | "Editorial";

export type BadgeStyle = "flat" | "flat-square" | "for-the-badge" | "plastic" | "social";
export type AlignmentType = "left" | "center" | "right";
export type BorderStyleType = "none" | "subtle" | "solid" | "dashed" | "accent";

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  url: string;
  tech: string;
  stars?: number;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  url?: string;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  color: string;
}

export interface SectionData {
  // Header
  heading?: string;
  subheading?: string;
  logoUrl?: string;
  logoAlt?: string;
  logoSize?: number;
  bannerUrl?: string;
  useTypingSvg?: boolean;
  typingLines?: string[];
  showBadges?: boolean;
  badges?: Array<{ label: string; message: string; color: string }>;

  // About / Text
  content?: string;
  highlights?: string[];
  quote?: string;

  // Skills & Tech Stack
  skills?: string[];
  skillCategories?: Array<{ category: string; items: string[] }>;
  useSkillIcons?: boolean;

  // GitHub Stats & Contribution Graph
  githubUsername?: string;
  showStatsCard?: boolean;
  showTopLangs?: boolean;
  showStreak?: boolean;
  statsTheme?: string;
  showActivityGraph?: boolean;

  // Projects
  projects?: ProjectItem[];

  // Experience
  experiences?: ExperienceItem[];

  // Education
  educations?: EducationItem[];

  // Certifications
  certifications?: CertificationItem[];

  // Social Links
  socialLinks?: SocialLinkItem[];

  // Custom HTML / Markdown
  rawHtml?: string;
  rawMarkdown?: string;

  // Footer
  footerText?: string;
  showVisitorBadge?: boolean;
  showBackToTop?: boolean;
}

export interface ReadmeSection {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  alignment?: AlignmentType;
  data: SectionData;
}

export interface ReadmeTheme {
  backgroundColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  fontFamily: "Inter" | "JetBrains Mono" | "Space Grotesk" | "Georgia" | "System";
  fontSize: "sm" | "base" | "lg";
  sectionSpacing: "compact" | "normal" | "relaxed";
  alignment: AlignmentType;
  borderStyle: BorderStyleType;
  badgeStyle: BadgeStyle;
}

export interface ReadmeProject {
  id: string;
  title: string;
  description: string;
  type: ReadmeType;
  templateId?: string;
  sections: ReadmeSection[];
  markdownSource: string;
  isMarkdownDirty: boolean;
  theme: ReadmeTheme;
  githubUsername?: string;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
}

export type PreviewVariant =
  | "minimal-clean"
  | "terminal-cli"
  | "neon-cyber"
  | "rainbow-pastel"
  | "editorial-serif"
  | "glass-card"
  | "bento-grid"
  | "corporate-pro"
  | "animated-wave"
  | "technical-docs"
  | "creative-studio"
  | "portfolio-split"
  | "dark-monolith";

export interface ReadmeTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  readmeType: ReadmeType;
  description: string;
  accentColor: string;
  bgColor: string;
  previewVariant: PreviewVariant;
  tags: string[];
  theme: ReadmeTheme;
  sections: ReadmeSection[];
}

export interface GitHubProfileData {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  blog: string | null;
  location: string | null;
  company: string | null;
  twitter_username: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  repos: Array<{
    name: string;
    description: string | null;
    html_url: string;
    stargazers_count: number;
    language: string | null;
    forks_count: number;
  }>;
}
