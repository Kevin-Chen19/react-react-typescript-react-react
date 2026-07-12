import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  children: ReactNode;
}) {
  return <span className={cn('badge', `badge--${tone}`)}>{children}</span>;
}
