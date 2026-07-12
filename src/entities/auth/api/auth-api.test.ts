import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { login } from '@/entities/auth/api/auth-api';
import { handlers } from '@/mocks/handlers';

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('auth API integration', () => {
  it('returns a typed session for a demo account', async () => {
    const session = await login({ email: 'admin@pulse.cn', password: 'admin123' });
    expect(session.user.role).toBe('admin');
    expect(session.token).toContain('demo:admin');
  });

  it('surfaces a domain error for invalid credentials', async () => {
    await expect(
      login({ email: 'admin@pulse.cn', password: 'wrong-password' }),
    ).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
  });
});
