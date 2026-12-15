-- CreateEnum
CREATE TYPE "ClientType" AS ENUM ('ENTREPRISE', 'PARTICULIER');

-- CreateEnum
CREATE TYPE "ClientStatus" AS ENUM ('ACTIF', 'INACTIF', 'ARCHIVE');

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ClientType" NOT NULL DEFAULT 'ENTREPRISE',
    "industry" TEXT,
    "legalForm" TEXT,
    "taxId" TEXT,
    "rne" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "website" TEXT,
    "address" TEXT,
    "city" TEXT,
    "postalCode" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Tunisie',
    "notes" TEXT,
    "status" "ClientStatus" NOT NULL DEFAULT 'ACTIF',
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "clients_taxId_key" ON "clients"("taxId");

-- CreateIndex
CREATE INDEX "clients_status_idx" ON "clients"("status");
