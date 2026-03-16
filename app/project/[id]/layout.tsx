import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById, type ProjectStatus } from "@/lib/db/queries/projects";
import { StatusBadge } from "@/app/components/ui/StatusBadge";

/**
 * Project Detail Layout — Flynn.dude Sidebar
 * Per UI.md §4: Glassmorphism sidebar, circuit borders, Orbitron step labels
 */

const STEPS: { key: string; label: string; href: string }[] = [
  { key: "idea", label: "01 — IDEA & RESEARCH", href: "idea" },
  { key: "branding", label: "02 — BRANDING", href: "branding" },
  { key: "architecture", label: "03 — ARCHITECTURE", href: "architecture" },
  { key: "skills", label: "04 — SKILLS", href: "skills" },
  { key: "finalize", label: "05 — FINALIZE", href: "finalize" },
];

const STATUS_ORDER: ProjectStatus[] = [
  "draft",
  "researching",
  "branding",
  "architecting",
  "completed",
];

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  const statusIndex = STATUS_ORDER.indexOf(project.status);

  return (
    <div className="min-h-screen bg-grid flex">
      {/* Sidebar — Glassmorphism */}
      <aside className="w-64 glass border-r border-circuit p-5 flex flex-col sticky top-0 h-screen">
        <Link
          href="/dashboard"
          className="text-label text-muted hover:text-flynn transition-colors mb-6 block"
        >
          ← DASHBOARD
        </Link>

        <div className="mb-8">
          <h2 className="font-display font-bold text-lg text-beam uppercase tracking-wider truncate">
            {project.name}
          </h2>
          {project.client_name && (
            <p className="text-body text-muted mt-0.5">{project.client_name}</p>
          )}
          <StatusBadge status={project.status} className="mt-2" />
        </div>

        <nav className="space-y-1 flex-1">
          {STEPS.map((step, index) => {
            const isAccessible = index <= statusIndex + 1;
            const isCurrent = index === statusIndex;
            return (
              <Link
                key={step.key}
                href={isAccessible ? `/project/${params.id}/${step.href}` : "#"}
                className={`block px-3 py-2.5 rounded-md text-label uppercase font-display transition-all duration-200 ${
                  isCurrent
                    ? "bg-flynn/10 text-flynn border border-flynn/20"
                    : isAccessible
                      ? "text-muted hover:bg-grid-dark hover:text-flynn border border-transparent"
                      : "text-muted/30 cursor-not-allowed pointer-events-none border border-transparent"
                }`}
              >
                {step.label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-circuit">
          <p className="text-label text-muted/40">
            ID: {project.id.slice(0, 8)}
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-4xl">
        {children}
      </main>
    </div>
  );
}
