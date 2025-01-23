-- CreateTable
CREATE TABLE "Assignment" (
    "id" SERIAL NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fileName" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "fileData" BYTEA NOT NULL,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);
