import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { PermissionGuard } from '@/features/auth/ui/PermissionGuard';
import { useSessionStore } from '@/features/auth/model/session-store';

describe('PermissionGuard', () => {
  beforeEach(() => {
    useSessionStore.setState({ session: null });
  });

  it('renders protected content for an allowed role', () => {
    useSessionStore.setState({
      session: {
        token: 'demo:admin',
        user: { id: 'U1', name: '陈序', email: 'admin@pulse.cn', role: 'admin' },
      },
    });
    render(
      <PermissionGuard permission="access:manage">
        <button>保存权限</button>
      </PermissionGuard>,
    );
    expect(screen.getByRole('button', { name: '保存权限' })).toBeInTheDocument();
  });

  it('renders the fallback for a denied role', () => {
    useSessionStore.setState({
      session: {
        token: 'demo:finance',
        user: { id: 'U2', name: '周敏', email: 'finance@pulse.cn', role: 'finance' },
      },
    });
    render(
      <PermissionGuard permission="devices:operate" fallback={<span>没有权限</span>}>
        <button>重启</button>
      </PermissionGuard>,
    );
    expect(screen.queryByRole('button', { name: '重启' })).not.toBeInTheDocument();
    expect(screen.getByText('没有权限')).toBeInTheDocument();
  });
});
