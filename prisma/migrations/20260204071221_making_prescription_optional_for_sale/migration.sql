-- DropForeignKey
ALTER TABLE "Sale" DROP CONSTRAINT "Sale_prescriptionId_fkey";

-- AlterTable
ALTER TABLE "Sale" ALTER COLUMN "prescriptionId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "Prescription"("id") ON DELETE SET NULL ON UPDATE CASCADE;
