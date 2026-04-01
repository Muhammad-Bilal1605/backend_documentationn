/*
  Warnings:

  - You are about to drop the column `adminId` on the `Profile` table. All the data in the column will be lost.
  - You are about to drop the column `customerId` on the `Profile` table. All the data in the column will be lost.
  - You are about to drop the column `pharmacistId` on the `Profile` table. All the data in the column will be lost.
  - You are about to drop the column `staffId` on the `Profile` table. All the data in the column will be lost.
  - You are about to drop the column `supplierId` on the `Profile` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[profileId]` on the table `Admin` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[profileId]` on the table `Customer` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[profileId]` on the table `Pharmacist` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[profileId]` on the table `Staff` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[profileId]` on the table `Supplier` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_adminId_fkey";

-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_customerId_fkey";

-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_pharmacistId_fkey";

-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_staffId_fkey";

-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_supplierId_fkey";

-- DropIndex
DROP INDEX "Profile_adminId_key";

-- DropIndex
DROP INDEX "Profile_customerId_key";

-- DropIndex
DROP INDEX "Profile_pharmacistId_key";

-- DropIndex
DROP INDEX "Profile_staffId_key";

-- DropIndex
DROP INDEX "Profile_supplierId_key";

-- AlterTable
ALTER TABLE "Admin" ADD COLUMN     "profileId" INTEGER;

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "profileId" INTEGER;

-- AlterTable
ALTER TABLE "Pharmacist" ADD COLUMN     "profileId" INTEGER;

-- AlterTable
ALTER TABLE "Profile" DROP COLUMN "adminId",
DROP COLUMN "customerId",
DROP COLUMN "pharmacistId",
DROP COLUMN "staffId",
DROP COLUMN "supplierId";

-- AlterTable
ALTER TABLE "Staff" ADD COLUMN     "profileId" INTEGER;

-- AlterTable
ALTER TABLE "Supplier" ADD COLUMN     "profileId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Admin_profileId_key" ON "Admin"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_profileId_key" ON "Customer"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "Pharmacist_profileId_key" ON "Pharmacist"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_profileId_key" ON "Staff"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_profileId_key" ON "Supplier"("profileId");

-- AddForeignKey
ALTER TABLE "Admin" ADD CONSTRAINT "Admin_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pharmacist" ADD CONSTRAINT "Pharmacist_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
