function AlertBanner({ type, message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      className={`alert-banner ${type === 'error' ? 'alert-error' : 'alert-success'}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <span>{message}</span>
      <button
        type="button"
        className="alert-close"
        onClick={onDismiss}
        aria-label="Dismiss message"
      >
        ✕
      </button>
    </div>
  );
}

export default AlertBanner;
