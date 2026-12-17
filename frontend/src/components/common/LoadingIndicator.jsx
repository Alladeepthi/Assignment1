export function LoadingIndicator({ label = 'Loading...' }) {
  return (
    <span className="spinner" role="status" aria-label={label} />
  );
}

