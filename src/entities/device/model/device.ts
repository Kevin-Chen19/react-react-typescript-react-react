import { z } from 'zod';

export const deviceStatusSchema = z.enum(['online', 'offline', 'maintenance']);
export const deviceSchema = z.object({
  id: z.string(),
  name: z.string(),
  location: z.string(),
  region: z.string(),
  status: deviceStatusSchema,
  stockLevel: z.number().min(0).max(100),
  lastHeartbeat: z.string(),
});
export type Device = z.infer<typeof deviceSchema>;

export const createDeviceSchema = deviceSchema.pick({ name: true, location: true, region: true });
export type CreateDeviceInput = z.infer<typeof createDeviceSchema>;
