-- CreateEnum
CREATE TYPE "CdcStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'VALIDATED');

-- CreateTable
CREATE TABLE "cdcs" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "CdcStatus" NOT NULL DEFAULT 'DRAFT',
    "authorId" TEXT NOT NULL,
    "draftSections" JSONB NOT NULL,
    "currentVersionNumber" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cdcs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cdc_versions" (
    "id" TEXT NOT NULL,
    "cdcId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "sections" JSONB NOT NULL,
    "authorId" TEXT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cdc_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cdcs_projectId_idx" ON "cdcs"("projectId");

-- CreateIndex
CREATE INDEX "cdcs_clientId_idx" ON "cdcs"("clientId");

-- CreateIndex
CREATE INDEX "cdcs_authorId_idx" ON "cdcs"("authorId");

-- CreateIndex
CREATE INDEX "cdc_versions_authorId_idx" ON "cdc_versions"("authorId");

-- CreateIndex
CREATE UNIQUE INDEX "cdc_versions_cdcId_number_key" ON "cdc_versions"("cdcId", "number");

-- AddForeignKey
ALTER TABLE "cdcs" ADD CONSTRAINT "cdcs_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cdc_versions" ADD CONSTRAINT "cdc_versions_cdcId_fkey" FOREIGN KEY ("cdcId") REFERENCES "cdcs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cdc_versions" ADD CONSTRAINT "cdc_versions_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
