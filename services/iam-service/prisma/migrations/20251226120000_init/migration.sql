-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "RoleScopeType" AS ENUM ('TENANT', 'OUTLET');

-- CreateTable
CREATE TABLE "iam_users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "iam_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "iam_roles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "scopeType" "RoleScopeType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "iam_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "iam_permissions" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "iam_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "iam_role_permissions" (
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,

    CONSTRAINT "iam_role_permissions_pkey" PRIMARY KEY ("roleId","permissionId")
);

-- CreateTable
CREATE TABLE "iam_user_roles" (
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "scopeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "iam_user_roles_pkey" PRIMARY KEY ("userId","roleId","scopeId")
);

-- CreateIndex
CREATE UNIQUE INDEX "iam_users_email_key" ON "iam_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "iam_roles_name_scopeType_key" ON "iam_roles"("name", "scopeType");

-- CreateIndex
CREATE UNIQUE INDEX "iam_permissions_key_key" ON "iam_permissions"("key");

-- CreateIndex
CREATE INDEX "iam_role_permissions_permissionId_idx" ON "iam_role_permissions"("permissionId");

-- CreateIndex
CREATE INDEX "iam_user_roles_roleId_idx" ON "iam_user_roles"("roleId");

-- AddForeignKey
ALTER TABLE "iam_role_permissions" ADD CONSTRAINT "iam_role_permissions_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "iam_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "iam_role_permissions" ADD CONSTRAINT "iam_role_permissions_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "iam_permissions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "iam_user_roles" ADD CONSTRAINT "iam_user_roles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "iam_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "iam_user_roles" ADD CONSTRAINT "iam_user_roles_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "iam_roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

