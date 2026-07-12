import { z } from 'zod';
import { env } from '@/shared/config/env';

const errorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  requestId: z.string().optional(),
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
});

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly fieldErrors?: Record<string, string[]>,
    readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions<T> = Omit<RequestInit, 'body'> & {
  body?: unknown;
  schema: z.ZodType<T>;
};

export async function apiRequest<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(`${env.apiBaseUrl}${path}`, {
      ...options,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(localStorage.getItem('sv_token')
          ? { Authorization: `Bearer ${localStorage.getItem('sv_token')}` }
          : {}),
        ...options.headers,
      },
      signal: options.signal ?? controller.signal,
    });

    const payload: unknown = await response.json();
    if (!response.ok) {
      const error = errorResponseSchema.safeParse(payload);
      if (error.success) {
        throw new ApiError(
          error.data.message,
          response.status,
          error.data.code,
          error.data.fieldErrors,
          error.data.requestId,
        );
      }
      throw new ApiError('服务返回了无法识别的错误。', response.status, 'INVALID_ERROR_RESPONSE');
    }

    const parsed = options.schema.safeParse(payload);
    if (!parsed.success) {
      throw new ApiError('服务响应不符合约定的数据结构。', 500, 'INVALID_RESPONSE');
    }
    return parsed.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('请求超时，请检查网络后重试。', 408, 'REQUEST_TIMEOUT');
    }
    throw new ApiError('无法连接到服务，请检查网络后重试。', 0, 'NETWORK_ERROR');
  } finally {
    window.clearTimeout(timeoutId);
  }
}
