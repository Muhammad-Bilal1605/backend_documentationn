/*
  Warnings:

  - A unique constraint covering the columns `[prescriptionId]` on the table `Sale` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `prescriptionId` to the `Sale` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "prescriptionId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Sale_prescriptionId_key" ON "Sale"("prescriptionId");

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "Prescription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
