import { Link } from 'react-router-dom';
export default function NotFoundPage() {
  return (
    <main className="status-page">
      <span>404 · ROUTE NOT FOUND</span>
      <h1>没有找到这个页面</h1>
      <p>检查地址是否正确，或返回运营总览。</p>
      <Link className="button button--primary button--md" to="/dashboard">
        返回运营总览
      </Link>
    </main>
  );
}
