import { describe, expect, it } from 'vitest';
import { productSchema, updateProductSchema } from '@/entities/product/model/product';

describe('product schemas', () => {
  it('rejects negative inventory', () => {
    expect(updateProductSchema.safeParse({ price: 8, stock: -1 }).success).toBe(false);
  });

  it('accepts a valid API product', () => {
    expect(
      productSchema.safeParse({
        sku: 'BEV-01',
        name: '气泡水',
        category: '饮料',
        price: 5,
        stock: 20,
        maxStock: 40,
      }).success,
    ).toBe(true);
  });
});
