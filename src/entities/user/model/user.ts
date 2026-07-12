import { z } from 'zod';
import { roleSchema } from '@/entities/auth/model/auth';

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: roleSchema,
  status: z.enum(['active', 'disabled']),
  lastLoginAt: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const auditLogSchema = z.object({
  id: z.string(),
  operator: z.string(),
  action: z.string(),
  resource: z.string(),
  createdAt: z.string(),
});
export type AuditLog = z.infer<typeof auditLogSchema>;
