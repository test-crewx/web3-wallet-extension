import React, { useEffect, useCallback } from "react";
import { createPortal } from "react-dom";

export interface ModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Called when the modal should close */
  onClose: () => void;
  /** Modal title */
  title?: string;
  /** Modal body content */
  children: React.ReactNode;
  /** Additional class names for the modal panel */
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  className = "",
}) => {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, handleEscape]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-wallet-md"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-wallet-overlay animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={[
          "relative w-full max-w-popup bg-wallet-bg rounded-wallet-xl shadow-wallet-lg animate-slide-up",
          "border border-wallet-border",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-wallet-md py-wallet-sm border-b border-wallet-border">
            <h2 className="text-wallet-lg font-semibold text-wallet-text">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-wallet-sm text-wallet-text-tertiary hover:text-wallet-text hover:bg-wallet-surface transition-colors"
              aria-label="Close"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="px-wallet-md py-wallet-md">{children}</div>
      </div>
    </div>,
    document.body
  );
};
