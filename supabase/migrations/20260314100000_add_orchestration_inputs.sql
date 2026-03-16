-- Add missing input fields for 14 orchestration files
-- Per orchestration_files.md: These fields feed MISSION, BRAND_VOICE, CONSTRAINTS, GOVERNANCE, ROADMAP, TESTING

-- Step 1: Key Differentiator (feeds MISSION.md)
ALTER TABLE business_ideas
ADD COLUMN IF NOT EXISTS key_differentiator TEXT;

-- Step 2: Communication Style + Brand Website (feeds BRAND_VOICE.md)
ALTER TABLE branding_profiles
ADD COLUMN IF NOT EXISTS communication_style VARCHAR(50),
ADD COLUMN IF NOT EXISTS brand_website VARCHAR(512);

-- Step 3: Timeline/Scope + Privacy Requirements (feeds CONSTRAINTS, ROADMAP, GOVERNANCE, TESTING)
ALTER TABLE tech_stacks
ADD COLUMN IF NOT EXISTS timeline_scope VARCHAR(100),
ADD COLUMN IF NOT EXISTS privacy_requirements TEXT;
