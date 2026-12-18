"use client";

import React, { useState } from "react";
import { Loader2, Download, ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/ui/github-icon";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { fetchGitHubProfile } from "@/lib/github";
import { GitHubProfileData } from "@/types/readme";
import { useToast } from "@/components/ui/toast";

interface GitHubImportPanelProps {
  initialUsername?: string;
  onImportProfile: (data: GitHubProfileData) => void;
}

export function GitHubImportPanel({
  initialUsername = "",
  onImportProfile,
}: GitHubImportPanelProps) {
  const { toast } = useToast();
  const [username, setUsername] = useState(initialUsername);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<GitHubProfileData | null>(null);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await fetchGitHubProfile(username);
      setProfile(data);
      toast({
        title: "GitHub profile loaded",
        description: `Found ${data.name || data.login} with ${data.public_repos} public repos.`,
        type: "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fetch GitHub profile.";
      setError(msg);
      toast({ title: "Import failed", description: msg, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleFetch} className="space-y-2.5">
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          GitHub Username
        </label>
        <div className="flex gap-2">
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. torvalds, gaearon"
          />
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitHubIcon className="h-4 w-4" />}
          </Button>
        </div>
        {error && <p className="text-xs text-rose-400">{error}</p>}
      </form>

      {profile && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.avatar_url}
              alt={profile.login}
              className="h-11 w-11 rounded-full border border-[var(--border-subtle)]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{profile.name || profile.login}</p>
              <a
                href={profile.html_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline"
              >
                @{profile.login}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {profile.bio && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{profile.bio}</p>
          )}

          <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
            <span>{profile.public_repos} repos</span>
            <span>·</span>
            <span>{profile.followers} followers</span>
          </div>

          <Button
            size="sm"
            className="w-full"
            onClick={() => {
              onImportProfile(profile);
              toast({
                title: "Imported into README",
                description: "Header, bio, repositories, and social links updated.",
                type: "success",
              });
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Import Profile &amp; Top Repos
          </Button>
        </div>
      )}

      <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
        Uses the public GitHub REST API safely via our server route. All imported fields remain
        fully editable.
      </p>
    </div>
  );
}
