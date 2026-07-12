import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Boxes, ShieldCheck, Zap } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { login } from '@/entities/auth/api/auth-api';
import { loginInputSchema, type LoginInput } from '@/entities/auth/model/auth';
import { useSessionStore } from '@/features/auth/model/session-store';
import { ApiError } from '@/shared/api/http-client';
import { Button } from '@/shared/ui/Button';

const accounts = [
  { label: '管理员', email: 'admin@pulse.cn', password: 'admin123' },
  { label: '运营', email: 'ops@pulse.cn', password: 'ops12345' },
  { label: '财务', email: 'finance@pulse.cn', password: 'money123' },
  { label: '运维', email: 'maintain@pulse.cn', password: 'repair123' },
];

export default function LoginPage() {
  const session = useSessionStore((state) => state.session);
  const setSession = useSessionStore((state) => state.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { email: 'admin@pulse.cn', password: 'admin123' },
  });
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setSession(data);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? '/dashboard', { replace: true });
    },
  });
  if (session) return <Navigate to="/dashboard" replace />;
  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-brand">
          <Zap size={18} fill="currentColor" />
          脉动零售 · 智能运营台
        </div>
        <div className="login-story__copy">
          <span>ENTERPRISE REACT FIELD GUIDE</span>
          <h1>
            看见每一次
            <br />
            <em>货道脉动。</em>
          </h1>
          <p>在一套真实业务模型中学习路由、权限、服务端状态、运行时校验、测试与性能边界。</p>
        </div>
        <div className="login-metrics">
          <div>
            <Boxes />
            <strong>8</strong>
            <span>教学设备节点</span>
          </div>
          <div>
            <ShieldCheck />
            <strong>4</strong>
            <span>RBAC 角色模型</span>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-form-wrap">
          <span className="section-kicker">安全工作区</span>
          <h2>登录运营控制台</h2>
          <p>选择演示身份，体验不同角色的页面和操作权限。</p>
          <div className="account-chips">
            {accounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setValue('email', account.email);
                  setValue('password', account.password);
                }}
              >
                {account.label}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
            <label>
              工作邮箱
              <input autoComplete="username" {...register('email')} />
              {errors.email ? <small>{errors.email.message}</small> : null}
            </label>
            <label>
              密码
              <input type="password" autoComplete="current-password" {...register('password')} />
              {errors.password ? <small>{errors.password.message}</small> : null}
            </label>
            {mutation.error ? (
              <div className="form-error">
                {mutation.error instanceof ApiError ? mutation.error.message : '登录失败，请重试。'}
              </div>
            ) : null}
            <Button type="submit" loading={mutation.isPending}>
              进入运营台 <ArrowRight size={17} />
            </Button>
          </form>
          <footer>教学环境 · 所有数据均由 MSW 在浏览器中模拟</footer>
        </div>
      </section>
    </main>
  );
}
