import { http, HttpResponse } from "msw";

/**
 * MSW Request Handlers — Deterministic AI API Mocks
 * Per TESTING.md §5: msw for fetch interception (Perplexity)
 * SDK mocks handled via jest.mock in individual test files
 */

// ─── Perplexity API (native fetch) ────────────────────────────────

const perplexityHandler = http.post(
  "https://api.perplexity.ai/chat/completions",
  () => {
    return HttpResponse.json({
      choices: [
        {
          message: {
            content:
              "## Market Research Summary\n\n" +
              "The target market shows strong demand for AI-powered orchestration tools. " +
              "Key competitors include traditional project management solutions. " +
              "Market size estimated at $2.4B by 2027.\n\n" +
              "### Key Findings\n" +
              "- Growing demand for no-code/low-code solutions\n" +
              "- 67% of startups use AI tools in their workflow\n" +
              "- Average time to MVP: 3-6 months\n",
          },
        },
      ],
    });
  }
);

// ─── Claude API (SDK — but the fetch transport can be intercepted) ─

const claudeConsolidationHandler = http.post(
  "https://api.anthropic.com/v1/messages",
  async ({ request }) => {
    const body = (await request.json()) as { system?: string };
    const systemPrompt = body?.system || "";

    // Return different responses based on system prompt content
    if (systemPrompt.includes("consolidate")) {
      return HttpResponse.json({
        content: [
          {
            type: "text",
            text:
              "## Consolidated Research\n\n" +
              "Based on multi-source analysis, the business idea has strong market potential. " +
              "The target audience is well-defined and the competitive landscape is navigable.",
          },
        ],
        usage: { input_tokens: 500, output_tokens: 200 },
      });
    }

    if (systemPrompt.includes("tech stack")) {
      return HttpResponse.json({
        content: [
          {
            type: "text",
            text: JSON.stringify({
              frontend: "Next.js",
              backend: "Node.js",
              database: "Supabase",
              hosting: "Vercel",
              reasoning: "Standard modern stack for rapid MVP development.",
            }),
          },
        ],
        usage: { input_tokens: 300, output_tokens: 150 },
      });
    }

    if (systemPrompt.includes("skills")) {
      return HttpResponse.json({
        content: [
          {
            type: "text",
            text: JSON.stringify([
              { skill_name: "React Development", description: "Frontend UI" },
              { skill_name: "API Design", description: "REST/GraphQL endpoints" },
              { skill_name: "Database Design", description: "Schema modeling" },
            ]),
          },
        ],
        usage: { input_tokens: 250, output_tokens: 100 },
      });
    }

    // Default: final output generation
    return HttpResponse.json({
      content: [
        {
          type: "text",
          text: "# Generated Output\n\nThis is a generated markdown output for testing.",
        },
      ],
      usage: { input_tokens: 400, output_tokens: 300 },
    });
  }
);

// ─── Gemini API (SDK fetch transport) ──────────────────────────────

const geminiHandler = http.post(
  "https://generativelanguage.googleapis.com/v1beta/models/*",
  () => {
    return HttpResponse.json({
      candidates: [
        {
          content: {
            parts: [
              {
                text:
                  "## Deep Research Analysis\n\n" +
                  "Comprehensive analysis of the business landscape reveals " +
                  "significant opportunities in the AI orchestration space.",
              },
            ],
          },
        },
      ],
    });
  }
);

export const handlers = [
  perplexityHandler,
  claudeConsolidationHandler,
  geminiHandler,
];
