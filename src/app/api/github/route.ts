import { NextRequest, NextResponse } from "next/server";
import { validateGitHubUsername } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username") || "";

  const validation = validateGitHubUsername(username);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "README-Studio-App",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const cleanUser = encodeURIComponent(username.trim());
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${cleanUser}`, { headers, next: { revalidate: 300 } }),
      fetch(
        `https://api.github.com/users/${cleanUser}/repos?sort=stars&direction=desc&per_page=6&type=owner`,
        { headers, next: { revalidate: 300 } }
      ),
    ]);

    if (userRes.status === 404) {
      return NextResponse.json(
        { error: `GitHub user "${username}" was not found.` },
        { status: 404 }
      );
    }

    if (userRes.status === 403) {
      return NextResponse.json(
        { error: "GitHub API rate limit reached. Try again later or configure GITHUB_TOKEN." },
        { status: 429 }
      );
    }

    if (!userRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch profile from GitHub API." },
        { status: userRes.status }
      );
    }

    const userData = await userRes.json();
    const reposData = reposRes.ok ? await reposRes.json() : [];

    return NextResponse.json({
      login: userData.login,
      name: userData.name,
      avatar_url: userData.avatar_url,
      bio: userData.bio,
      blog: userData.blog,
      location: userData.location,
      company: userData.company,
      twitter_username: userData.twitter_username,
      html_url: userData.html_url,
      public_repos: userData.public_repos,
      followers: userData.followers,
      following: userData.following,
      repos: Array.isArray(reposData)
        ? reposData.map((r) => ({
            name: r.name,
            description: r.description,
            html_url: r.html_url,
            stargazers_count: r.stargazers_count,
            language: r.language,
            forks_count: r.forks_count,
          }))
        : [],
    });
  } catch {
    return NextResponse.json(
      { error: "Network error while contacting GitHub API." },
      { status: 500 }
    );
  }
}
