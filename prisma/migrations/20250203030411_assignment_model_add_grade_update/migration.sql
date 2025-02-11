/*
  Warnings:

  - You are about to drop the column `grade` on the `Assignment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Assignment" DROP COLUMN "grade";

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "grade" INTEGER;
