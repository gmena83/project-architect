"use client";

import { useState } from "react";
import {
  autoSuggestSkillsAction,
  addSkillAction,
  updateSkillAction,
  removeSkillAction,
} from "@/app/actions/skills-action";
import { GridButton } from "@/app/components/ui/GridButton";
import { ZenInput } from "@/app/components/ui/ZenInput";
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from "@/app/components/ui/PageTransition";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";

/**
 * Skills Editor — Flynn.dude Style
 * Per USER_FLOWS.md Flow 4: Auto-suggest + manual editing
 */

interface SkillsEditorProps {
  projectId: string;
  skills: {
    id: string;
    skill_name: string;
    description: string | null;
  }[];
}

export function SkillsEditor({ projectId, skills }: SkillsEditorProps) {
  const [suggesting, setSuggesting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAutoSuggest = async () => {
    setSuggesting(true);
    setError(null);
    setSuccess(null);
    const result = await autoSuggestSkillsAction(projectId);
    if (result.error) setError(result.error);
    else setSuccess(`The Grid suggested ${result.count} skills. Review and edit.`);
    setSuggesting(false);
  };

  const handleAdd = async (formData: FormData) => {
    setError(null);
    formData.set("project_id", projectId);
    const result = await addSkillAction(formData);
    if (result.error) setError(result.error);
  };

  const handleUpdate = async (skillId: string, skillName: string, description: string | null) => {
    const result = await updateSkillAction(skillId, { skill_name: skillName, description });
    if (result.error) setError(result.error);
    setEditingId(null);
  };

  const handleRemove = async (id: string) => {
    const result = await removeSkillAction(id);
    if (result.error) setError(result.error);
  };

  return (
    <PageTransition className="space-y-8">
      <div className="bg-grid-dark border-circuit rounded-lg p-6 md:p-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="heading-card">
            <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
            SKILLS ({skills.length})
          </h3>
          <GridButton
            variant="secondary"
            onClick={handleAutoSuggest}
            loading={suggesting}
            loadingText="CONSULTING THE AI..."
          >
            AUTO-SUGGEST
          </GridButton>
        </div>

        {/* Skills List */}
        <StaggerContainer className="space-y-2 mb-6">
          {skills.map((skill) => (
            <StaggerItem key={skill.id}>
              <div className="bg-void border-circuit rounded-md p-3">
                {editingId === skill.id ? (
                  <SkillEditRow
                    skill={skill}
                    onSave={handleUpdate}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-body text-beam font-mono font-bold">
                        {skill.skill_name}
                      </p>
                      {skill.description && (
                        <p className="text-label text-muted mt-0.5">
                          {skill.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingId(skill.id)}
                        className="text-label text-muted/50 hover:text-flynn px-2 transition-colors"
                      >
                        EDIT
                      </button>
                      <button
                        onClick={() => handleRemove(skill.id)}
                        className="text-label text-muted/40 hover:text-red-400 px-2 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </StaggerItem>
          ))}

          {skills.length === 0 && (
            <div className="text-center py-8 border border-dashed border-circuit rounded-md">
              <p className="text-body text-muted">
                No skills defined yet.
              </p>
              <p className="text-label text-muted/60 mt-1">
                Use auto-suggest or add manually below.
              </p>
            </div>
          )}
        </StaggerContainer>

        {/* Add Skill */}
        <form action={handleAdd} className="flex gap-2">
          <ZenInput
            name="skill_name"
            required
            placeholder="Skill name"
            className="flex-1"
          />
          <ZenInput
            name="description"
            placeholder="Description (optional)"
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

      <PearlOfWisdom quote="The hustle really ties the whole operation together." />
    </PageTransition>
  );
}

function SkillEditRow({
  skill,
  onSave,
  onCancel,
}: {
  skill: { id: string; skill_name: string; description: string | null };
  onSave: (id: string, name: string, desc: string | null) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(skill.skill_name);
  const [desc, setDesc] = useState(skill.description || "");

  return (
    <div className="flex gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 px-2 py-1.5 bg-grid-dark border border-flynn/30 rounded text-beam text-body font-mono focus:outline-none"
      />
      <input
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        className="flex-1 px-2 py-1.5 bg-grid-dark border border-flynn/30 rounded text-beam text-body font-mono focus:outline-none"
      />
      <button
        onClick={() => onSave(skill.id, name, desc || null)}
        className="text-label text-flynn px-2"
      >
        SAVE
      </button>
      <button onClick={onCancel} className="text-label text-muted px-2">
        CANCEL
      </button>
    </div>
  );
}
