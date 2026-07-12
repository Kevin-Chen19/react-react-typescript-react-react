import { z } from 'zod';

export const roleSchema = z.enum(['admin', 'operations', 'finance', 'maintenance']);
export type Role = z.infer<typeof roleSchema>;

export const permissionSchema = z.enum([
  'dashboard:view',
  'sales:view',
  'sales:export',
  'devices:view',
  'devices:manage',
  'devices:operate',
  'products:view',
  'products:manage',
  'logistics:view',
  'logistics:manage',
  'access:view',
  'access:manage',
]);
export type Permission = z.infer<typeof permissionSchema>;

export const sessionSchema = z.object({
  token: z.string(),
  user: z.object({ id: z.string(), name: z.string(), email: z.string().email(), role: roleSchema }),
});
export type Session = z.infer<typeof sessionSchema>;

export const loginInputSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少需要 6 个字符'),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const roleLabels: Record<Role, string> = {
  admin: '超级管理员',
  operations: '运营经理',
  finance: '财务人员',
  maintenance: '运维人员',
};

const permissionsByRole: Record<Role, readonly Permission[]> = {
  admin: permissionSchema.options,
  operations: [
    'dashboard:view',
    'devices:view',
    'devices:manage',
    'products:view',
    'products:manage',
    'logistics:view',
    'logistics:manage',
  ],
  finance: ['dashboard:view', 'sales:view', 'sales:export'],
  maintenance: [
    'dashboard:view',
    'devices:view',
    'devices:operate',
    'logistics:view',
    'logistics:manage',
  ],
};

export function can(role: Role | undefined, permission: Permission) {
  return role ? permissionsByRole[role].includes(permission) : false;
}
