import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import Link from "next/link";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";

/**
 * Home Page — Flynn.dude Landing
 * Redirects authenticated users to dashboard
 * Shows Tech Zen landing for unauthenticated users
 */

export default async function Home() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-grid px-4">
      <div className="text-center max-w-xl">
        <h1 className="heading-hero mb-4">
          <span className="text-flynn">PROJECT</span>
          <br />
          ARCHITECT
        </h1>
        <p className="text-body text-muted mb-8 max-w-md mx-auto">
          Single-player orchestration hub. Describe the problem, upload the
          context, and the Grid builds the architecture.
        </p>
        <Link
          href="/login"
          className="inline-block px-8 py-3 bg-flynn text-void font-display font-bold text-xs uppercase tracking-wider rounded-md hover:shadow-glow transition-all"
        >
          ENTER THE GRID
        </Link>

        <PearlOfWisdom
          quote="That's just, like, your prompt, man."
          className="mt-12"
        />
      </div>
    </div>
  );
}
