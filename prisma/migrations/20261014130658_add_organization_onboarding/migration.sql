-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "companyType" TEXT,
ADD COLUMN     "documentTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "teamSize" TEXT;
