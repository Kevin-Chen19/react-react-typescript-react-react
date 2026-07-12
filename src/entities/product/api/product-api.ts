import { apiRequest } from '@/shared/api/http-client';
import { paginatedSchema } from '@/shared/api/pagination';
import {
  productSchema,
  updateProductSchema,
  type UpdateProductInput,
} from '@/entities/product/model/product';

export const productKeys = {
  all: ['products'] as const,
  list: (query: string, lowStock: boolean, page: number) =>
    ['products', { query, lowStock, page }] as const,
};
export const getProducts = (query = '', lowStock = false, page = 1) =>
  apiRequest(
    `/products?q=${encodeURIComponent(query)}&lowStock=${lowStock}&page=${page}&pageSize=6`,
    { schema: paginatedSchema(productSchema) },
  );
export const updateProduct = (sku: string, input: UpdateProductInput) =>
  apiRequest(`/products/${sku}`, {
    method: 'PATCH',
    body: updateProductSchema.parse(input),
    schema: productSchema,
  });
