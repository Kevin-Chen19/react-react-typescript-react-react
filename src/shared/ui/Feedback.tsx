import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, RotateCcw } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

export function PageLoader() {
  return (
    <div className="skeleton-grid" aria-label="正在加载">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="feedback">
      <Inbox size={28} />
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = '数据加载失败',
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="feedback feedback--error">
      <AlertTriangle size={28} />
      <h3>{title}</h3>
      <p>{description ?? '请检查模拟场景或网络状态后重试。'}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          <RotateCcw size={16} />
          重新加载
        </Button>
      ) : null}
    </div>
  );
}
