import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import type { Pagination as PaginationType } from '@/shared/api/pagination';

export function Pagination({
  pagination,
  onPageChange,
}: {
  pagination: PaginationType;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="pagination">
      <span>
        共 {pagination.total} 条 · 第 {pagination.page}/{Math.max(1, pagination.totalPages)} 页
      </span>
      <div>
        <Button
          size="sm"
          variant="ghost"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          aria-label="上一页"
        >
          <ChevronLeft size={16} />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
          aria-label="下一页"
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
