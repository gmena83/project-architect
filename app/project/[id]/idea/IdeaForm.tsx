"use client";

import { useState } from "react";
import { saveBusinessIdea, executeResearch } from "@/app/actions/ideas";
import { GridButton } from "@/app/components/ui/GridButton";
import { ZenTextarea, ZenFileInput } from "@/app/components/ui/ZenInput";
import { PageTransition } from "@/app/components/ui/PageTransition";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";
import ReactMarkdown from "react-markdown";

/**
 * Idea Form — Flynn.dude Style
 * Per USER_FLOWS.md Flow 1: Text input + file upload + research execution
 */

interface IdeaFormProps {
  projectId: string;
  existingIdea: {
    problem_statement: string | null;
    target_audience: string | null;
    proposed_solution: string | null;
    key_differentiator: string | null;
    description_example: string | null;
    claude_consolidation_md: string | null;
  } | null;
  researchEntries: {
    id: string;
    source_type: string;
    summary_md: string | null;
    created_at: string;
  }[];
}

export function IdeaForm({ projectId, existingIdea, researchEntries }: IdeaFormProps) {
  const [saving, setSaving] = useState(false);
  const [researching, setResearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async (formData: FormData) => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    formData.set("project_id", projectId);
    const result = await saveBusinessIdea(formData);
    if (result.error) setError(result.error);
    else setSuccess("Shipped. The Grid remembers this.");
    setSaving(false);
  };

  const handleResearch = async () => {
    setResearching(true);
    setError(null);
    setWarnings([]);
    setSuccess(null);
    const result = await executeResearch(projectId);
    if (result.error) setError(result.error);
    else {
      setSuccess("Research complete. The Grid has analyzed the data.");
      if (result.warnings) setWarnings(result.warnings);
    }
    setResearching(false);
  };

  return (
    <PageTransition className="space-y-8">
      {/* Business Idea Form */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <h3 className="heading-card mb-1">
          <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
          BUSINESS IDEA
        </h3>
        <p className="text-body text-muted mb-6">
          Describe the problem. The Grid will build the solution.
        </p>
        <form action={handleSave} className="space-y-4">
          <ZenTextarea
            name="problem_statement"
            label="PROBLEM STATEMENT"
            rows={4}
            defaultValue={existingIdea?.problem_statement || ""}
            placeholder="What pain point does this solve?"
          />
          <ZenTextarea
            name="target_audience"
            label="TARGET AUDIENCE"
            rows={3}
            defaultValue={existingIdea?.target_audience || ""}
            placeholder="Who exactly is feeling this pain?"
          />
          <ZenTextarea
            name="proposed_solution"
            label="PROPOSED SOLUTION"
            rows={4}
            defaultValue={existingIdea?.proposed_solution || ""}
            placeholder="How will this solution address the problem?"
          />
          <ZenTextarea
            name="key_differentiator"
            label="KEY DIFFERENTIATOR"
            rows={3}
            defaultValue={existingIdea?.key_differentiator || ""}
            placeholder="What makes this different from existing solutions?"
          />
          <ZenTextarea
            name="description_example"
            label="DESCRIPTION WITH EXAMPLE"
            rows={2}
            defaultValue={existingIdea?.description_example || ""}
            placeholder='e.g., "The Uber for pets" or "The Pinterest for my websites"'
          />
          <div className="grid grid-cols-2 gap-4">
            <ZenFileInput
              name="voice_note"
              label="VOICE NOTE"
              accept="audio/*"
            />
            <ZenFileInput
              name="business_plan"
              label="BUSINESS PLAN"
              accept=".pdf,.doc,.docx,.md,.txt"
            />
          </div>
          <GridButton type="submit" loading={saving} loadingText="THE GRID IS SAVING...">
            SAVE IDEA
          </GridButton>
        </form>
      </div>

      {/* Research Execution */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="heading-card">
              <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
              MARKET RESEARCH
            </h3>
          </div>
          <GridButton
            variant="secondary"
            onClick={handleResearch}
            loading={researching}
            loadingText="ORCHESTRATING APIs..."
          >
            EXECUTE RESEARCH
          </GridButton>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-4 p-3 border border-red-500/30 bg-red-500/5 rounded-md">
            <p className="text-body font-mono text-red-400">{error}</p>
          </div>
        )}
        {warnings.length > 0 && (
          <div className="mb-4 p-3 border border-amber/30 bg-amber/5 rounded-md">
            {warnings.map((w, i) => (
              <p key={i} className="text-body font-mono text-amber">{w}</p>
            ))}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 border border-code-green/30 bg-code-green/5 rounded-md">
            <p className="text-body font-mono text-code-green">{success}</p>
          </div>
        )}

        {/* Research Results */}
        {researchEntries.length > 0 && (
          <div className="space-y-3">
            {researchEntries.map((entry) => (
              <details
                key={entry.id}
                className="bg-void border-circuit rounded-md overflow-hidden group"
              >
                <summary className="px-4 py-3 cursor-pointer text-label uppercase font-display text-muted group-hover:text-flynn transition-colors">
                  {entry.source_type.toUpperCase()} — {new Date(entry.created_at).toLocaleString()}
                </summary>
                <div className="px-4 py-4 border-t border-circuit prose-zen">
                  {entry.summary_md ? (
                    <ReactMarkdown>{entry.summary_md}</ReactMarkdown>
                  ) : (
                    <p className="text-muted italic">No summary available</p>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>

      {/* Claude Consolidation */}
      {existingIdea?.claude_consolidation_md && (
        <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
          <h3 className="heading-card mb-4">
            <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
            CLAUDE CONSOLIDATION
          </h3>
          <div className="prose-zen">
            <ReactMarkdown>{existingIdea.claude_consolidation_md}</ReactMarkdown>
          </div>
          <PearlOfWisdom quote="Ship ugly. Refine later. The Grid rewards motion." />
        </div>
      )}
    </PageTransition>
  );
}
