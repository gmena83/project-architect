-- Project Architect Database Schema
-- Per DATA_MODEL.md (Level 4 Authority)
-- PostgreSQL via Supabase
-- Single-player architecture with strict RLS

-- =====================================================
-- 1. UPDATED_AT TRIGGER FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =====================================================
-- 2. CORE TABLES
-- =====================================================

-- Users table (references auth.users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Business Ideas table (1:1 with projects)
CREATE TABLE IF NOT EXISTS business_ideas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    problem_statement TEXT,
    target_audience TEXT,
    voice_note_url VARCHAR(512),
    business_plan_url VARCHAR(512),
    claude_consolidation_md TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Market Research table (1:Many with projects)
CREATE TABLE IF NOT EXISTS market_research (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    source_type VARCHAR(50) NOT NULL,
    raw_data JSONB,
    summary_md TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Branding Profiles table (1:1 with projects)
CREATE TABLE IF NOT EXISTS branding_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    brand_name VARCHAR(255),
    design_style TEXT,
    pomelli_brandbook_md TEXT,
    firebase_base_url VARCHAR(512),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Branding Assets table (1:Many with branding_profiles)
CREATE TABLE IF NOT EXISTS branding_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branding_profile_id UUID NOT NULL REFERENCES branding_profiles(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_type VARCHAR(50) NOT NULL,
    firebase_url VARCHAR(512) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tech Stacks table (1:1 with projects)
CREATE TABLE IF NOT EXISTS tech_stacks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    frontend VARCHAR(100),
    backend VARCHAR(100),
    database VARCHAR(100),
    hosting VARCHAR(100),
    is_ai_recommended BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Project Integrations table (1:Many with tech_stacks)
CREATE TABLE IF NOT EXISTS project_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tech_stack_id UUID NOT NULL REFERENCES tech_stacks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    integration_name VARCHAR(100) NOT NULL,
    use_case_description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Project Skills table (1:Many with projects)
CREATE TABLE IF NOT EXISTS project_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Final Outputs table (1:Many with projects)
CREATE TABLE IF NOT EXISTS final_outputs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_type VARCHAR(50) NOT NULL,
    content_md TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 3. CONSTRAINTS
-- =====================================================

-- Unique project names per user
ALTER TABLE projects ADD CONSTRAINT unique_user_project_name UNIQUE (user_id, name);

-- Unique final output per project/type
ALTER TABLE final_outputs ADD CONSTRAINT unique_project_file_type UNIQUE (project_id, file_type);

-- =====================================================
-- 4. INDEXES FOR PERFORMANCE
-- =====================================================

-- Dashboard sorting & project lookups
CREATE INDEX idx_projects_user_updated ON projects(user_id, updated_at DESC);

-- Common join indexes
CREATE INDEX idx_market_research_project_id ON market_research(project_id);
CREATE INDEX idx_branding_assets_profile_id ON branding_assets(branding_profile_id);
CREATE INDEX idx_project_integrations_tech_stack_id ON project_integrations(tech_stack_id);
CREATE INDEX idx_project_skills_project_id ON project_skills(project_id);
CREATE INDEX idx_final_outputs_project_id ON final_outputs(project_id);
CREATE INDEX idx_final_outputs_project_file ON final_outputs(project_id, file_type);

-- RLS optimization indexes (user_id on every table)
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_business_ideas_user_id ON business_ideas(user_id);
CREATE INDEX idx_market_research_user_id ON market_research(user_id);
CREATE INDEX idx_branding_profiles_user_id ON branding_profiles(user_id);
CREATE INDEX idx_branding_assets_user_id ON branding_assets(user_id);
CREATE INDEX idx_tech_stacks_user_id ON tech_stacks(user_id);
CREATE INDEX idx_project_integrations_user_id ON project_integrations(user_id);
CREATE INDEX idx_project_skills_user_id ON project_skills(user_id);
CREATE INDEX idx_final_outputs_user_id ON final_outputs(user_id);

-- =====================================================
-- 5. UPDATED_AT TRIGGERS
-- =====================================================

CREATE TRIGGER update_projects_modtime
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_business_ideas_modtime
    BEFORE UPDATE ON business_ideas
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_branding_profiles_modtime
    BEFORE UPDATE ON branding_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_tech_stacks_modtime
    BEFORE UPDATE ON tech_stacks
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_final_outputs_modtime
    BEFORE UPDATE ON final_outputs
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

-- =====================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_research ENABLE ROW LEVEL SECURITY;
ALTER TABLE branding_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE branding_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE tech_stacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE final_outputs ENABLE ROW LEVEL SECURITY;

-- Users: Users can only read/write their own record
CREATE POLICY users_policy ON users
    FOR ALL
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Projects: Single-player ownership
CREATE POLICY projects_policy ON projects
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Business Ideas: Owned by user
CREATE POLICY business_ideas_policy ON business_ideas
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Market Research: Owned by user
CREATE POLICY market_research_policy ON market_research
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Branding Profiles: Owned by user
CREATE POLICY branding_profiles_policy ON branding_profiles
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Branding Assets: Owned by user
CREATE POLICY branding_assets_policy ON branding_assets
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Tech Stacks: Owned by user
CREATE POLICY tech_stacks_policy ON tech_stacks
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Project Integrations: Owned by user
CREATE POLICY project_integrations_policy ON project_integrations
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Project Skills: Owned by user
CREATE POLICY project_skills_policy ON project_skills
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Final Outputs: Owned by user
CREATE POLICY final_outputs_policy ON final_outputs
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- SCHEMA COMPLETE
-- =====================================================
