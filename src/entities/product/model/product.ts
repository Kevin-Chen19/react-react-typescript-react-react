import { z } from 'zod';

export const productSchema = z.object({
  sku: z.string(),
  name: z.string(),
  category: z.enum(['饮料', '零食', '电子产品']),
  price: z.number().positive(),
  stock: z.number().int().nonnegative(),
  maxStock: z.number().int().positive(),
});
export type Product = z.infer<typeof productSchema>;

export const updateProductSchema = z.object({
  price: z.number().positive('价格必须大于 0'),
  stock: z.number().int().nonnegative('库存不能为负数'),
});
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
