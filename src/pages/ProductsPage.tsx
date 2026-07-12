import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, PackageOpen, Search } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { getProducts, productKeys, updateProduct } from '@/entities/product/api/product-api';
import {
  updateProductSchema,
  type Product,
  type UpdateProductInput,
} from '@/entities/product/model/product';
import { PermissionGuard } from '@/features/auth/ui/PermissionGuard';
import { formatCurrency, formatNumber } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { EmptyState, ErrorState, PageLoader } from '@/shared/ui/Feedback';
import { Modal } from '@/shared/ui/Modal';
import { Pagination } from '@/shared/ui/Pagination';
import { useToast } from '@/shared/ui/toast-store';
import { dashboardKeys } from '@/widgets/dashboard/api/dashboard-api';

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState<Product | null>(null);
  const queryClient = useQueryClient();
  const show = useToast((s) => s.show);
  const q = params.get('q') ?? '';
  const lowStock = params.get('lowStock') === 'true';
  const page = Number(params.get('page') ?? 1);
  const query = useQuery({
    queryKey: productKeys.list(q, lowStock, page),
    queryFn: () => getProducts(q, lowStock, page),
  });
  const mutation = useMutation({
    mutationFn: ({ sku, input }: { sku: string; input: UpdateProductInput }) =>
      updateProduct(sku, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
      setEditing(null);
      show({ tone: 'success', title: '商品已更新', message: '价格与库存已经同步。' });
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProductInput>({ resolver: zodResolver(updateProductSchema) });
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setParams(next);
  };
  const openEdit = (product: Product) => {
    reset({ price: product.price, stock: product.stock });
    setEditing(product);
  };
  return (
    <div className="page-stack">
      <section className="toolbar">
        <div className="filter-search">
          <Search size={17} />
          <input
            value={q}
            onChange={(e) => update('q', e.target.value)}
            placeholder="搜索 SKU 或商品名称"
          />
        </div>
        <label className="check-filter">
          <input
            type="checkbox"
            checked={lowStock}
            onChange={(e) => update('lowStock', String(e.target.checked))}
          />
          只看低库存
        </label>
      </section>
      <section className="product-grid">
        {query.isPending ? (
          <PageLoader />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState title="没有匹配的商品" description="清除筛选条件查看完整商品目录。" />
        ) : (
          query.data.items.map((product) => {
            const ratio = Math.round((product.stock / product.maxStock) * 100);
            return (
              <article className="product-card" key={product.sku}>
                <header>
                  <span className="product-icon">
                    <PackageOpen />
                  </span>
                  <Badge tone={ratio < 20 ? 'warning' : 'success'}>
                    {ratio < 20 ? '低库存' : '库存正常'}
                  </Badge>
                </header>
                <small className="mono">
                  {product.sku} · {product.category}
                </small>
                <h3>{product.name}</h3>
                <div className="product-price">
                  {formatCurrency(product.price)}
                  <small>/ 件</small>
                </div>
                <div className="inventory">
                  <div>
                    <span>可用库存</span>
                    <strong>
                      {formatNumber(product.stock)} / {formatNumber(product.maxStock)}
                    </strong>
                  </div>
                  <span>
                    <i className={ratio < 20 ? 'is-low' : ''} style={{ width: `${ratio}%` }} />
                  </span>
                </div>
                <PermissionGuard permission="products:manage">
                  <Button variant="secondary" onClick={() => openEdit(product)}>
                    <Edit3 size={16} />
                    调整商品
                  </Button>
                </PermissionGuard>
              </article>
            );
          })
        )}
      </section>
      {query.data ? (
        <Pagination
          pagination={query.data.pagination}
          onPageChange={(value) => update('page', String(value))}
        />
      ) : null}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="调整商品"
        description={editing ? `${editing.sku} · ${editing.name}` : undefined}
      >
        <form
          className="modal-form"
          onSubmit={handleSubmit(
            (input) => editing && mutation.mutate({ sku: editing.sku, input }),
          )}
        >
          <label>
            销售价格（元）
            <input type="number" step="0.1" {...register('price', { valueAsNumber: true })} />
            {errors.price ? <small>{errors.price.message}</small> : null}
          </label>
          <label>
            可用库存
            <input type="number" {...register('stock', { valueAsNumber: true })} />
            {errors.stock ? <small>{errors.stock.message}</small> : null}
          </label>
          <div className="modal-actions">
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              取消
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              保存调整
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
