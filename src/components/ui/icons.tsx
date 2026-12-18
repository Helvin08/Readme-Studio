import React from "react";
import {
  LayoutDashboard,
  LayoutGrid,
  PenLine,
  FileCode2,
  Eye,
  FolderKanban,
  User,
  Settings,
  Share2,
  Download,
  Upload,
  Search,
  Heart,
  Palette,
  Undo2,
  Redo2,
  Plus,
  Trash2,
  GripVertical,
  Image as ImageIcon,
  FileBadge,
  Wrench,
  BarChart3,
  Link2,
} from "lucide-react";
import { GitHubIcon } from "./github-icon";

/**
 * Consistent application icon registry built on Lucide React (strokeWidth 1.75)
 * with a unified GitHub SVG mark.
 */
export const AppIcons = {
  Dashboard: LayoutDashboard,
  Templates: LayoutGrid,
  Editor: PenLine,
  Markdown: FileCode2,
  Preview: Eye,
  Projects: FolderKanban,
  GitHub: GitHubIcon,
  Profile: User,
  Settings,
  Export: Share2,
  Download,
  Upload,
  Search,
  Favorites: Heart,
  Theme: Palette,
  Undo: Undo2,
  Redo: Redo2,
  Add: Plus,
  Delete: Trash2,
  DragHandle: GripVertical,
  Images: ImageIcon,
  Svg: FileBadge,
  Skills: Wrench,
  Statistics: BarChart3,
  SocialLinks: Link2,
} as const;

export function BrandIcon({
  icon: Icon,
  className = "h-4 w-4",
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
}) {
  return <Icon className={className} strokeWidth={1.75} />;
}
