/*
  Warnings:

  - You are about to drop the column `grade` on the `Task` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "grade" INTEGER;

-- AlterTable
ALTER TABLE "Task" DROP COLUMN "grade";
