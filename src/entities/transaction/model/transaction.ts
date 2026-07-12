import { z } from 'zod';

export const transactionSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  deviceId: z.string(),
  productName: z.string(),
  amount: z.number().nonnegative(),
  status: z.enum(['success', 'failed', 'refunded']),
  paymentMethod: z.enum(['微信支付', '支付宝', '银联卡']),
});
export type Transaction = z.infer<typeof transactionSchema>;
