import { describe, expect, it } from 'vitest';
import { can, loginInputSchema } from '@/entities/auth/model/auth';

describe('RBAC permissions', () => {
  it('allows administrators to manage access', () => {
    expect(can('admin', 'access:manage')).toBe(true);
  });

  it('prevents finance users from operating devices', () => {
    expect(can('finance', 'devices:operate')).toBe(false);
    expect(can('finance', 'sales:export')).toBe(true);
  });

  it('validates login input at runtime', () => {
    expect(loginInputSchema.safeParse({ email: 'invalid', password: '123' }).success).toBe(false);
  });
});
