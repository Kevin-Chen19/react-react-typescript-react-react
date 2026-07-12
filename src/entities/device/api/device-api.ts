import { paginatedSchema } from '@/shared/api/pagination';
import { apiRequest } from '@/shared/api/http-client';
import {
  createDeviceSchema,
  deviceSchema,
  type CreateDeviceInput,
} from '@/entities/device/model/device';

export const deviceKeys = {
  all: ['devices'] as const,
  list: (query: string, status: string, page: number) =>
    ['devices', { query, status, page }] as const,
};
export const getDevices = (query = '', status = 'all', page = 1) =>
  apiRequest(`/devices?q=${encodeURIComponent(query)}&status=${status}&page=${page}&pageSize=6`, {
    schema: paginatedSchema(deviceSchema),
  });
export const createDevice = (input: CreateDeviceInput) =>
  apiRequest('/devices', {
    method: 'POST',
    body: createDeviceSchema.parse(input),
    schema: deviceSchema,
  });
export const rebootDevice = (id: string) =>
  apiRequest(`/devices/${id}/reboot`, { method: 'POST', schema: deviceSchema });
