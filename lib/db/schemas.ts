import { z } from "zod";
import { validateBrandVoice } from "@/lib/brand/lexicon";

/**
 * Zod Validation Schemas for Server Action Inputs
 * Per SKILLS.md: Strict runtime validation on all inputs
 * Per SKILLS.md: Lexicon enforcement via Zod .refine() on text fields
 */

// Brand voice refinement helper
const brandSafe = (fieldName: string) =>
  z.string().refine((val) => {
    if (!val) return true;
    const violations = validateBrandVoice(val);
    return violations.length === 0;
  }, `Brand voice violation detected in ${fieldName}`);

// ─── Project Schemas ───────────────────────────────────────────────

export const createProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Project name is required")
    .max(255, "Project name must be under 255 characters"),
  client_name: z
    .string()
    .max(255, "Client name must be under 255 characters")
    .optional()
    .nullable(),
  language: z.enum(["English", "Spanish"], {
    message: "Language must be English or Spanish",
  }),
  is_client_project: z.boolean().default(false),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

// ─── Business Idea Schemas ─────────────────────────────────────────

export const businessIdeaSchema = z.object({
  project_id: z.string().uuid("Valid project ID required"),
  problem_statement: brandSafe("problem_statement").optional().nullable(),
  target_audience: brandSafe("target_audience").optional().nullable(),
  proposed_solution: brandSafe("proposed_solution").optional().nullable(),
  key_differentiator: brandSafe("key_differentiator").optional().nullable(),
  description_example: z.string().optional().nullable(),
});

export type BusinessIdeaInput = z.infer<typeof businessIdeaSchema>;

// ─── Branding Profile Schemas ──────────────────────────────────────

export const brandingProfileSchema = z.object({
  project_id: z.string().uuid("Valid project ID required"),
  brand_name: z
    .string()
    .min(1, "Brand name is required")
    .max(255, "Brand name must be under 255 characters"),
  design_style: brandSafe("design_style").optional().nullable(),
  communication_style: z
    .enum(["Professional", "Casual", "Technical", "Playful", "Luxury"])
    .optional()
    .nullable(),
  brand_website: z.string().url("Must be a valid URL").max(512).optional().nullable(),
});

export type BrandingProfileInput = z.infer<typeof brandingProfileSchema>;

// ─── Tech Stack Schemas ────────────────────────────────────────────

export const techStackSchema = z.object({
  project_id: z.string().uuid("Valid project ID required"),
  frontend: z.string().max(100).optional().nullable(),
  backend: z.string().max(100).optional().nullable(),
  database: z.string().max(100).optional().nullable(),
  hosting: z.string().max(100).optional().nullable(),
  timeline_scope: z.string().max(100).optional().nullable(),
  privacy_requirements: z.string().max(500).optional().nullable(),
  is_ai_recommended: z.boolean().default(false),
});

export type TechStackInput = z.infer<typeof techStackSchema>;

// ─── Integration Schemas ───────────────────────────────────────────

export const integrationSchema = z.object({
  tech_stack_id: z.string().uuid("Valid tech stack ID required"),
  integration_name: z
    .string()
    .min(1, "Integration name is required")
    .max(100, "Integration name must be under 100 characters"),
  use_case_description: brandSafe("use_case_description").optional().nullable(),
});

export type IntegrationInput = z.infer<typeof integrationSchema>;

// ─── Skill Schemas ─────────────────────────────────────────────────

export const skillSchema = z.object({
  project_id: z.string().uuid("Valid project ID required"),
  skill_name: z
    .string()
    .min(1, "Skill name is required")
    .max(255, "Skill name must be under 255 characters"),
  description: brandSafe("description").optional().nullable(),
});

export type SkillInput = z.infer<typeof skillSchema>;

// ─── Final Output Schemas ──────────────────────────────────────────

export const finalOutputFileTypes = [
  "AGENTS",
  "BRAND_VOICE",
  "CONSTRAINTS",
  "DATA_MODEL",
  "GOVERNANCE",
  "MISSION",
  "NEXT_STEPS",
  "RESEARCH_REPORT",
  "ROADMAP",
  "SKILLS",
  "TECH_STACK",
  "TESTING",
  "UI",
  "USER_FLOWS",
] as const;

export type FinalOutputFileType = (typeof finalOutputFileTypes)[number];

export const finalOutputSchema = z.object({
  project_id: z.string().uuid("Valid project ID required"),
  file_type: z.enum([...finalOutputFileTypes]),
  content_md: z.string().min(1, "Content is required"),
});

export type FinalOutputInput = z.infer<typeof finalOutputSchema>;
