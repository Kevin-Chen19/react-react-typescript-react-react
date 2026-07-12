import { useQuery } from '@tanstack/react-query';
import { Download, ReceiptText } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getTransactions, transactionKeys } from '@/entities/transaction/api/transaction-api';
import { PermissionGuard } from '@/features/auth/ui/PermissionGuard';
import { formatCurrency, formatDateTime } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { EmptyState, ErrorState, PageLoader } from '@/shared/ui/Feedback';
import { Pagination } from '@/shared/ui/Pagination';
import { useToast } from '@/shared/ui/toast-store';

const statusMeta = {
  success: ['支付成功', 'success'],
  failed: ['支付失败', 'danger'],
  refunded: ['已退款', 'warning'],
} as const;
export default function SalesPage() {
  const [params, setParams] = useSearchParams();
  const show = useToast((state) => state.show);
  const status = params.get('status') ?? 'all';
  const page = Number(params.get('page') ?? 1);
  const query = useQuery({
    queryKey: transactionKeys.list(status, page),
    queryFn: () => getTransactions(status, page),
  });
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    if (key !== 'page') next.set('page', '1');
    setParams(next);
  };
  const exportCsv = () => {
    if (!query.data) return;
    const rows = [
      ['订单号', '时间', '设备', '商品', '金额', '状态'],
      ...query.data.items.map((t) => [
        t.id,
        t.createdAt,
        t.deviceId,
        t.productName,
        String(t.amount),
        t.status,
      ]),
    ];
    const blob = new Blob([`\ufeff${rows.map((row) => row.join(',')).join('\n')}`], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sales-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    show({ tone: 'success', title: '报表已导出', message: 'CSV 文件仅包含当前筛选结果。' });
  };
  const successfulTotal =
    query.data?.items
      .filter((item) => item.status === 'success')
      .reduce((sum, item) => sum + item.amount, 0) ?? 0;
  return (
    <div className="page-stack">
      <section className="sales-summary">
        <div>
          <span className="section-kicker">当前结果</span>
          <strong>{formatCurrency(successfulTotal)}</strong>
          <small>本页成功交易金额</small>
        </div>
        <div>
          <span className="section-kicker">交易记录</span>
          <strong>{query.data?.pagination.total ?? '—'}</strong>
          <small>符合当前筛选条件</small>
        </div>
      </section>
      <section className="toolbar">
        <select value={status} onChange={(e) => update('status', e.target.value)}>
          <option value="all">全部状态</option>
          <option value="success">支付成功</option>
          <option value="failed">支付失败</option>
          <option value="refunded">已退款</option>
        </select>
        <PermissionGuard permission="sales:export">
          <Button variant="secondary" disabled={!query.data?.items.length} onClick={exportCsv}>
            <Download size={16} />
            导出当前结果
          </Button>
        </PermissionGuard>
      </section>
      <section className="panel transaction-panel">
        <header className="transaction-header">
          <span>订单</span>
          <span>设备 / 商品</span>
          <span>支付方式</span>
          <span>金额</span>
          <span>状态</span>
        </header>
        {query.isPending ? (
          <PageLoader />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState title="没有交易记录" description="更改状态筛选后再试。" />
        ) : (
          <>
            {query.data.items.map((item) => {
              const [label, tone] = statusMeta[item.status];
              return (
                <article className="transaction-row" key={item.id}>
                  <div>
                    <ReceiptText />
                    <span>
                      <strong className="mono">{item.id}</strong>
                      <small>{formatDateTime(item.createdAt)}</small>
                    </span>
                  </div>
                  <div>
                    <strong>{item.productName}</strong>
                    <small className="mono">{item.deviceId}</small>
                  </div>
                  <span>{item.paymentMethod}</span>
                  <strong>{formatCurrency(item.amount)}</strong>
                  <Badge tone={tone}>{label}</Badge>
                </article>
              );
            })}
            <Pagination
              pagination={query.data.pagination}
              onPageChange={(value) => update('page', String(value))}
            />
          </>
        )}
      </section>
    </div>
  );
}
