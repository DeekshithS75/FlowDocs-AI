import { auth } from "@clerk/nextjs/server";

const rolePermissions = {
  "org:admin": [
    "organization:manage",
    "documents:read",
    "documents:write",
    "workflows:manage",
    "approvals:review",
  ],
  "org:approver": ["documents:read", "approvals:review"],
  "org:member": ["documents:read", "documents:write"],
};

export async function requirePermission(permission) {
  const { userId, orgId, orgRole } = await auth();

  if (!userId) {
    return { authorized: false, status: 401, error: "Unauthorized" };
  }

  if (!orgId || !orgRole) {
    return {
      authorized: false,
      status: 403,
      error: "Select an organization first",
    };
  }

  const permissions = rolePermissions[orgRole] ?? [];

  if (!permissions.includes(permission)) {
    return {
      authorized: false,
      status: 403,
      error: "Insufficient permissions",
    };
  }

  return { authorized: true, userId, orgId, orgRole };
}
