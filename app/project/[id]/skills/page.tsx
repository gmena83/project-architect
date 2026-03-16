import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById } from "@/lib/db/queries/projects";
import { getSkills } from "@/lib/db/queries/skills";
import { SkillsEditor } from "./SkillsEditor";

/**
 * Step 4: Skill Definition — Flynn.dude
 */

export default async function SkillsPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  const skills = await getSkills(params.id);

  return (
    <div>
      <h1 className="heading-section mb-1">
        <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
        SKILL DEFINITION
      </h1>
      <p className="text-body text-muted mb-8">
        Define the capabilities the Grid workspace needs.
      </p>

      <SkillsEditor
        projectId={params.id}
        skills={skills.map((s) => ({
          id: s.id,
          skill_name: s.skill_name,
          description: s.description,
        }))}
      />
    </div>
  );
}
