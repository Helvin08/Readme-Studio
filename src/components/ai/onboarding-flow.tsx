"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  SkipForward,
  Sparkles,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { GitHubIcon } from "@/components/ui/github-icon";
import { fetchGitHubProfile } from "@/lib/github";
import { OnboardingProfile, useAiStore } from "@/store/ai-store";
import { useEditorStore } from "@/store/editor-store";
import { GitHubProfileData, ReadmeType } from "@/types/readme";
import { generateId } from "@/lib/utils";
import { parseAndValidateProposal } from "@/lib/ai/tools";
import { useToast } from "@/components/ui/toast";

const QUICK_SKILLS = [
  "html",
  "css",
  "js",
  "ts",
  "react",
  "nextjs",
  "nodejs",
  "python",
  "tailwind",
  "postgres",
  "docker",
  "git",
];

interface OnboardingFlowProps {
  initialProfile?: OnboardingProfile | null;
  onSkipOnboarding: () => void;
  onCompleteRedirect?: (projectId: string) => void;
}

export function OnboardingFlow({
  initialProfile,
  onSkipOnboarding,
  onCompleteRedirect,
}: OnboardingFlowProps) {
  const router = useRouter();
  const { toast } = useToast();

  const setOnboardingProfile = useAiStore((s) => s.setOnboardingProfile);
  const createProject = useEditorStore((s) => s.createProject);
  const updateProjectMeta = useEditorStore((s) => s.updateProjectMeta);
  const updateSection = useEditorStore((s) => s.updateSection);
  const setMarkdownSource = useEditorStore((s) => s.setMarkdownSource);
  const addSection = useEditorStore((s) => s.addSection);

  // Steps: 1..10 = questions, 11 = summary & generate
  const [step, setStep] = useState<number>(1);
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghFetched, setGhFetched] = useState<GitHubProfileData | null>(null);
  const [ghConfirmed, setGhConfirmed] = useState(Boolean(initialProfile?.githubUsername));

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [form, setForm] = useState<OnboardingProfile>(
    initialProfile || {
      githubUsername: "",
      avatarUrl: "",
      fullName: "",
      professionalTitle: "",
      aboutMe: "",
      location: "",
      skills: ["html", "css", "js", "ts", "react"],
      projects: [],
      education: "",
      socialLinks: [],
      readmeType: "profile",
    }
  );

  const [skillsInput, setSkillsInput] = useState(form.skills.join(", "));

  const handleFetchGitHub = async (e: React.FormEvent) => {
    e.preventDefault();
    setGhError(null);
    setGhLoading(true);
    try {
      const data = await fetchGitHubProfile(form.githubUsername);
      setGhFetched(data);
      setGhConfirmed(false);

      const links: Array<{ platform: string; url: string }> = [
        { platform: "GitHub", url: data.html_url },
      ];
      if (data.blog) {
        links.push({
          platform: "Portfolio",
          url: data.blog.startsWith("http") ? data.blog : `https://${data.blog}`,
        });
      }
      if (data.twitter_username) {
        links.push({
          platform: "X",
          url: `https://x.com/${data.twitter_username}`,
        });
      }

      const repos = data.repos.slice(0, 4).map((r) => ({
        name: r.name,
        description: r.description || "",
        url: r.html_url,
        tech: r.language || "",
      }));

      setForm((prev) => ({
        ...prev,
        githubUsername: data.login,
        avatarUrl: data.avatar_url || prev.avatarUrl,
        fullName: data.name || prev.fullName,
        aboutMe: data.bio || prev.aboutMe,
        location: data.location || prev.location,
        projects: repos.length > 0 ? repos : prev.projects,
        socialLinks: links,
      }));
    } catch (err) {
      setGhError(err instanceof Error ? err.message : "Failed to fetch GitHub profile.");
    } finally {
      setGhLoading(false);
    }
  };

  const goNext = () => {
    if (step === 6) {
      const parsed = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      setForm((prev) => ({ ...prev, skills: parsed }));
    }
    setStep((s) => Math.min(11, s + 1));
  };

  const goBack = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleGenerateWithGemini = async () => {
    setGenerating(true);
    setGenError(null);

    const prompt = `Generate a complete, polished GitHub ${form.readmeType} README.md using ONLY the verified user profile data below (do not invent fake facts):
- GitHub Username: ${form.githubUsername}
- Avatar URL: ${form.avatarUrl || "None"}
- Full Name: ${form.fullName}
- Professional Title: ${form.professionalTitle || "Not specified"}
- About Me: ${form.aboutMe || "Not specified"}
- Location: ${form.location || "Not specified"}
- Skills & Technologies: ${form.skills.join(", ") || "Not specified"}
- Projects: ${
      form.projects.length > 0
        ? form.projects
            .map((p) => `${p.name} (${p.url}) - ${p.description} [${p.tech}]`)
            .join("; ")
        : "None provided"
    }
- Education: ${form.education || "Not specified"}
- Social Links: ${
      form.socialLinks.length > 0
        ? form.socialLinks.map((l) => `${l.platform}: ${l.url}`).join(", ")
        : "None provided"
    }

Return the complete README inside <readme_action>{"tool":"generate_readme","summary":"Generated personalized README","markdown":"..."}</readme_action>.`;

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData?.instructions || errData?.error || `Gemini API error (${res.status})`
        );
      }

      if (!res.body) throw new Error("Empty response from Gemini.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
      }

      const { cleanText, proposal } = parseAndValidateProposal(fullText);
      const generatedMd = proposal?.markdown || cleanText || fullText;

      // Save onboarding profile
      setOnboardingProfile(form, true);

      // Create new README project & populate visual sections with real collected data
      const project = createProject({
        title: `${form.fullName || form.githubUsername}'s ${form.readmeType.toUpperCase()} README`,
        description: form.professionalTitle || `Personalized ${form.readmeType} README`,
        type: form.readmeType,
      });

      updateProjectMeta({ githubUsername: form.githubUsername });

      const currentProj = useEditorStore
        .getState()
        .projects.find((p) => p.id === project.id);

      if (currentProj) {
        const header = currentProj.sections.find((s) => s.type === "header");
        if (header) {
          updateSection(header.id, (s) => ({
            ...s,
            data: {
              ...s.data,
              heading: form.fullName ? `Hi there, I'm ${form.fullName}` : form.githubUsername,
              subheading: form.professionalTitle || s.data.subheading,
              logoUrl: form.avatarUrl || s.data.logoUrl,
              logoAlt: form.fullName || form.githubUsername,
            },
          }));
        }

        const about = currentProj.sections.find((s) => s.type === "about");
        if (about && form.aboutMe) {
          updateSection(about.id, (s) => ({
            ...s,
            data: {
              ...s.data,
              content: form.aboutMe,
              highlights: form.location ? [`Based in ${form.location}`] : s.data.highlights,
            },
          }));
        }

        const skillsSec = currentProj.sections.find((s) => s.type === "skills");
        if (skillsSec && form.skills.length > 0) {
          updateSection(skillsSec.id, (s) => ({
            ...s,
            data: { ...s.data, skills: form.skills, useSkillIcons: true },
          }));
        }

        const projSec = currentProj.sections.find((s) => s.type === "projects");
        if (projSec && form.projects.length > 0) {
          updateSection(projSec.id, (s) => ({
            ...s,
            data: {
              ...s.data,
              projects: form.projects.map((p) => ({
                id: generateId("proj"),
                name: p.name,
                description: p.description,
                url: p.url,
                tech: p.tech || "Code",
              })),
            },
          }));
        }

        if (form.education) {
          addSection("education");
          const refreshed = useEditorStore
            .getState()
            .projects.find((p) => p.id === project.id);
          const eduSec = refreshed?.sections.find((s) => s.type === "education");
          if (eduSec) {
            updateSection(eduSec.id, (s) => ({
              ...s,
              data: {
                ...s.data,
                educations: [
                  {
                    id: generateId("edu"),
                    degree: form.education || "",
                    institution: "",
                    period: "",
                    details: "",
                  },
                ],
              },
            }));
          }
        }

        const socialSec = currentProj.sections.find((s) => s.type === "social-links");
        if (socialSec && form.socialLinks.length > 0) {
          updateSection(socialSec.id, (s) => ({
            ...s,
            data: {
              ...s.data,
              socialLinks: form.socialLinks.map((l) => ({
                id: generateId("soc"),
                platform: l.platform,
                label: l.platform,
                url: l.url,
                color: "7C6BFF",
              })),
            },
          }));
        }
      }

      if (generatedMd.trim()) {
        setMarkdownSource(generatedMd);
      }

      toast({
        title: "Personalized README generated!",
        description: "Opened in README Studio Editor.",
        type: "success",
      });

      if (onCompleteRedirect) {
        onCompleteRedirect(project.id);
      } else {
        router.push(`/editor/${project.id}`);
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Failed to generate README.");
    } finally {
      setGenerating(false);
    }
  };

  const progressPercent = Math.round((Math.min(step, 10) / 10) * 100);

  return (
    <div className="mx-auto max-w-xl w-full py-8 px-2 space-y-5">
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#171717]">
            <Sparkles className="h-3.5 w-3.5 text-[#171717]" />
            {step <= 10 ? `Step ${step} of 10` : "Profile Summary"}
          </span>
          <button
            type="button"
            onClick={onSkipOnboarding}
            className="text-[#4A4A4A] hover:text-[#171717] transition-colors cursor-pointer"
          >
            Skip to Chat
          </button>
        </div>
        <div className="h-1 w-full rounded-full bg-[#E8E6E1] overflow-hidden">
          <div
            className="h-full bg-[#AA8AF5] transition-all duration-300"
            style={{ width: `${step <= 10 ? progressPercent : 100}%` }}
          />
        </div>
      </div>

      {/* Paper Card */}
      <div className="rounded-2xl border-2 border-[#171717] bg-white p-6 space-y-5 shadow-[5px_5px_0_#171717]">
        {/* Step 1: GitHub Username + Confirmation */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#171717]">
                What is your GitHub username?
              </h3>
              <p className="text-xs text-[#4A4A4A] mt-1">
                Required. We&apos;ll fetch your public GitHub profile and repositories so you don&apos;t have to type everything manually.
              </p>
            </div>

            <form onSubmit={handleFetchGitHub} className="flex gap-2">
              <input
                value={form.githubUsername}
                onChange={(e) => {
                  setForm((p) => ({ ...p, githubUsername: e.target.value }));
                  setGhConfirmed(false);
                }}
                placeholder="e.g. octocat"
                className="flex-1 rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
              />
              <button
                type="submit"
                disabled={ghLoading || !form.githubUsername.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#AA8AF5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9D90FF] disabled:opacity-50 cursor-pointer"
              >
                {ghLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <GitHubIcon className="h-4 w-4" />
                )}
                Fetch Profile
              </button>
            </form>

            {ghError && <p className="text-xs text-rose-600">{ghError}</p>}

            {ghFetched && (
              <div className="rounded-xl border-2 border-[#171717] bg-[#FFF4D9] p-4 space-y-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ghFetched.avatar_url}
                    alt={ghFetched.login}
                    className="h-12 w-12 rounded-full border-2 border-[#171717]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#171717]">
                      {ghFetched.name || ghFetched.login}
                    </p>
                    <p className="text-xs text-[#4A4A4A]">
                      @{ghFetched.login} · {ghFetched.public_repos} public repos
                      {ghFetched.location ? ` · ${ghFetched.location}` : ""}
                    </p>
                  </div>
                </div>
                {ghFetched.bio && (
                  <p className="text-xs text-[#555555] leading-relaxed">{ghFetched.bio}</p>
                )}
                {ghFetched.repos.length > 0 && (
                  <div className="text-[11px] text-[#4A4A4A]">
                    Top repositories found:{" "}
                    <span className="text-[#171717]">
                      {ghFetched.repos.slice(0, 4).map((r) => r.name).join(", ")}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[#171717]">
                  <span className="text-[11px] text-[#4A4A4A]">
                    Confirm these retrieved details? You can edit any field in the next steps.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGhConfirmed(true);
                      goNext();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Confirm &amp; Continue
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Full Name */}
        {step === 2 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">What is your full name?</h3>
            <p className="text-xs text-[#4A4A4A]">
              {ghFetched?.name
                ? "Pre-filled from your GitHub profile. Edit if needed."
                : "Enter the name you want displayed on your README."}
            </p>
            <input
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="e.g. Alex Rivera"
              className="w-full rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
            />
          </div>
        )}

        {/* Step 3: Professional Title */}
        {step === 3 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">
              What is your professional title or headline?
            </h3>
            <p className="text-xs text-[#4A4A4A]">
              For example: Senior Full-Stack Engineer, Open Source Maintainer, or CS Student.
            </p>
            <input
              value={form.professionalTitle}
              onChange={(e) => setForm((p) => ({ ...p, professionalTitle: e.target.value }))}
              placeholder="e.g. Full-Stack TypeScript & Cloud Engineer"
              className="w-full rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
            />
          </div>
        )}

        {/* Step 4: About Me */}
        {step === 4 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">
              Tell us a bit about yourself (About Me)
            </h3>
            <p className="text-xs text-[#4A4A4A]">
              What are you building, learning, or passionate about?
            </p>
            <textarea
              value={form.aboutMe}
              onChange={(e) => setForm((p) => ({ ...p, aboutMe: e.target.value }))}
              rows={4}
              placeholder="I build fast web applications, developer tools, and open-source libraries..."
              className="w-full rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
            />
          </div>
        )}

        {/* Step 5: Location (Optional) */}
        {step === 5 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">
              Where are you based? <span className="text-xs text-[#4A4A4A] font-normal">(Optional)</span>
            </h3>
            <input
              value={form.location || ""}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="e.g. San Francisco, CA · Remote"
              className="w-full rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
            />
          </div>
        )}

        {/* Step 6: Skills & Technologies */}
        {step === 6 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">
              Which skills and technologies do you use?
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SKILLS.map((sk) => {
                const list = skillsInput
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const active = list.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => {
                      const next = active ? list.filter((x) => x !== sk) : [...list, sk];
                      setSkillsInput(next.join(", "));
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? "bg-[#AA8AF5] text-white"
                        : "bg-[#FFF4D9] border-2 border-[#171717] text-[#555555] hover:text-[#171717]"
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
            <textarea
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              rows={2}
              placeholder="html, css, js, ts, react, nextjs, docker"
              className="w-full rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
            />
          </div>
        )}

        {/* Step 7: Projects */}
        {step === 7 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#171717]">Featured Projects</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      { name: "", description: "", url: "", tech: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#F0EEE9] px-2.5 py-1 text-xs text-[#171717] hover:bg-[#E8E6E1] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Project
              </button>
            </div>
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {form.projects.length === 0 ? (
                <p className="text-xs text-[#4A4A4A]">
                  No projects added yet. Click &ldquo;Add Project&rdquo; or skip this step.
                </p>
              ) : (
                form.projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border-2 border-[#171717] bg-[#FFF4D9] p-3 space-y-2"
                  >
                    <div className="flex gap-2">
                      <input
                        value={proj.name}
                        onChange={(e) => {
                          const next = [...form.projects];
                          next[idx] = { ...proj, name: e.target.value };
                          setForm((p) => ({ ...p, projects: next }));
                        }}
                        placeholder="Project name"
                        className="flex-1 rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1.5 text-xs text-[#171717]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            projects: p.projects.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1.5 text-rose-600 hover:bg-rose-500/15 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      value={proj.url}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...proj, url: e.target.value };
                        setForm((p) => ({ ...p, projects: next }));
                      }}
                      placeholder="https://github.com/..."
                      className="w-full rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1.5 text-xs text-[#171717]"
                    />
                    <input
                      value={proj.description}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...proj, description: e.target.value };
                        setForm((p) => ({ ...p, projects: next }));
                      }}
                      placeholder="Short description"
                      className="w-full rounded-lg border-2 border-[#171717] bg-white px-2.5 py-1.5 text-xs text-[#171717]"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Step 8: Education (Optional) */}
        {step === 8 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">
              Education <span className="text-xs text-[#4A4A4A] font-normal">(Optional)</span>
            </h3>
            <input
              value={form.education || ""}
              onChange={(e) => setForm((p) => ({ ...p, education: e.target.value }))}
              placeholder="e.g. B.S. in Computer Science — UC Berkeley"
              className="w-full rounded-xl border-2 border-[#171717] bg-[#FFF4D9] px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#8B7CFF]"
            />
          </div>
        )}

        {/* Step 9: Social Links & Portfolio */}
        {step === 9 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#171717]">Social Links &amp; Portfolio</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    socialLinks: [...p.socialLinks, { platform: "LinkedIn", url: "" }],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#F0EEE9] px-2.5 py-1 text-xs text-[#171717] hover:bg-[#E8E6E1] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Link
              </button>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {form.socialLinks.map((link, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    value={link.platform}
                    onChange={(e) => {
                      const next = [...form.socialLinks];
                      next[idx] = { ...link, platform: e.target.value };
                      setForm((p) => ({ ...p, socialLinks: next }));
                    }}
                    placeholder="Platform"
                    className="w-32 rounded-lg border-2 border-[#171717] bg-[#FFF4D9] px-2.5 py-1.5 text-xs text-[#171717]"
                  />
                  <input
                    value={link.url}
                    onChange={(e) => {
                      const next = [...form.socialLinks];
                      next[idx] = { ...link, url: e.target.value };
                      setForm((p) => ({ ...p, socialLinks: next }));
                    }}
                    placeholder="https://..."
                    className="flex-1 rounded-lg border-2 border-[#171717] bg-[#FFF4D9] px-2.5 py-1.5 text-xs text-[#171717]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        socialLinks: p.socialLinks.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-500/15 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 10: Desired README Type */}
        {step === 10 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#171717]">
              Which type of README do you want to create?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { id: "profile", label: "GitHub Profile README", desc: "Personal bio, skills, stats & projects" },
                  { id: "repository", label: "Repository README", desc: "Package docs, install & API examples" },
                  { id: "project", label: "Project README", desc: "App showcase, features & roadmap" },
                  { id: "organization", label: "Organization README", desc: "Team mission, flagship repos & links" },
                ] as Array<{ id: ReadmeType; label: string; desc: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, readmeType: opt.id }))}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    form.readmeType === opt.id
                      ? "border-[#8B7CFF] bg-[#AA8AF5]/20"
                      : "border-[#171717] bg-[#FFF4D9] hover:border-[#8B7CFF]/50"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#171717]">{opt.label}</p>
                  <p className="text-xs text-[#4A4A4A] mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 11: Final Profile Summary & Generate */}
        {step === 11 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#171717]">Confirm Your Profile Summary</h3>
              <p className="text-xs text-[#4A4A4A] mt-0.5">
                Review your details before Google Gemini generates your README and opens it in the visual editor.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#171717] bg-[#FFF4D9] p-4 space-y-2 text-xs">
              <div>
                <span className="text-[#4A4A4A]">GitHub:</span>{" "}
                <span className="text-[#171717] font-medium">@{form.githubUsername}</span>
              </div>
              <div>
                <span className="text-[#4A4A4A]">Name &amp; Title:</span>{" "}
                <span className="text-[#171717] font-medium">
                  {form.fullName || "—"} {form.professionalTitle ? `· ${form.professionalTitle}` : ""}
                </span>
              </div>
              {form.location && (
                <div>
                  <span className="text-[#4A4A4A]">Location:</span>{" "}
                  <span className="text-[#171717]">{form.location}</span>
                </div>
              )}
              <div>
                <span className="text-[#4A4A4A]">Skills:</span>{" "}
                <span className="text-[#171717]">{form.skills.join(", ") || "—"}</span>
              </div>
              <div>
                <span className="text-[#4A4A4A]">Projects:</span>{" "}
                <span className="text-[#171717]">{form.projects.length} selected</span>
              </div>
              <div>
                <span className="text-[#4A4A4A]">README Type:</span>{" "}
                <span className="text-[#171717] uppercase font-semibold">{form.readmeType}</span>
              </div>
            </div>

            {genError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{genError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateWithGemini}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#AA8AF5] px-4 py-3 text-sm font-semibold text-white hover:bg-[#9D90FF] disabled:opacity-50 cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating README with Google Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate README &amp; Open in Editor
                </>
              )}
            </button>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[#171717]">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 1 || generating}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#4A4A4A] hover:text-[#171717] disabled:opacity-30 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <div className="flex items-center gap-2">
            {(step === 5 || step === 7 || step === 8 || step === 9) && (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs text-[#4A4A4A] hover:text-[#171717] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Skip
              </button>
            )}

            {step <= 10 && (
              <button
                type="button"
                disabled={step === 1 && !form.githubUsername.trim() && !ghConfirmed}
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#AA8AF5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9D90FF] disabled:opacity-40 cursor-pointer"
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
