import { z } from 'zod';
import { apiRequest } from '@/shared/api/http-client';
import {
  createTaskSchema,
  logisticsTaskSchema,
  type CreateTaskInput,
} from '@/entities/logistics/model/task';

export const taskKeys = { all: ['logistics-tasks'] as const };
export const getTasks = () =>
  apiRequest('/logistics/tasks', { schema: z.object({ items: z.array(logisticsTaskSchema) }) });
export const createTask = (input: CreateTaskInput) =>
  apiRequest('/logistics/tasks', {
    method: 'POST',
    body: createTaskSchema.parse(input),
    schema: logisticsTaskSchema,
  });
export const updateTask = (id: string, status: 'assigned' | 'completed', assignee?: string) =>
  apiRequest(`/logistics/tasks/${id}`, {
    method: 'PATCH',
    body: { status, assignee },
    schema: logisticsTaskSchema,
  });
