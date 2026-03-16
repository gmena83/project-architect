import Anthropic from "@anthropic-ai/sdk";
import { env } from "@/lib/config/env";
import { validateBrandVoice } from "@/lib/brand/lexicon";
import type { BusinessIdea } from "@/lib/db/queries/business-ideas";
import type { MarketResearch } from "@/lib/db/queries/market-research";
import type { TechStack } from "@/lib/db/queries/tech-stacks";
import type { ProjectIntegration } from "@/lib/db/queries/integrations";

/**
 * Claude API Client (Server-Side Only)
 * Per TECH_STACK.md: Uses @anthropic-ai/sdk (mandatory)
 * Per SKILLS.md: The "Orchestration Brain" for reasoning and consolidation
 * Per SKILLS.md: Lexicon enforcement on all outputs before persistence
 */

const anthropic = new Anthropic({
  apiKey: env.ANTHROPIC_API_KEY,
});

const CLAUDE_MODEL = "claude-sonnet-4-20250514";

/**
 * Consolidate research from multiple sources into a coherent analysis
 * Per USER_FLOWS.md: Aggregates market_research + business_ideas into claude_consolidation_md
 */
export async function consolidateResearch(
  businessIdea: BusinessIdea,
  researchEntries: MarketResearch[]
): Promise<string> {
  const researchContext = researchEntries
    .map(
      (r) =>
        `### Source: ${r.source_type.toUpperCase()}\n${r.summary_md || "No summary available."}`
    )
    .join("\n\n---\n\n");

  const prompt = `You are a business strategist and technical architect. You have received the following raw business idea and market research from multiple sources.

## Business Idea
- **Problem Statement**: ${businessIdea.problem_statement || "Not provided"}
- **Target Audience**: ${businessIdea.target_audience || "Not provided"}

## Market Research
${researchContext}

---

## Your Task
Consolidate all the above research into a single, coherent analysis document. Structure it as follows:

1. **Executive Summary** — 2-3 sentence overview of the opportunity
2. **Problem-Solution Fit** — How well does the idea address real market pain?
3. **Market Opportunity** — Size, growth, timing
4. **Competitive Landscape** — Key players, gaps, differentiation angles
5. **Target Audience Profile** — Refined demographics, behaviors, needs
6. **Technical Considerations** — Key technology decisions and trade-offs
7. **Risk Assessment** — Top 3 risks with mitigation strategies
8. **Recommended Next Steps** — Actionable items for moving forward

Write in a pragmatic, technically precise tone. Avoid hype words like "revolutionary", "disruptive", or "game-changer". Be honest about limitations and risks. Format in clean Markdown.`;

  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected Claude response format");
  }

  // Validate output against brand voice before returning
  const violations = validateBrandVoice(content.text);
  if (violations.length > 0) {
    console.warn("Brand voice violations in Claude output:", violations);
    // Still return the output but log violations — next iteration can filter
  }

  return content.text;
}

/**
 * Recommend a tech stack based on the consolidated business idea
 * Per USER_FLOWS.md Flow 3: AI-recommended tech stack
 */
export async function recommendTechStack(
  consolidationMd: string
): Promise<{
  frontend: string;
  backend: string;
  database: string;
  hosting: string;
  reasoning: string;
}> {
  const prompt = `Based on the following business analysis, recommend a technology stack for building an MVP.

${consolidationMd}

Respond in the following JSON format ONLY (no additional text):
{
  "frontend": "framework name (e.g., Next.js, React, Vue)",
  "backend": "framework name (e.g., Node.js, Python/FastAPI, Go)",
  "database": "database name (e.g., Supabase, PlanetScale, MongoDB)",
  "hosting": "hosting platform (e.g., Vercel, Railway, AWS)",
  "reasoning": "Brief 2-3 sentence explanation of why this stack fits"
}`;

  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected Claude response format");
  }

  try {
    // Extract JSON from the response (handle markdown code blocks)
    let jsonText = content.text.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }
    return JSON.parse(jsonText);
  } catch {
    throw new Error(
      `Failed to parse Claude tech stack recommendation: ${content.text}`
    );
  }
}

/**
 * Auto-suggest skills based on tech stack and integrations
 * Per USER_FLOWS.md Flow 4: System auto-suggests required skills
 */
export async function suggestSkills(
  techStack: TechStack,
  integrations: ProjectIntegration[]
): Promise<{ skill_name: string; description: string }[]> {
  const integrationList = integrations
    .map((i) => `- ${i.integration_name}: ${i.use_case_description || "No description"}`)
    .join("\n");

  const prompt = `Based on the following technology stack and integrations, suggest the required development skills and operational capabilities for building this MVP.

## Tech Stack
- Frontend: ${techStack.frontend || "Not specified"}
- Backend: ${techStack.backend || "Not specified"}
- Database: ${techStack.database || "Not specified"}
- Hosting: ${techStack.hosting || "Not specified"}

## Integrations
${integrationList || "None selected"}

Respond with a JSON array ONLY (no additional text):
[
  { "skill_name": "Skill Name", "description": "Why this skill is needed for this specific project" }
]

Include 5-10 skills covering: core development, deployment, API integrations, testing, and any specialized capabilities.`;

  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected Claude response format");
  }

  try {
    let jsonText = content.text.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }
    return JSON.parse(jsonText);
  } catch {
    throw new Error(
      `Failed to parse Claude skills suggestion: ${content.text}`
    );
  }
}

/**
 * Generate final Markdown output files for the Antigravity IDE
 * Per orchestration_files.md: Generate all 14 architecture files
 * Per USER_FLOWS.md Flow 5: Aggregate all project data and generate structured Markdown
 */
export async function generateFinalOutputs(
  projectData: {
    projectName: string;
    projectLanguage: string;
    businessIdea: BusinessIdea;
    brandingProfile: { brand_name: string | null; design_style: string | null; communication_style: string | null; brand_website: string | null; pomelli_brandbook_md: string | null } | null;
    techStack: TechStack;
    integrations: ProjectIntegration[];
    skills: { skill_name: string; description: string | null }[];
  }
): Promise<Record<string, string>> {
  const prompt = `You are generating structured Markdown architecture files for the "Antigravity IDE" — a development environment that uses markdown files as the "Sheet Music" to orchestrate AI agents during the build phase.

IMPORTANT: Generate all content in ${projectData.projectLanguage}.

## Project: ${projectData.projectName}

### Business Context
- **Problem Statement**: ${projectData.businessIdea.problem_statement || "Not provided"}
- **Target Audience**: ${projectData.businessIdea.target_audience || "Not provided"}
- **Proposed Solution**: ${projectData.businessIdea.proposed_solution || "Not provided"}
- **Key Differentiator**: ${projectData.businessIdea.key_differentiator || "Not provided"}

### Claude Consolidation (Research Summary)
${projectData.businessIdea.claude_consolidation_md || "No consolidation available"}

### Branding
- **Brand Name**: ${projectData.brandingProfile?.brand_name || "Not specified"}
- **Design Style**: ${projectData.brandingProfile?.design_style || "Not specified"}
- **Communication Style**: ${projectData.brandingProfile?.communication_style || "Not specified"}
- **Brand Website**: ${projectData.brandingProfile?.brand_website || "Not provided"}
- **Brandbook**: ${projectData.brandingProfile?.pomelli_brandbook_md ? "Available (see below)" : "Not generated"}
${projectData.brandingProfile?.pomelli_brandbook_md ? `\n#### Brandbook Content\n${projectData.brandingProfile.pomelli_brandbook_md}` : ""}

### Tech Stack
- Frontend: ${projectData.techStack.frontend || "Not specified"}
- Backend: ${projectData.techStack.backend || "Not specified"}
- Database: ${projectData.techStack.database || "Not specified"}
- Hosting: ${projectData.techStack.hosting || "Not specified"}

### Timeline & Scope
${projectData.techStack.timeline_scope || "Not specified"}

### Data Privacy & Security Requirements
${projectData.techStack.privacy_requirements || "None specified"}

### Integrations
${projectData.integrations.map((i) => "- " + i.integration_name + ": " + (i.use_case_description || "")).join("\n") || "None"}

### Skills
${projectData.skills.map((s) => "- " + s.skill_name + ": " + (s.description || "")).join("\n") || "None"}

---

Generate the following **14 Markdown files** as a JSON object. Each value should be the full Markdown content with YAML frontmatter (using gray-matter format). Use a pragmatic, precise tone. No hype words like "revolutionary", "disruptive", or "game-changer".

1. **AGENTS** — Define the specialized AI agent personas required for the build. Detail their exact roles, model allocations, read/write permissions, and handoff protocols. Acts as the Orchestration Manifest.

2. **BRAND_VOICE** — Comprehensive brand identity document. Define tone of voice for copywriting, color palettes, typographic scales, and communication style. All subsequent frontend code and copy must adhere to this.

3. **CONSTRAINTS** — Rigid boundary conditions, limitations, and "Do Nots" for the project. Timeline constraints, scope limits, technology restrictions. Acts as a firewall against scope creep and hallucinations.

4. **DATA_MODEL** — Database schemas, Entity-Relationship diagrams (in Mermaid), JSON data structures, and state models. Single source of truth for data structure preventing mismatched API contracts.

5. **GOVERNANCE** — Rules for code reviews, repository management, secrets handling, deployment compliance, and security standards. Ensures the codebase is safe, auditable, and production-ready.

6. **MISSION** — High-level project manifesto. Aligns all AI logic and feature development to primary business objectives and desired user outcomes. The project's North Star.

7. **NEXT_STEPS** — Immediate, actionable checklist. Tells the orchestration system exactly which code or infrastructure tasks to execute first to begin the MVP build phase.

8. **RESEARCH_REPORT** — Grounded research context from market analysis, competitor landscape, domain expertise. Provides AI agents with verified, real-world context rather than generic training data.

9. **ROADMAP** — Development phases, milestones, and iterative feature roll-outs. Guides agents on strict sequence of feature development, prioritizing core functionality over nice-to-haves.

10. **SKILLS** — Precise technical paradigms, SDK patterns, and coding conventions required. Preemptively loads AI Code Generators with correct patterns (e.g., App Router vs Pages Router rules).

11. **TECH_STACK** — Formalized technology selections with connection architecture. Rigid, immutable technical blueprint restricting agents from arbitrarily changing frameworks mid-sprint.

12. **TESTING** — Comprehensive QA strategy: unit testing, E2E UI testing, security scanning protocols. Defines automated validation standards code must pass before features are considered complete.

13. **UI** — Screen layouts, atomic component hierarchies, and interactive states. Instructs frontend agents on exactly how to implement visual interfaces and layout structures.

14. **USER_FLOWS** — Step-by-step user journeys (Authentication, Core Action, Checkout, etc.). Dictates behavioral logic and navigation routing ensuring every feature maps to solving the core problem.

Respond with a JSON object ONLY (no additional text outside the JSON):
{
  "AGENTS": "---\\ntitle: Agents\\n---\\n# Content...",
  "BRAND_VOICE": "---\\ntitle: Brand Voice\\n---\\n# Content...",
  "CONSTRAINTS": "---\\ntitle: Constraints\\n---\\n# Content...",
  "DATA_MODEL": "---\\ntitle: Data Model\\n---\\n# Content...",
  "GOVERNANCE": "---\\ntitle: Governance\\n---\\n# Content...",
  "MISSION": "---\\ntitle: Mission\\n---\\n# Content...",
  "NEXT_STEPS": "---\\ntitle: Next Steps\\n---\\n# Content...",
  "RESEARCH_REPORT": "---\\ntitle: Research Report\\n---\\n# Content...",
  "ROADMAP": "---\\ntitle: Roadmap\\n---\\n# Content...",
  "SKILLS": "---\\ntitle: Skills\\n---\\n# Content...",
  "TECH_STACK": "---\\ntitle: Tech Stack\\n---\\n# Content...",
  "TESTING": "---\\ntitle: Testing\\n---\\n# Content...",
  "UI": "---\\ntitle: UI\\n---\\n# Content...",
  "USER_FLOWS": "---\\ntitle: User Flows\\n---\\n# Content..."
}`;

  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 16384,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected Claude response format");
  }

  try {
    let jsonText = content.text.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }
    const outputs = JSON.parse(jsonText);

    // Validate all outputs against brand voice
    for (const [key, value] of Object.entries(outputs)) {
      if (typeof value === "string") {
        const violations = validateBrandVoice(value);
        if (violations.length > 0) {
          console.warn(`Brand voice violations in ${key}:`, violations);
        }
      }
    }

    return outputs;
  } catch {
    throw new Error(
      `Failed to parse Claude final outputs: ${content.text.substring(0, 200)}`
    );
  }
}
