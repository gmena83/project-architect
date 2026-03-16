import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getUserProjects, getProjectStats } from "@/lib/db/queries/projects";
import { signOut } from "@/app/actions/auth";
import { ProjectList, NewProjectForm } from "./components/DashboardClient";
import { CustomCursor } from "@/app/components/ui/CustomCursor";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";

/**
 * Dashboard Page — Flynn.dude / Tech Zen
 * Per UI.md §4: Grid background, sticky glassmorphism nav, 3-column project grid
 * Per ROADMAP.md 3.1: Sortable by updated_at, filterable by status
 */

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [projects, stats] = await Promise.all([
    getUserProjects(),
    getProjectStats(user.id),
  ]);

  const totalProjects = Object.values(stats).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-grid">
      <CustomCursor />

      {/* Sticky Nav — Glassmorphism */}
      <nav className="sticky top-0 z-40 glass border-b border-circuit">
        <div className="max-w-container mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="font-display font-bold text-lg uppercase tracking-wider">
              <span className="text-flynn">PROJECT</span>{" "}
              <span className="text-beam">ARCHITECT</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-label text-muted">{user.email}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="px-4 py-2 text-label uppercase font-display font-bold text-muted border border-circuit rounded-md hover:border-flynn/40 hover:text-flynn transition-colors"
              >
                SIGN OUT
              </button>
            </form>
          </div>
        </div>
      </nav>

      <div className="max-w-container mx-auto px-6 py-16">
        {/* Stats Bar */}
        <div className="grid grid-cols-5 gap-3 mb-10">
          {(Object.entries(stats) as [string, number][]).map(
            ([status, count]) => (
              <div
                key={status}
                className="bg-grid-dark border-circuit rounded-lg p-4 text-center"
              >
                <p className="font-display font-bold text-2xl text-beam">
                  {count}
                </p>
                <p className="text-label text-muted uppercase mt-1">
                  {status}
                </p>
              </div>
            )
          )}
        </div>

        {/* Section Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="heading-section">
              <span className="text-muted font-mono text-sm mr-2">{"//"}  </span>
              PROJECTS
            </h2>
            <p className="text-body text-muted mt-1">
              {totalProjects} project{totalProjects !== 1 ? "s" : ""} in the Grid
            </p>
          </div>
          <NewProjectForm />
        </div>

        {/* Project List */}
        <ProjectList projects={projects} />

        {/* Pearl */}
        {totalProjects === 0 && (
          <PearlOfWisdom
            quote="Every Grid master started with a blank screen."
            className="mt-8"
          />
        )}
      </div>
    </div>
  );
}
