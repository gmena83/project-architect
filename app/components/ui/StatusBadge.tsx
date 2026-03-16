import { clsx } from "clsx";
import type { ProjectStatus } from "@/lib/db/queries/projects";

/**
 * StatusBadge — Flynn.dude Status Indicator
 * Per UI.md §5: JetBrains Mono 400, 0.58rem, ALL CAPS, dynamic borders
 * Per UI.md: Draft/Researching=muted, Architecting/Branding=flynn, Completed=code-green
 */

const STATUS_STYLES: Record<ProjectStatus, string> = {
  draft: "border-muted/40 text-muted",
  researching: "border-muted/40 text-muted",
  branding: "border-flynn/40 text-flynn",
  architecting: "border-flynn/40 text-flynn",
  completed: "border-code-green/40 text-code-green",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5",
        "font-mono text-label uppercase",
        "border rounded-full",
        STATUS_STYLES[status] || "border-muted/40 text-muted",
        className
      )}
    >
      {status}
    </span>
  );
}
