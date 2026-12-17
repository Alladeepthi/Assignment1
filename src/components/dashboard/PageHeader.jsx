import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function PageHeader({ title, subtitle, backTo, backLabel, rightSlot }) {
  return (
    <header className="dashboard-page-header">
      <div>
        {backTo && (
          <Link to={backTo} className="dashboard-back-link">
            <ArrowLeft size={14} />
            <span>{backLabel || 'Back'}</span>
          </Link>
        )}
        <h1 className="dashboard-page-header__title">{title}</h1>
        {subtitle && (
          <p className="dashboard-page-header__subtitle">{subtitle}</p>
        )}
      </div>

      {rightSlot && (
        <div className="dashboard-page-header__actions">{rightSlot}</div>
      )}
    </header>
  );
}
