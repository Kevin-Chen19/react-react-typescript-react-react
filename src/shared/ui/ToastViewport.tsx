import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '@/shared/ui/toast-store';

export function ToastViewport() {
  const { toasts, dismiss } = useToast();
  const icons = { success: CheckCircle2, error: AlertCircle, info: Info };
  return (
    <div className="toast-viewport" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.tone];
        return (
          <div className={`toast toast--${toast.tone}`} key={toast.id}>
            <Icon size={18} />
            <div>
              <strong>{toast.title}</strong>
              {toast.message ? <p>{toast.message}</p> : null}
            </div>
            <button onClick={() => dismiss(toast.id)} aria-label="关闭通知">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
