import React from "react";
import { Spinner } from "../Spinner";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant */
  variant?: "primary" | "secondary" | "danger" | "ghost";
  /** Button size */
  size?: "sm" | "md" | "lg";
  /** Show loading spinner and disable interactions */
  loading?: boolean;
  /** Full width button */
  fullWidth?: boolean;
  /** Content */
  children: React.ReactNode;
}

const variantClasses: Record<string, string> = {
  primary:
    "bg-wallet-primary text-wallet-text-inverse hover:bg-wallet-primary-hover active:bg-wallet-primary-active focus-visible:ring-wallet-primary",
  secondary:
    "bg-wallet-surface text-wallet-text border border-wallet-border hover:bg-wallet-surface-hover focus-visible:ring-wallet-secondary",
  danger:
    "bg-wallet-danger text-wallet-text-inverse hover:bg-wallet-danger-hover focus-visible:ring-wallet-danger",
  ghost:
    "bg-transparent text-wallet-text hover:bg-wallet-surface focus-visible:ring-wallet-primary",
};

const sizeClasses: Record<string, string> = {
  sm: "px-wallet-sm py-1 text-wallet-xs rounded-wallet-sm gap-1",
  md: "px-wallet-md py-wallet-sm text-wallet-sm rounded-wallet-md gap-1.5",
  lg: "px-wallet-lg py-wallet-sm text-wallet-base rounded-wallet-md gap-2",
};

const spinnerSizeMap: Record<string, "sm" | "md" | "lg"> = {
  sm: "sm",
  md: "sm",
  lg: "md",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  children,
  className = "",
  ...rest
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      className={[
        "inline-flex items-center justify-center font-medium transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      disabled={isDisabled}
      {...rest}
    >
      {loading && (
        <Spinner
          size={spinnerSizeMap[size]}
          color="text-current"
        />
      )}
      {children}
    </button>
  );
};
