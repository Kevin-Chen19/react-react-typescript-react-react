import { LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function ForbiddenPage() {
  return (
    <main className="status-page">
      <LockKeyhole />
      <span>403 · ACCESS DENIED</span>
      <h1>当前角色无权访问此区域</h1>
      <p>这是路由级权限守卫的教学示例。返回有权访问的运营总览继续使用。</p>
      <Link className="button button--primary button--md" to="/dashboard">
        返回运营总览
      </Link>
    </main>
  );
}
