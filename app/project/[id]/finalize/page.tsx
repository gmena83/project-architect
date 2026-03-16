import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById } from "@/lib/db/queries/projects";
import { getOutputs } from "@/lib/db/queries/final-outputs";
import { FinalizePanel } from "./FinalizePanel";

/**
 * Step 5: Finalization — Flynn.dude
 */

export default async function FinalizePage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  const outputs = await getOutputs(params.id);

  return (
    <div>
      <h1 className="heading-section mb-1">
        <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
        FINALIZE & OUTPUT
      </h1>
      <p className="text-body text-muted mb-8">
        Compile the blueprint, preview outputs, and download the package.
      </p>

      <FinalizePanel
        projectId={params.id}
        projectName={project.name}
        outputs={outputs.map((o) => ({
          id: o.id,
          file_type: o.file_type,
          content_md: o.content_md,
        }))}
      />
    </div>
  );
}
