-- Migration: Add language column to projects table
-- Run this in your Supabase SQL Editor

-- 1. Add the column with a default for existing rows
ALTER TABLE projects ADD COLUMN language VARCHAR(50) NOT NULL DEFAULT 'English';

-- 2. Add a check constraint to ensure validity
ALTER TABLE projects ADD CONSTRAINT valid_language CHECK (language IN ('English', 'Spanish'));
