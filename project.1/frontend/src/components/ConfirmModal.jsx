import { useEffect } from 'react';

function ConfirmModal({ isOpen, task, isDeleting, onCancel, onConfirm }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen || !task) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => !isDeleting && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="confirm-modal-title">Delete Task?</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close confirmation"
          >
            ✕
          </button>
        </div>

        <p className="confirm-message">
          Are you sure you want to permanently delete{' '}
          <strong>&ldquo;{task.title}&rdquo;</strong>? This action cannot be undone.
        </p>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Task'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
