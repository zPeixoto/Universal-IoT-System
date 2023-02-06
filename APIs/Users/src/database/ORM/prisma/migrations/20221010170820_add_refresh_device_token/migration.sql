/*
  Warnings:

  - You are about to drop the `RefreshToken` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "RefreshToken" DROP CONSTRAINT "RefreshToken_userId_fkey";

-- DropTable
DROP TABLE "RefreshToken";

-- CreateTable
CREATE TABLE "RefreshUserToken" (
    "id" TEXT NOT NULL,
    "expiresIn" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "RefreshUserToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshDeviceToken" (
    "id" TEXT NOT NULL,
    "expiresIn" INTEGER NOT NULL,
    "deviceId" TEXT NOT NULL,

    CONSTRAINT "RefreshDeviceToken_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "RefreshUserToken" ADD CONSTRAINT "RefreshUserToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshDeviceToken" ADD CONSTRAINT "RefreshDeviceToken_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Devices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
