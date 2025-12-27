-- Add auth fields to users (B1-04)
ALTER TABLE "iam_users" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "iam_users" ADD COLUMN "lastLoginAt" TIMESTAMP(3);
