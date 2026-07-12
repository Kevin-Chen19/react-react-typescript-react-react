import { z } from 'zod';

export const logisticsTaskSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  deviceName: z.string(),
  detail: z.string(),
  urgency: z.enum(['emergency', 'maintenance', 'normal']),
  status: z.enum(['pending', 'assigned', 'completed']),
  assignee: z.string().optional(),
  createdAt: z.string(),
});
export type LogisticsTask = z.infer<typeof logisticsTaskSchema>;

export const createTaskSchema = z.object({
  deviceId: z.string().min(1, '请选择设备'),
  detail: z.string().min(4, '请说明任务内容'),
  urgency: z.enum(['emergency', 'maintenance', 'normal']),
});
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
