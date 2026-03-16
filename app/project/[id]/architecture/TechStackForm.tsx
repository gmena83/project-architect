"use client";

import { useState } from "react";
import {
  getAiRecommendation,
  saveTechStackAction,
  addIntegrationAction,
  removeIntegrationAction,
  finalizeArchitectureAction,
} from "@/app/actions/architecture";
import { GridButton } from "@/app/components/ui/GridButton";
import { ZenInput, ZenSelect, ZenCheckboxGroup } from "@/app/components/ui/ZenInput";
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from "@/app/components/ui/PageTransition";

/**
 * Tech Stack Form — Flynn.dude Style
 * Per USER_FLOWS.md Flow 3: AI recommendation + manual override + integrations
 */

interface TechStackFormProps {
  projectId: string;
  existingStack: {
    id: string;
    frontend: string | null;
    backend: string | null;
    database: string | null;
    hosting: string | null;
    timeline_scope: string | null;
    privacy_requirements: string | null;
    is_ai_recommended: boolean;
  } | null;
  integrations: {
    id: string;
    integration_name: string;
    use_case_description: string | null;
  }[];
}

export function TechStackForm({ projectId, existingStack, integrations }: TechStackFormProps) {
  const [frontend, setFrontend] = useState(existingStack?.frontend || "");
  const [backend, setBackend] = useState(existingStack?.backend || "");
  const [database, setDatabase] = useState(existingStack?.database || "");
  const [hosting, setHosting] = useState(existingStack?.hosting || "");
  const [timelineScope, setTimelineScope] = useState(existingStack?.timeline_scope || "");
  const [privacyReqs, setPrivacyReqs] = useState<string[]>(
    existingStack?.privacy_requirements ? existingStack.privacy_requirements.split(",").map(s => s.trim()) : []
  );
  const [isAiRec, setIsAiRec] = useState(existingStack?.is_ai_recommended || false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState<string | null>(null);

  const handleAiRecommend = async () => {
    setLoading(true);
    setError(null);
    const result = await getAiRecommendation(projectId);
    if (result.error) {
      setError(result.error);
    } else if (result.recommendation) {
      setFrontend(result.recommendation.frontend);
      setBackend(result.recommendation.backend);
      setDatabase(result.recommendation.database);
      setHosting(result.recommendation.hosting);
      setReasoning(result.recommendation.reasoning);
      setIsAiRec(true);
      setSuccess("AI recommendation loaded. Override any field to customize.");
    }
    setLoading(false);
  };

  const handleSaveStack = async (formData: FormData) => {
    setLoading(true);
    setError(null);
    formData.set("project_id", projectId);
    formData.set("frontend", frontend);
    formData.set("backend", backend);
    formData.set("database", database);
    formData.set("hosting", hosting);
    formData.set("timeline_scope", timelineScope);
    formData.set("privacy_requirements", privacyReqs.join(", "));
    formData.set("is_ai_recommended", String(isAiRec));
    const result = await saveTechStackAction(formData);
    if (result.error) setError(result.error);
    else setSuccess("Shipped. The Grid remembers this.");
    setLoading(false);
  };

  const handleAddIntegration = async (formData: FormData) => {
    setError(null);
    if (!existingStack?.id) {
      setError("Save the tech stack first. The Grid needs a foundation.");
      return;
    }
    formData.set("tech_stack_id", existingStack.id);
    const result = await addIntegrationAction(formData);
    if (result.error) setError(result.error);
  };

  const handleRemove = async (id: string) => {
    const result = await removeIntegrationAction(id);
    if (result.error) setError(result.error);
  };

  const handleFinalize = async () => {
    setLoading(true);
    const result = await finalizeArchitectureAction(projectId);
    if (result.error) setError(result.error);
    else setSuccess("Architecture complete. Ready to ship.");
    setLoading(false);
  };

  return (
    <PageTransition className="space-y-8">
      {/* Tech Stack */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="heading-card">
            <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
            TECH STACK
          </h3>
          <GridButton
            variant="secondary"
            onClick={handleAiRecommend}
            loading={loading}
            loadingText="CONSULTING THE AI..."
          >
            AI RECOMMEND
          </GridButton>
        </div>

        {reasoning && (
          <div className="mb-4 p-3 border border-flynn/20 bg-flynn/5 rounded-md">
            <p className="text-label text-flynn uppercase mb-1">AI REASONING</p>
            <p className="text-body text-muted">{reasoning}</p>
          </div>
        )}

        <form action={handleSaveStack} className="grid grid-cols-2 gap-4">
          {[
            { label: "FRONTEND", value: frontend, setter: setFrontend, placeholder: "e.g. Next.js" },
            { label: "BACKEND", value: backend, setter: setBackend, placeholder: "e.g. Node.js" },
            { label: "DATABASE", value: database, setter: setDatabase, placeholder: "e.g. Supabase" },
            { label: "HOSTING", value: hosting, setter: setHosting, placeholder: "e.g. Vercel" },
          ].map((field) => (
            <div key={field.label}>
              <span className="text-label block mb-1.5">{field.label}</span>
              <input
                value={field.value}
                onChange={(e) => {
                  field.setter(e.target.value);
                  setIsAiRec(false);
                }}
                className="w-full px-3 py-2.5 bg-grid-dark border border-circuit rounded-md text-beam text-body font-mono placeholder:text-muted/50 focus:outline-none focus:border-flynn focus:ring-1 focus:ring-flynn/40 transition-colors"
                placeholder={field.placeholder}
              />
            </div>
          ))}

          {/* Project Constraints — inside the form for submission */}
          <div className="col-span-2 border-t border-circuit pt-4 mt-2 space-y-4">
            <h4 className="text-label uppercase text-muted">
              PROJECT CONSTRAINTS
            </h4>
            <div>
              <span className="text-label block mb-1.5">TIMELINE / SCOPE</span>
              <select
                value={timelineScope}
                onChange={(e) => setTimelineScope(e.target.value)}
                className="w-full px-3 py-2.5 bg-grid-dark border border-circuit rounded-md text-beam text-body font-mono focus:outline-none focus:border-flynn focus:ring-1 focus:ring-flynn/40 transition-colors cursor-pointer"
              >
                <option value="">Select timeline...</option>
                <option value="MVP in 1 month">MVP in 1 month</option>
                <option value="MVP in 3 months">MVP in 3 months</option>
                <option value="Full product in 6 months">Full product in 6 months</option>
                <option value="Ongoing / No deadline">Ongoing / No deadline</option>
              </select>
            </div>
            <div>
              <span className="text-label block mb-2">DATA PRIVACY & SECURITY</span>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: "GDPR", label: "GDPR" },
                  { value: "SOC2", label: "SOC2" },
                  { value: "HIPAA", label: "HIPAA" },
                  { value: "PCI-DSS", label: "PCI-DSS" },
                  { value: "None", label: "None / Basic" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={privacyReqs.includes(opt.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPrivacyReqs((prev) => [...prev, opt.value]);
                        } else {
                          setPrivacyReqs((prev) => prev.filter((v) => v !== opt.value));
                        }
                      }}
                      className="w-4 h-4 bg-grid-dark border border-circuit rounded accent-[var(--flynn)] cursor-pointer"
                    />
                    <span className="text-label text-muted group-hover:text-beam transition-colors">
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-2">
            <GridButton type="submit" loading={loading} loadingText="THE GRID IS SAVING...">
              SAVE STACK
            </GridButton>
          </div>
        </form>
      </div>

      {/* Integrations */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <h3 className="heading-card mb-4">
          <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
          INTEGRATIONS
        </h3>

        {integrations.length > 0 && (
          <StaggerContainer className="space-y-2 mb-4">
            {integrations.map((intg) => (
              <StaggerItem key={intg.id}>
                <div className="flex justify-between items-center bg-void border-circuit rounded-md p-3">
                  <div>
                    <span className="text-body text-beam font-mono font-bold">
                      {intg.integration_name}
                    </span>
                    {intg.use_case_description && (
                      <p className="text-label text-muted mt-0.5">
                        {intg.use_case_description}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemove(intg.id)}
                    className="text-label text-muted/40 hover:text-red-400 px-2 transition-colors"
                  >
                    ×
                  </button>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        <form action={handleAddIntegration} className="flex gap-2">
          <ZenInput
            name="integration_name"
            required
            placeholder="e.g. Elevenlabs, PDF.co"
            className="flex-1"
          />
          <ZenInput
            name="use_case_description"
            placeholder="Use case (optional)"
            className="flex-1"
          />
          <GridButton type="submit" variant="secondary">
            ADD
          </GridButton>
        </form>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="p-3 border border-red-500/30 bg-red-500/5 rounded-md">
          <p className="text-body font-mono text-red-400">{error}</p>
        </div>
      )}
      {success && (
        <div className="p-3 border border-code-green/30 bg-code-green/5 rounded-md">
          <p className="text-body font-mono text-code-green">{success}</p>
        </div>
      )}

      {/* Finalize */}
      <GridButton variant="success" onClick={handleFinalize} loading={loading} loadingText="FINALIZING...">
        FINALIZE ARCHITECTURE →
      </GridButton>
    </PageTransition>
  );
}
