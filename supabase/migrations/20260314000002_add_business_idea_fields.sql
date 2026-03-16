-- Migration: Add new fields to business_ideas and projects tables
-- Adds: proposed_solution, description_example to business_ideas
-- Adds: is_client_project to projects

-- Add new fields to business_ideas table
ALTER TABLE business_ideas
  ADD COLUMN proposed_solution TEXT,
  ADD COLUMN description_example TEXT;

-- Add client project flag to projects table
ALTER TABLE projects
  ADD COLUMN is_client_project BOOLEAN NOT NULL DEFAULT FALSE;

-- Update comment for clarity
COMMENT ON COLUMN business_ideas.proposed_solution IS 'High-level solution approach';
COMMENT ON COLUMN business_ideas.description_example IS 'Analogy description (e.g., "The Uber for pets")';
COMMENT ON COLUMN projects.is_client_project IS 'Whether this is a client project vs personal/testing project';
