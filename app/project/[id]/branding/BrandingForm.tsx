"use client";

import { useState } from "react";
import {
  saveBrandingProfile,
  generateBrandbookAction,
  generateAssetsAction,
} from "@/app/actions/branding";
import { GridButton } from "@/app/components/ui/GridButton";
import { ZenInput, ZenTextarea, ZenSelect } from "@/app/components/ui/ZenInput";
import { PageTransition } from "@/app/components/ui/PageTransition";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";
import ReactMarkdown from "react-markdown";

/**
 * Branding Form — Flynn.dude Style
 * Per USER_FLOWS.md Flow 2: Style definition + Brandbook + Asset generation
 */

interface BrandingFormProps {
  projectId: string;
  existingProfile: {
    brand_name: string | null;
    design_style: string | null;
    communication_style: string | null;
    brand_website: string | null;
    pomelli_brandbook_md: string | null;
  } | null;
  assets: {
    id: string;
    asset_type: string;
    firebase_url: string;
  }[];
}

export function BrandingForm({ projectId, existingProfile, assets }: BrandingFormProps) {
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async (formData: FormData) => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    formData.set("project_id", projectId);
    const result = await saveBrandingProfile(formData);
    if (result.error) setError(result.error);
    else setSuccess("Shipped. The Grid remembers this.");
    setSaving(false);
  };

  const handleBrandbook = async () => {
    setGenerating("brandbook");
    setError(null);
    const result = await generateBrandbookAction(projectId);
    if (result.error) setError(result.error);
    else setSuccess("Brandbook generated. The Grid has spoken.");
    setGenerating(null);
  };

  const handleAssets = async () => {
    setGenerating("assets");
    setError(null);
    const result = await generateAssetsAction(projectId);
    if (result.error) setError(result.error);
    else {
      setSuccess("Assets uploaded to Firebase. Architecture is philosophy made visible.");
      if (result.warnings) setError(result.warnings.join(", "));
    }
    setGenerating(null);
  };

  return (
    <PageTransition className="space-y-8">
      {/* Brand Definition */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <h3 className="heading-card mb-1">
          <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
          BRAND DEFINITION
        </h3>
        <p className="text-body text-muted mb-6">
          Define the visual identity. The Grid pours the concrete.
        </p>
        <form action={handleSave} className="space-y-4">
          <ZenInput
            name="brand_name"
            label="BRAND NAME"
            required
            defaultValue={existingProfile?.brand_name || ""}
            placeholder="What's the name?"
          />
          <ZenTextarea
            name="design_style"
            label="DESIGN STYLE"
            rows={3}
            defaultValue={existingProfile?.design_style || ""}
            placeholder="Describe the visual vibe..."
          />
          <ZenSelect
            name="communication_style"
            label="COMMUNICATION STYLE"
            defaultValue={existingProfile?.communication_style || ""}
            options={[
              { value: "", label: "Select a style..." },
              { value: "Professional", label: "Professional" },
              { value: "Casual", label: "Casual" },
              { value: "Technical", label: "Technical" },
              { value: "Playful", label: "Playful" },
              { value: "Luxury", label: "Luxury / Premium" },
            ]}
          />
          <ZenInput
            name="brand_website"
            label="BRAND WEBSITE (OPTIONAL)"
            type="url"
            defaultValue={existingProfile?.brand_website || ""}
            placeholder="https://example.com"
          />
          <GridButton type="submit" loading={saving} loadingText="THE GRID IS SAVING...">
            SAVE PROFILE
          </GridButton>
        </form>
      </div>

      {/* Generation Actions */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <h3 className="heading-card mb-4">
          <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
          GENERATION
        </h3>
        <div className="flex gap-3">
          <GridButton
            variant="secondary"
            onClick={handleBrandbook}
            loading={generating === "brandbook"}
            loadingText="CONSULTING THE AI..."
          >
            GENERATE BRANDBOOK
          </GridButton>
          <GridButton
            variant="secondary"
            onClick={handleAssets}
            loading={generating === "assets"}
            loadingText="THE GRID IS DESIGNING..."
          >
            GENERATE ASSETS
          </GridButton>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mt-4 p-3 border border-red-500/30 bg-red-500/5 rounded-md">
            <p className="text-body font-mono text-red-400">{error}</p>
          </div>
        )}
        {success && (
          <div className="mt-4 p-3 border border-code-green/30 bg-code-green/5 rounded-md">
            <p className="text-body font-mono text-code-green">{success}</p>
          </div>
        )}
      </div>

      {/* Brandbook Display */}
      {existingProfile?.pomelli_brandbook_md && (
        <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
          <h3 className="heading-card mb-4">
            <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
            BRANDBOOK
          </h3>
          <div className="prose-zen">
            <ReactMarkdown>{existingProfile.pomelli_brandbook_md}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Assets Grid */}
      {assets.length > 0 && (
        <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
          <h3 className="heading-card mb-4">
            <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
            GENERATED ASSETS
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="bg-void border-circuit rounded-md p-4 text-center"
              >
                <p className="text-label text-flynn uppercase mb-2">
                  {asset.asset_type}
                </p>
                <p className="text-label text-muted/40 truncate">
                  {asset.firebase_url}
                </p>
              </div>
            ))}
          </div>
          <PearlOfWisdom quote="Architecture is philosophy made visible." />
        </div>
      )}
    </PageTransition>
  );
}
