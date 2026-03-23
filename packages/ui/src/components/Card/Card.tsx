import React from "react";

export interface CardProps {
  /** Card variant */
  variant?: "default" | "elevated";
  /** Enable hover lift effect */
  hoverable?: boolean;
  /** Card header content */
  header?: React.ReactNode;
  /** Card footer content */
  footer?: React.ReactNode;
  /** Card body content */
  children: React.ReactNode;
  /** Additional class names */
  className?: string;
}

const variantClasses: Record<string, string> = {
  default: "bg-wallet-surface border border-wallet-border shadow-wallet-sm",
  elevated: "bg-wallet-bg-elevated border border-wallet-border shadow-wallet-md",
};

export const Card: React.FC<CardProps> = ({
  variant = "default",
  hoverable = false,
  header,
  footer,
  children,
  className = "",
}) => {
  return (
    <div
      className={[
        "rounded-wallet-lg overflow-hidden transition-all duration-200",
        variantClasses[variant],
        hoverable
          ? "hover:shadow-wallet-lg hover:-translate-y-0.5 cursor-pointer"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {header && (
        <div className="px-wallet-md py-wallet-sm border-b border-wallet-border">
          {header}
        </div>
      )}
      <div className="px-wallet-md py-wallet-md">{children}</div>
      {footer && (
        <div className="px-wallet-md py-wallet-sm border-t border-wallet-border">
          {footer}
        </div>
      )}
    </div>
  );
};
