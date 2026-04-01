-- DropForeignKey
ALTER TABLE "Sale" DROP CONSTRAINT "Sale_pharmacistId_fkey";

-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "adminId" INTEGER,
ALTER COLUMN "pharmacistId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_pharmacistId_fkey" FOREIGN KEY ("pharmacistId") REFERENCES "Pharmacist"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE;
