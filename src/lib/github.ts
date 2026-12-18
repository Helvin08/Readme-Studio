import { GitHubProfileData } from "@/types/readme";
import { validateGitHubUsername } from "./validators";

export async function fetchGitHubProfile(username: string): Promise<GitHubProfileData> {
  const validation = validateGitHubUsername(username);
  if (!validation.valid) {
    throw new Error(validation.error || "Invalid GitHub username.");
  }

  const res = await fetch(`/api/github?username=${encodeURIComponent(username.trim())}`);
  const body = await res.json();

  if (!res.ok) {
    throw new Error(body?.error || "Failed to fetch GitHub profile.");
  }

  return body as GitHubProfileData;
}
