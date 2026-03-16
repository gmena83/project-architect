import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById } from "@/lib/db/queries/projects";
import { getBrandingProfile } from "@/lib/db/queries/branding-profiles";
import { getAssetsByProfile } from "@/lib/db/queries/branding-assets";
import { BrandingForm } from "./BrandingForm";

/**
 * Step 2: Branding — Flynn.dude
 */

export default async function BrandingPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  const profile = await getBrandingProfile(params.id);
  const assets = profile ? await getAssetsByProfile(profile.id) : [];

  return (
    <div>
      <h1 className="heading-section mb-1">
        <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
        BRANDING & ASSETS
      </h1>
      <p className="text-body text-muted mb-8">
        Define the visual identity and generate branding assets.
      </p>

      <BrandingForm
        projectId={params.id}
        existingProfile={
          profile
            ? {
                brand_name: profile.brand_name,
                design_style: profile.design_style,
                communication_style: profile.communication_style,
                brand_website: profile.brand_website,
                pomelli_brandbook_md: profile.pomelli_brandbook_md,
              }
            : null
        }
        assets={assets.map((a) => ({
          id: a.id,
          asset_type: a.asset_type,
          firebase_url: a.firebase_url,
        }))}
      />
    </div>
  );
}
