-- Structured resume data + per-template theme overrides
ALTER TABLE "Resume" ADD COLUMN "data" JSONB,
ADD COLUMN "theme" JSONB,
ALTER COLUMN "template" SET DEFAULT 'double';
