import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "@/lib/config/env";

/**
 * Gemini API Client (Server-Side Only)
 * Per TECH_STACK.md: Uses @google/generative-ai SDK
 * Per SKILLS.md: Server-side only, never expose API keys to client
 */

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

export interface GeminiResearchResult {
  raw_data: Record<string, unknown>;
  summary_md: string;
}

/**
 * Execute deep research via Gemini API
 * @param query - Research query based on business idea
 * @returns Raw API response + extracted summary markdown
 */
export async function executeGeminiResearch(
  query: string
): Promise<GeminiResearchResult> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const prompt = `You are a technology and business research analyst. Analyze the following business idea and provide deep research:

${query}

Cover the following areas in your analysis:
1. **Technology Landscape**: Current technologies that could support this idea
2. **Market Validation**: Evidence of market demand and similar successful ventures
3. **Technical Feasibility**: Assessment of technical complexity and required expertise
4. **Competitive Analysis**: Key players in adjacent spaces
5. **Growth Strategy**: Potential paths to scale

Format your response in clean Markdown with headers for each section. Be specific and data-driven where possible.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    return {
      raw_data: {
        model: "gemini-2.0-flash",
        candidates: response.candidates,
        usage: response.usageMetadata,
      },
      summary_md: text || "No research data returned from Gemini.",
    };
  } catch (error) {
    // Re-throw with more context for error handling
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Gemini API error: ${message}`);
  }
}
