import { UserRole } from "@/app/types/auth";

export const rolePermissions: Record<UserRole, string[]> = {
  admin: [
    "view_all_cases",
    "create_case",
    "edit_case",
    "delete_case",
    "assign_lawyer",
    "manage_users",
    "view_audit_trail",
    "view_calendar",
    "manage_deadlines",
    "view_analytics",
  ],
  partner: [
    "view_all_cases",
    "create_case",
    "edit_case",
    "assign_lawyer",
    "view_audit_trail",
    "view_calendar",
    "manage_deadlines",
    "view_analytics",
  ],
  associate: [
    "view_assigned_cases",
    "edit_assigned_cases",
    "view_calendar",
    "view_deadlines",
  ],
  clerk: [
    "view_assigned_cases",
    "upload_documents",
    "view_calendar",
  ],
};

export const pageAccess: Record<string, UserRole[]> = {
  "/dashboard": ["admin", "partner", "associate", "clerk"],
  "/dashboard/cases": ["admin", "partner", "associate"],
  "/dashboard/deadlines": ["admin", "partner", "associate"],
  "/dashboard/calendar": ["admin", "partner", "associate", "clerk"],
  "/dashboard/audit-trail": ["admin", "partner"],
};

export function hasPermission(role: UserRole, permission: string): boolean {
  return rolePermissions[role]?.includes(permission) || false;
}

export function canAccessPage(role: UserRole, path: string): boolean {
  const allowedRoles = pageAccess[path];
  return allowedRoles?.includes(role) || false;
}
