import { Header } from '../components/common/Header';

export function AuthLayout({ children, showHeader = true }) {
  return (
    <div className="auth-page">
      {showHeader && <Header minimal />}
      <main className="auth-page__main">{children}</main>
    </div>
  );
}

