/* services/iam-service/src/iam/seeds/seed.ts */

import { PrismaClient, RoleScopeType } from '../../generated/prisma/index.js';

import { PERMISSIONS, ROLE_NAMES } from '../constants/permissions.js';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // Permissions
  for (const key of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: key },
    });
  }

  // Roles
  const tenantOwner = await prisma.role.upsert({
    where: { name_scopeType: { name: ROLE_NAMES.TENANT_OWNER, scopeType: RoleScopeType.TENANT } },
    update: {},
    create: { name: ROLE_NAMES.TENANT_OWNER, scopeType: RoleScopeType.TENANT },
  });

  const outletManager = await prisma.role.upsert({
    where: { name_scopeType: { name: ROLE_NAMES.OUTLET_MANAGER, scopeType: RoleScopeType.OUTLET } },
    update: {},
    create: { name: ROLE_NAMES.OUTLET_MANAGER, scopeType: RoleScopeType.OUTLET },
  });

  const cashier = await prisma.role.upsert({
    where: { name_scopeType: { name: ROLE_NAMES.CASHIER, scopeType: RoleScopeType.OUTLET } },
    update: {},
    create: { name: ROLE_NAMES.CASHIER, scopeType: RoleScopeType.OUTLET },
  });

  const kitchen = await prisma.role.upsert({
    where: { name_scopeType: { name: ROLE_NAMES.KITCHEN_STAFF, scopeType: RoleScopeType.OUTLET } },
    update: {},
    create: { name: ROLE_NAMES.KITCHEN_STAFF, scopeType: RoleScopeType.OUTLET },
  });

  // Role ↔ Permission mappings (minimal baseline, can be refined later)
  const allPermissions = await prisma.permission.findMany({ select: { id: true, key: true } });
  const keyToId = new Map(allPermissions.map((p) => [p.key, p.id]));

  const setRolePermissions = async (roleId: string, keys: string[]) => {
    for (const key of keys) {
      const permissionId = keyToId.get(key);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId, permissionId } },
        update: {},
        create: { roleId, permissionId },
      });
    }
  };

  // Tenant Owner: all permissions
  await setRolePermissions(tenantOwner.id, PERMISSIONS as unknown as string[]);

  // Outlet Manager: operational permissions (MVP: everything except tenant/outlet manage)
  await setRolePermissions(
    outletManager.id,
    (PERMISSIONS as unknown as string[]).filter(
      (k) => k !== 'tenant:manage' && k !== 'outlet:manage',
    ),
  );

  // Cashier: checkout + payment + invoice
  await setRolePermissions(cashier.id, [
    'order:create',
    'order:update',
    'payment:capture',
    'invoice:issue',
  ]);

  // Kitchen Staff: KDS-only
  await setRolePermissions(kitchen.id, ['kds:view', 'kds:start', 'kds:bump', 'kds:recall']);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
