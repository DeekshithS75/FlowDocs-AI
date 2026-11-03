/*
  Warnings:

  - A unique constraint covering the columns `[organizationId,gmailMessageId,gmailAttachmentId]` on the table `Document` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "gmailAttachmentId" TEXT,
ADD COLUMN     "gmailMessageId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Document_organizationId_gmailMessageId_gmailAttachmentId_key" ON "Document"("organizationId", "gmailMessageId", "gmailAttachmentId");
