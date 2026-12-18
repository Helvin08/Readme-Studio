export function validateGitHubUsername(username: string): { valid: boolean; error?: string } {
  const trimmed = username.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a GitHub username." };
  }
  if (trimmed.length > 39) {
    return { valid: false, error: "GitHub usernames cannot exceed 39 characters." };
  }
  const regex = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  if (!regex.test(trimmed)) {
    return {
      valid: false,
      error: "Username may only contain alphanumeric characters or single hyphens.",
    };
  }
  return { valid: true };
}

export function validateProjectTitle(title: string): { valid: boolean; error?: string } {
  const trimmed = title.trim();
  if (!trimmed) {
    return { valid: false, error: "Project title cannot be empty." };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: "Project title must be 80 characters or fewer." };
  }
  return { valid: true };
}

export function isValidUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeHexColor(color: string, fallback = "#8B7CFF"): string {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color.trim()) ? color.trim() : fallback;
}
