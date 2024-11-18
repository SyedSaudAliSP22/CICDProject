/*
  Warnings:

  - You are about to drop the column `roleId` on the `Person` table. All the data in the column will be lost.
  - Added the required column `password` to the `Person` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Person" DROP CONSTRAINT "Person_roleId_fkey";

-- AlterTable
ALTER TABLE "Person" DROP COLUMN "roleId",
ADD COLUMN     "password" VARCHAR(255) NOT NULL,
ADD COLUMN     "role" INTEGER NOT NULL DEFAULT 2;

-- AddForeignKey
ALTER TABLE "Person" ADD CONSTRAINT "Person_role_fkey" FOREIGN KEY ("role") REFERENCES "Role"("id") ON DELETE NO ACTION ON UPDATE CASCADE;
