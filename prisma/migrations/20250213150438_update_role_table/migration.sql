/*
  Warnings:

  - You are about to drop the column `maxTemporaryRoles` on the `Role` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Role" DROP COLUMN "maxTemporaryRoles",
ADD COLUMN     "maxTemporaryUsers" INTEGER NOT NULL DEFAULT 5;
