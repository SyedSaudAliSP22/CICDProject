/*
  Warnings:

  - Added the required column `actualPersonId` to the `Comment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Comment" ADD COLUMN     "actualPersonId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "Comment_taskId_idx" ON "Comment"("taskId");

-- CreateIndex
CREATE INDEX "Comment_personId_idx" ON "Comment"("personId");

-- CreateIndex
CREATE INDEX "Comment_actualPersonId_idx" ON "Comment"("actualPersonId");

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_actualPersonId_fkey" FOREIGN KEY ("actualPersonId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
