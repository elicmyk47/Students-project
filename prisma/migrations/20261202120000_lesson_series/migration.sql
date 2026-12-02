-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN "seriesId" TEXT;

-- CreateIndex
CREATE INDEX "Lesson_seriesId_idx" ON "Lesson"("seriesId");
