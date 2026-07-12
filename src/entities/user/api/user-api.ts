import { z } from 'zod';
import { apiRequest } from '@/shared/api/http-client';
import { auditLogSchema, userSchema } from '@/entities/user/model/user';

export const getUsers = () =>
  apiRequest('/users', { schema: z.object({ items: z.array(userSchema) }) });
export const getAuditLogs = () =>
  apiRequest('/audit-logs', { schema: z.object({ items: z.array(auditLogSchema) }) });
