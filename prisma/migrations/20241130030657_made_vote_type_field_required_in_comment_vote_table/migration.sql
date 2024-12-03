/*
  Warnings:

  - Made the column `voteType` on table `CommentVote` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "CommentVote" ALTER COLUMN "voteType" SET NOT NULL;
