/*
  Warnings:

  - You are about to drop the column `dosage` on the `PrescriptionMedicine` table. All the data in the column will be lost.
  - You are about to drop the column `durationDays` on the `PrescriptionMedicine` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "PrescriptionMedicine" DROP COLUMN "dosage",
DROP COLUMN "durationDays";
