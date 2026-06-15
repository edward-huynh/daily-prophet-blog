import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, AlertTriangle, Loader2 } from "lucide-react";

interface DeleteModalProps {
  postId: number;
  postTitle: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function DeleteModal({ postId: _postId, postTitle, onConfirm, onCancel }: DeleteModalProps) {
  const [deleting, setDeleting] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCancel]);

  // Close on overlay click (not on dialog itself)
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onCancel();
  };

  const handleConfirm = async () => {
    setDeleting(true);
    await onConfirm();
  };

  const modal = (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10, 8, 6, 0.8)" }}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="w-full max-w-md"
        style={{
          background: "var(--color-parchment-elevated)",
          border: "1px solid var(--color-rule-gold)",
          padding: "1.5rem",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center w-10 h-10"
              style={{
                background: "rgba(139, 26, 26, 0.2)",
                border: "1px solid var(--color-crimson)",
              }}
            >
              <AlertTriangle className="w-5 h-5" style={{ color: "var(--color-crimson-light)" }} />
            </div>
            <h2
              id="delete-modal-title"
              className="font-display text-lg font-bold"
              style={{ color: "var(--color-gold)" }}
            >
              Purge Entry
            </h2>
          </div>
          <button
            type="button"
            className="news-btn news-btn-ghost"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="mb-6">
          <p className="body-text text-sm mb-3">
            This will permanently remove the following entry from the archives:
          </p>
          <div
            className="px-4 py-3 italic"
            style={{
              background: "var(--color-parchment)",
              border: "1px solid var(--color-rule)",
              borderLeft: "3px solid var(--color-crimson)",
            }}
          >
            <p className="font-display text-base" style={{ color: "var(--color-ink)" }}>
              {postTitle}
            </p>
          </div>
          <p
            className="body-text text-xs mt-3"
            style={{ color: "var(--color-ink-faint)" }}
          >
            This action cannot be undone. The entry will be lost to the void.
          </p>
        </div>

        {/* Actions */}
        <div
          className="flex items-center justify-end gap-3 pt-4"
          style={{ borderTop: "1px solid var(--color-rule)" }}
        >
          <button
            type="button"
            className="news-btn news-btn-outline"
            onClick={onCancel}
            disabled={deleting}
          >
            Keep
          </button>
          <button
            type="button"
            className="news-btn"
            style={{
              background: "var(--color-crimson)",
              borderColor: "var(--color-crimson-light)",
              color: "var(--color-ink)",
            }}
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Purging...
              </>
            ) : (
              "Purge"
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
