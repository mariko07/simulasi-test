export const roles = ['member', 'super_admin', 'editor_soal', 'reviewer', 'finance', 'customer_service'] as const;
export type Role = typeof roles[number];
export type Permission = 'master:write' | 'questions:read' | 'questions:write' | 'questions:review' | 'questions:delete' | 'packages:read' | 'packages:write' | 'orders:read' | 'orders:write' | 'members:read' | 'members:write' | 'articles:write' | 'tickets:write' | 'settings:write';

const matrix: Record<Role, readonly Permission[]> = {
  member: [],
  super_admin: ['master:write', 'questions:read', 'questions:write', 'questions:review', 'questions:delete', 'packages:read', 'packages:write', 'orders:read', 'orders:write', 'members:read', 'members:write', 'articles:write', 'tickets:write', 'settings:write'],
  editor_soal: ['questions:read', 'questions:write', 'packages:read', 'members:read'],
  reviewer: ['questions:read', 'questions:review', 'packages:read', 'articles:write'],
  finance: ['questions:read', 'orders:read', 'orders:write', 'members:read'],
  customer_service: ['questions:read', 'orders:read', 'members:read', 'tickets:write'],
};

export function hasPermission(role: Role, permission: Permission) {
  return matrix[role].includes(permission);
}

export function permissionsFor(role: Role) {
  return matrix[role];
}
