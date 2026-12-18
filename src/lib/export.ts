import JSZip from "jszip";
import { ReadmeProject } from "@/types/readme";
import { generateProjectAssets } from "./svg-assets";

export async function copyMarkdownToClipboard(markdown: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(markdown);
    return true;
  }
  const textarea = document.createElement("textarea");
  textarea.value = markdown;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadReadmeMarkdown(markdown: string, filename = "README.md") {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  triggerBlobDownload(blob, filename);
}

export async function exportProjectAsZip(project: ReadmeProject): Promise<void> {
  const zip = new JSZip();
  zip.file("README.md", project.markdownSource || "");

  const assets = generateProjectAssets(project);
  for (const asset of assets) {
    zip.file(asset.path, asset.content);
  }

  zip.file(
    "assets/theme-config.json",
    JSON.stringify(
      {
        title: project.title,
        type: project.type,
        theme: project.theme,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );

  const safeName =
    project.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "readme-studio";

  const blob = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(blob, `${safeName}-bundle.zip`);
}
