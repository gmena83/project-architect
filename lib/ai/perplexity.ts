import { fetchWithRetry, ApiError } from "@/lib/ai/fetch-utils";
import { env } from "@/lib/config/env";

/**
 * Perplexity API Client (Server-Side Only)
 * Per TECH_STACK.md: Uses native fetch, NOT a wrapper library
 * Per TECH_STACK.md: Base URL: https://api.perplexity.ai/chat/completions
 * Per SKILLS.md: Server-side only, never expose API keys to client
 */

const PERPLEXITY_API_URL = "https://api.perplexity.ai/chat/completions";

export interface PerplexityResearchResult {
  raw_data: Record<string, unknown>;
  summary_md: string;
}

/**
 * Execute market research via Perplexity API
 * @param query - Research query based on business idea
 * @returns Raw API response + extracted summary markdown
 */
export async function executePerplexityResearch(
  query: string
): Promise<PerplexityResearchResult> {
  const systemPrompt = `You are a market research analyst. Analyze the following business idea and provide:
1. Market size and growth potential
2. Key competitors and their positioning
3. Target audience demographics and behaviors
4. Industry trends and opportunities
5. Potential challenges and risks

Format your response in clean Markdown with headers for each section.`;

  const body = JSON.stringify({
    model: "sonar",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: query },
    ],
    max_tokens: 4096,
  });

  const response = await fetchWithRetry(
    PERPLEXITY_API_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.PERPLEXITY_API_KEY}`,
      },
      body,
    },
    { maxRetries: 3, timeoutMs: 30000 }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new ApiError(response.status, response.statusText, errorBody);
  }

  const rawData = await response.json();

  // Extract the summary from the response
  const summaryMd =
    rawData?.choices?.[0]?.message?.content ||
    "No research data returned from Perplexity.";

  return {
    raw_data: rawData,
    summary_md: summaryMd,
  };
}
