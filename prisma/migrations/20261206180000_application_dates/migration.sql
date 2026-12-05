-- AlterTable
ALTER TABLE "Application" ADD COLUMN "followUpAt" TIMESTAMP(3),
ADD COLUMN "interviewAt" TIMESTAMP(3),
ADD COLUMN "respondedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN "shareId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Resume_shareId_key" ON "Resume"("shareId");
