-- Allow several resumes per user, each with a title and a design template
DROP INDEX "Resume_userId_key";

ALTER TABLE "Resume" ADD COLUMN "title" TEXT NOT NULL DEFAULT 'Untitled resume',
ADD COLUMN "template" TEXT NOT NULL DEFAULT 'classic';

CREATE INDEX "Resume_userId_idx" ON "Resume"("userId");
