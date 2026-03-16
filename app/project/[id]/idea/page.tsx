import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById } from "@/lib/db/queries/projects";
import { getBusinessIdea } from "@/lib/db/queries/business-ideas";
import { getResearchByProject } from "@/lib/db/queries/market-research";
import { IdeaForm } from "./IdeaForm";

/**
 * Step 1: Idea Ingestion & Research — Flynn.dude
 */

export default async function IdeaPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  const [businessIdea, researchEntries] = await Promise.all([
    getBusinessIdea(params.id),
    getResearchByProject(params.id),
  ]);

  return (
    <div>
      <h1 className="heading-section mb-1">
        <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
        IDEA & RESEARCH
      </h1>
      <p className="text-body text-muted mb-8">
        Describe the business idea, upload supporting docs, then let the Grid research.
      </p>

      <IdeaForm
        projectId={params.id}
        existingIdea={
          businessIdea
            ? {
                problem_statement: businessIdea.problem_statement,
                target_audience: businessIdea.target_audience,
                proposed_solution: businessIdea.proposed_solution,
                key_differentiator: businessIdea.key_differentiator,
                description_example: businessIdea.description_example,
                claude_consolidation_md: businessIdea.claude_consolidation_md,
              }
            : null
        }
        researchEntries={researchEntries.map((r) => ({
          id: r.id,
          source_type: r.source_type,
          summary_md: r.summary_md,
          created_at: r.created_at,
        }))}
      />
    </div>
  );
}
