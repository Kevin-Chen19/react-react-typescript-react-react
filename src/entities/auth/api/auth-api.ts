import { apiRequest } from '@/shared/api/http-client';
import { sessionSchema, type LoginInput } from '@/entities/auth/model/auth';

export const login = (input: LoginInput) =>
  apiRequest('/auth/login', { method: 'POST', body: input, schema: sessionSchema });
