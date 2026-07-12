import { apiRequest } from '@/shared/api/http-client';
import { paginatedSchema } from '@/shared/api/pagination';
import { transactionSchema } from '@/entities/transaction/model/transaction';

export const transactionKeys = {
  all: ['transactions'] as const,
  list: (status: string, page: number) => ['transactions', { status, page }] as const,
};
export const getTransactions = (status = 'all', page = 1) =>
  apiRequest(`/transactions?status=${status}&page=${page}&pageSize=8`, {
    schema: paginatedSchema(transactionSchema),
  });
