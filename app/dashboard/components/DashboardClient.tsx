"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { initializeProject, deleteProjectAction } from "@/app/actions/projects";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { GridButton } from "@/app/components/ui/GridButton";
import { ZenInput, ZenToggle } from "@/app/components/ui/ZenInput";
import {
  StaggerContainer,
  StaggerItem,
} from "@/app/components/ui/PageTransition";
import type { ProjectStatus } from "@/lib/db/queries/projects";

/**
 * Dashboard Client Components — Flynn.dude Style
 * Per UI.md §4: 3-column grid, circuit borders, staggered list animation
 */

// ─── Filter Bar ────────────────────────────────────────────────────

const FILTERS = [
  "all",
  "draft",
  "researching",
  "branding",
  "architecting",
  "completed",
] as const;

function FilterBar({
  active,
  onChange,
}: {
  active: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="flex gap-1 bg-void rounded-md p-1 mb-8">
      {FILTERS.map((f) => (
        <button
          key={f}
          onClick={() => onChange(f)}
          className={`px-3 py-1.5 text-label uppercase font-display font-bold rounded transition-all duration-200 ${
            active === f
              ? "bg-flynn/10 text-flynn border border-flynn/30"
              : "text-muted hover:text-beam border border-transparent"
          }`}
        >
          {f}
        </button>
      ))}
    </div>
  );
}

// ─── Project Card ──────────────────────────────────────────────────

interface Project {
  id: string;
  name: string;
  client_name: string | null;
  status: ProjectStatus;
  updated_at: string;
}

function ProjectCard({ project }: { project: Project }) {
  const router = useRouter();

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      onClick={() => router.push(`/project/${project.id}`)}
      className="group bg-grid-dark border-circuit rounded-lg p-6 cursor-pointer hover:border-flynn/30 transition-colors"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="heading-card group-hover:text-flynn transition-colors">
          {project.name}
        </h3>
        <div className="flex items-center gap-2">
          <StatusBadge status={project.status} />
          <DeleteButton projectId={project.id} />
        </div>
      </div>

      {project.client_name && (
        <p className="text-body text-muted mb-2">{project.client_name}</p>
      )}

      <p className="text-label text-muted/60">
        Updated: {new Date(project.updated_at).toLocaleString()}
      </p>
    </motion.div>
  );
}

// ─── Delete Button ─────────────────────────────────────────────────

function DeleteButton({ projectId }: { projectId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirming) {
      setConfirming(true);
      return;
    }

    setDeleting(true);
    const result = await deleteProjectAction(projectId);
    if (result.error) {
      alert(result.error);
    }
    setDeleting(false);
    setConfirming(false);
  };

  return (
    <button
      onClick={handleDelete}
      onBlur={() => setConfirming(false)}
      disabled={deleting}
      className={`px-2 py-1 text-label uppercase font-display font-bold rounded border transition-all duration-200 ${
        confirming
          ? "border-red-500/50 text-red-400 bg-red-500/5"
          : "border-circuit text-muted/40 hover:border-red-500/30 hover:text-red-400"
      }`}
    >
      {deleting ? "..." : confirming ? "CONFIRM?" : "×"}
    </button>
  );
}

// ─── Project List ──────────────────────────────────────────────────

export function ProjectList({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<string>("all");

  const filteredProjects =
    filter === "all" ? projects : projects.filter((p) => p.status === filter);

  return (
    <div>
      <FilterBar active={filter} onChange={setFilter} />

      {filteredProjects.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-block border border-dashed border-circuit rounded-lg p-8">
            <p className="text-body text-muted">Nothing here yet.</p>
            <p className="text-label text-muted/60 mt-2">
              Every Grid master started with a blank screen.
            </p>
          </div>
        </div>
      ) : (
        <StaggerContainer className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <StaggerItem key={project.id}>
              <ProjectCard project={project} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
}

// ─── New Project Form ──────────────────────────────────────────────

export function NewProjectForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    setError(null);

    const result = await initializeProject(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.success && result.projectId) {
      router.push(`/project/${result.projectId}`);
    }

    setLoading(false);
    setOpen(false);
  };

  if (!open) {
    return (
      <GridButton onClick={() => setOpen(true)}>
        + INITIALIZE PROJECT
      </GridButton>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-grid-dark border-circuit rounded-lg p-6 max-w-md"
    >
      <h3 className="heading-card mb-4">
        <span className="text-muted font-mono text-sm mr-2">{"//"} </span>
        NEW PROJECT
      </h3>
      <form action={handleSubmit} className="space-y-4">
        <ZenInput
          name="name"
          label="PROJECT NAME"
          required
          placeholder="Describe your project"
        />
        <div>
          <label htmlFor="language" className="text-label block mb-1.5">
            PRIMARY LANGUAGE
          </label>
          <select
            name="language"
            id="language"
            defaultValue="English"
            className="w-full px-3 py-2.5 bg-grid-dark border border-circuit rounded-md text-beam text-body font-mono focus:outline-none focus:border-flynn focus:ring-1 focus:ring-flynn/40 transition-colors duration-200"
          >
            <option value="English">English</option>
            <option value="Spanish">Spanish</option>
          </select>
        </div>
        <ZenToggle
          name="is_client_project"
          label="PROJECT FOR CLIENT"
          defaultChecked={false}
        />
        <ZenInput
          name="client_name"
          label="CLIENT NAME"
          placeholder="Optional"
        />
        {error && <p className="text-label text-red-400">{error}</p>}
        <div className="flex gap-2">
          <GridButton type="submit" loading={loading} loadingText="BUILDING...">
            CREATE PROJECT
          </GridButton>
          <GridButton
            type="button"
            variant="secondary"
            onClick={() => {
              setOpen(false);
              setError(null);
            }}
          >
            CANCEL
          </GridButton>
        </div>
      </form>
    </motion.div>
  );
}
