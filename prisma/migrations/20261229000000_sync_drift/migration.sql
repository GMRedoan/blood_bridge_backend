-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "prisma_postgres" WITH SCHEMA "public" VERSION "0.3.0";

-- CreateEnum
CREATE TYPE "public"."UserStatus" AS ENUM ('ACTIVE', 'BANNED');

-- AlterEnum
BEGIN;
CREATE TYPE "public"."MatchStatus_new" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'COMPLETED');
ALTER TABLE "public"."DonorMatch" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."DonorMatch" ALTER COLUMN "status" TYPE "public"."MatchStatus_new" USING ("status"::text::"public"."MatchStatus_new");
ALTER TYPE "public"."MatchStatus" RENAME TO "MatchStatus_old";
ALTER TYPE "public"."MatchStatus_new" RENAME TO "MatchStatus";
DROP TYPE "public"."MatchStatus_old";
ALTER TABLE "public"."DonorMatch" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "public"."RequestStatus_new" AS ENUM ('PENDING', 'VERIFIED', 'COMPLETED', 'CANCELLED', 'EXPIRED');
ALTER TABLE "public"."BloodRequest" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."BloodRequest" ALTER COLUMN "status" TYPE "public"."RequestStatus_new" USING ("status"::text::"public"."RequestStatus_new");
ALTER TYPE "public"."RequestStatus" RENAME TO "RequestStatus_old";
ALTER TYPE "public"."RequestStatus_new" RENAME TO "RequestStatus";
DROP TYPE "public"."RequestStatus_old";
ALTER TABLE "public"."BloodRequest" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "profilephoto" TEXT,
ADD COLUMN     "status" "public"."UserStatus" NOT NULL DEFAULT 'ACTIVE';

-- CreateIndex
CREATE UNIQUE INDEX "Donation_requestId_donorId_key" ON "public"."Donation"("requestId" ASC, "donorId" ASC);

-- AddForeignKey
ALTER TABLE "public"."Donation" ADD CONSTRAINT "Donation_requestId_donorId_fkey" FOREIGN KEY ("requestId", "donorId") REFERENCES "public"."DonorMatch"("requestId", "donorId") ON DELETE RESTRICT ON UPDATE CASCADE;

