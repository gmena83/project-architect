import {
  createProjectSchema,
  businessIdeaSchema,
  brandingProfileSchema,
  techStackSchema,
  integrationSchema,
  skillSchema,
  finalOutputSchema,
  finalOutputFileTypes,
} from "@/lib/db/schemas";

/**
 * Zod Schema Validation Tests
 * Per TESTING.md §3: Test valid/invalid inputs, brand voice enforcement, enum validation
 */

describe("createProjectSchema", () => {
  it("accepts valid project input", () => {
    const result = createProjectSchema.safeParse({
      name: "Test Project",
      client_name: "Acme Corp",
    });
    expect(result.success).toBe(true);
  });

  it("requires a project name", () => {
    const result = createProjectSchema.safeParse({
      name: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects names over 255 characters", () => {
    const result = createProjectSchema.safeParse({
      name: "x".repeat(256),
    });
    expect(result.success).toBe(false);
  });

  it("allows nullable client_name", () => {
    const result = createProjectSchema.safeParse({
      name: "Test",
      client_name: null,
    });
    expect(result.success).toBe(true);
  });
});

describe("businessIdeaSchema", () => {
  it("accepts valid business idea", () => {
    const result = businessIdeaSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      problem_statement: "Users need better project orchestration tools",
      target_audience: "Indie developers and startup founders",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid UUID for project_id", () => {
    const result = businessIdeaSchema.safeParse({
      project_id: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects brand voice violations in problem_statement", () => {
    const result = businessIdeaSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      problem_statement: "This revolutionary game-changer will disrupt the market",
    });
    expect(result.success).toBe(false);
  });

  it("allows null/optional fields", () => {
    const result = businessIdeaSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });
});

describe("brandingProfileSchema", () => {
  it("accepts valid branding profile", () => {
    const result = brandingProfileSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      brand_name: "GridForge",
      design_style: "Minimalist dark theme with cyan accents",
    });
    expect(result.success).toBe(true);
  });

  it("requires brand_name", () => {
    const result = brandingProfileSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      brand_name: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("techStackSchema", () => {
  it("accepts valid tech stack with all fields", () => {
    const result = techStackSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      frontend: "Next.js",
      backend: "Node.js",
      database: "Supabase",
      hosting: "Vercel",
      is_ai_recommended: true,
    });
    expect(result.success).toBe(true);
  });

  it("defaults is_ai_recommended to false", () => {
    const result = techStackSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.is_ai_recommended).toBe(false);
    }
  });
});

describe("integrationSchema", () => {
  it("accepts valid integration", () => {
    const result = integrationSchema.safeParse({
      tech_stack_id: "550e8400-e29b-41d4-a716-446655440000",
      integration_name: "Elevenlabs",
      use_case_description: "Voice synthesis for audio content",
    });
    expect(result.success).toBe(true);
  });

  it("requires integration_name", () => {
    const result = integrationSchema.safeParse({
      tech_stack_id: "550e8400-e29b-41d4-a716-446655440000",
      integration_name: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("skillSchema", () => {
  it("accepts valid skill", () => {
    const result = skillSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      skill_name: "React Development",
      description: "Building user interfaces with React",
    });
    expect(result.success).toBe(true);
  });

  it("rejects brand voice violations in description", () => {
    const result = skillSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      skill_name: "Marketing",
      description: "Leveraging core competencies for paradigm shift",
    });
    expect(result.success).toBe(false);
  });
});

describe("finalOutputSchema", () => {
  it("accepts valid final output", () => {
    const result = finalOutputSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      file_type: "AGENTS",
      content_md: "# Agents\n\nDefine the agent roster.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid file_type", () => {
    const result = finalOutputSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      file_type: "invalid_type",
      content_md: "content",
    });
    expect(result.success).toBe(false);
  });

  it("rejects old file_type values", () => {
    const result = finalOutputSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      file_type: "instructions",
      content_md: "content",
    });
    expect(result.success).toBe(false);
  });

  it("accepts all valid file types", () => {
    for (const fileType of finalOutputFileTypes) {
      const result = finalOutputSchema.safeParse({
        project_id: "550e8400-e29b-41d4-a716-446655440000",
        file_type: fileType,
        content_md: "# Content",
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects empty content_md", () => {
    const result = finalOutputSchema.safeParse({
      project_id: "550e8400-e29b-41d4-a716-446655440000",
      file_type: "AGENTS",
      content_md: "",
    });
    expect(result.success).toBe(false);
  });
});
