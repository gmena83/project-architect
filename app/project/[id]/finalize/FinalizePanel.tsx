"use client";

import { useState } from "react";
import {
  compileBlueprintAction,
  generateZipDownloadAction,
} from "@/app/actions/finalize";
import { GridButton } from "@/app/components/ui/GridButton";
import { PageTransition } from "@/app/components/ui/PageTransition";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";
import ReactMarkdown from "react-markdown";

/**
 * Finalize Panel — Flynn.dude Style
 * Per USER_FLOWS.md Flow 5: Compile → Preview → Copy/Download
 */

interface FinalizePanelProps {
  projectId: string;
  projectName: string;
  outputs: {
    id: string;
    file_type: string;
    content_md: string;
  }[];
}

export function FinalizePanel({ projectId, projectName, outputs }: FinalizePanelProps) {
  const [compiling, setCompiling] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(outputs[0]?.file_type || "instructions");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCompile = async () => {
    setCompiling(true);
    setError(null);
    setSuccess(null);
    const result = await compileBlueprintAction(projectId);
    if (result.error) setError(result.error);
    else setSuccess("Shipped. The Grid remembers this.");
    setCompiling(false);
  };

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    const result = await generateZipDownloadAction(projectId);
    if (result.error) {
      setError(result.error);
      setDownloading(false);
      return;
    }
    if (result.zipBase64 && result.fileName) {
      const link = document.createElement("a");
      link.href = `data:application/zip;base64,${result.zipBase64}`;
      link.download = result.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setDownloading(false);
  };

  const handleCopy = async (content: string) => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeOutput = outputs.find((o) => o.file_type === activeTab);

  return (
    <PageTransition className="space-y-8">
      {/* Compile Action */}
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="heading-card">
              <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
              COMPILE BLUEPRINT
            </h3>
            <p className="text-body text-muted mt-1">
              Aggregate all project data and generate Markdown via Claude.
            </p>
          </div>
          <GridButton
            onClick={handleCompile}
            loading={compiling}
            loadingText="THE GRID IS COMPILING..."
          >
            COMPILE BLUEPRINT
          </GridButton>
        </div>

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

      {/* Output Preview */}
      {outputs.length > 0 && (
        <div className="bg-grid-dark border-circuit rounded-lg overflow-hidden">
          {/* Tab Navigation — scrollable for 14 files */}
          <div className="flex border-b border-circuit overflow-x-auto scrollbar-thin">
            {outputs.map((output) => (
              <button
                key={output.file_type}
                onClick={() => setActiveTab(output.file_type)}
                className={`px-4 py-3 text-label uppercase font-display font-bold transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
                  activeTab === output.file_type
                    ? "bg-flynn/10 text-flynn border-b-2 border-flynn"
                    : "text-muted hover:text-beam"
                }`}
              >
                {output.file_type}.MD
              </button>
            ))}
          </div>

          {/* Content */}
          {activeOutput && (
            <div className="p-6 md:p-8">
              <div className="flex justify-end gap-2 mb-4">
                <GridButton
                  variant="secondary"
                  onClick={() => handleCopy(activeOutput.content_md)}
                >
                  {copied ? "COPIED." : "COPY TO CLIPBOARD"}
                </GridButton>
              </div>
              <div className="prose-zen">
                <ReactMarkdown>{activeOutput.content_md}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Download ZIP */}
      {outputs.length > 0 && (
        <div className="flex gap-3">
          <GridButton
            variant="success"
            onClick={handleDownload}
            loading={downloading}
            loadingText="PACKAGING..."
          >
            DOWNLOAD ZIP — {projectName.toUpperCase()}-BLUEPRINT.ZIP
          </GridButton>
        </div>
      )}

      <PearlOfWisdom quote="Ship ugly. Refine later. The Grid rewards motion." />
    </PageTransition>
  );
}
