import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

/* ─── Types ─── */

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
  exiting?: boolean;
}

export interface ToastOptions {
  type?: ToastType;
  duration?: number;
}

interface ToastContextValue {
  toast: (message: string, options?: ToastOptions) => void;
}

/* ─── Context ─── */

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
};

/* ─── Icons ─── */

const iconPaths: Record<ToastType, string> = {
  success: "M5 13l4 4L19 7",
  error: "M6 6l12 12M18 6L6 18",
  warning: "M12 9v4m0 4h.01",
  info: "M12 8v4m0 4h.01",
};

const typeStyles: Record<ToastType, string> = {
  success: "border-wallet-success text-wallet-success",
  error: "border-wallet-danger text-wallet-danger",
  warning: "border-wallet-warning text-wallet-warning",
  info: "border-wallet-info text-wallet-info",
};

/* ─── Single Toast ─── */

interface ToastEntryProps {
  item: ToastItem;
  onRemove: (id: string) => void;
}

const ToastEntry: React.FC<ToastEntryProps> = ({ item, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item.id, item.duration, onRemove]);

  return (
    <div
      role="alert"
      className={[
        "flex items-center gap-wallet-sm px-wallet-md py-wallet-sm",
        "bg-wallet-bg-elevated border-l-4 rounded-wallet-md shadow-wallet-md",
        "text-wallet-sm text-wallet-text",
        item.exiting ? "animate-toast-exit" : "animate-toast-enter",
        typeStyles[item.type],
      ].join(" ")}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0"
      >
        <path d={iconPaths[item.type]} />
      </svg>
      <span className="flex-1">{item.message}</span>
      <button
        onClick={() => onRemove(item.id)}
        className="shrink-0 p-0.5 rounded hover:bg-wallet-surface text-wallet-text-tertiary hover:text-wallet-text transition-colors"
        aria-label="Dismiss"
      >
        <svg
          width="14"
          height="14"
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
  );
};

/* ─── Provider ─── */

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counterRef = useRef(0);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    // Remove from DOM after exit animation
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 200);
  }, []);

  const toast = useCallback(
    (message: string, options: ToastOptions = {}) => {
      const id = `toast-${++counterRef.current}`;
      const item: ToastItem = {
        id,
        message,
        type: options.type ?? "info",
        duration: options.duration ?? 3000,
      };
      setToasts((prev) => [...prev, item]);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast container */}
      <div className="fixed top-wallet-md right-wallet-md z-[100] flex flex-col gap-wallet-sm pointer-events-auto max-w-popup w-full">
        {toasts.map((t) => (
          <ToastEntry key={t.id} item={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
