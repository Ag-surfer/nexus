import { NextResponse } from "next/server";
import { researchConcept, fetchGitHubReadme, fetchWebPage } from "@/services/knowledge/crawler";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { concept, domain, url, owner, repo } = body as {
      concept?: string;
      domain?: string;
      url?: string;
      owner?: string;
      repo?: string;
    };

    // Fetch a specific URL
    if (url) {
      const result = await fetchWebPage(url);
      return NextResponse.json({ result });
    }

    // Fetch a GitHub README
    if (owner && repo) {
      const result = await fetchGitHubReadme(owner, repo);
      return NextResponse.json({ result });
    }

    // Research a concept
    if (concept) {
      const result = await researchConcept(concept, domain);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Provide concept, url, or owner+repo" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
