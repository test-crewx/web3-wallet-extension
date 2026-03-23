import React, { forwardRef, useId } from "react";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Label text displayed above the input */
  label?: string;
  /** Error message displayed below the input */
  error?: string;
  /** Helper text displayed below the input (hidden when error is present) */
  helperText?: string;
  /** Element rendered on the left side of the input */
  leftIcon?: React.ReactNode;
  /** Element rendered on the right side of the input */
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      disabled,
      className = "",
      id: externalId,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = externalId ?? generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText && !error ? `${inputId}-helper` : undefined;

    return (
      <div className={`flex flex-col gap-1 ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-wallet-sm font-medium text-wallet-text"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-wallet-sm top-1/2 -translate-y-1/2 text-wallet-text-tertiary pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={errorId ?? helperId}
            className={[
              "w-full rounded-wallet-md border bg-wallet-bg px-wallet-sm py-wallet-sm text-wallet-sm text-wallet-text",
              "placeholder:text-wallet-text-tertiary",
              "transition-colors duration-150",
              "focus:outline-none focus:ring-2 focus:ring-wallet-border-focus focus:border-wallet-border-focus",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              error
                ? "border-wallet-danger focus:ring-wallet-danger"
                : "border-wallet-border",
              leftIcon ? "pl-9" : "",
              rightIcon ? "pr-9" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            {...rest}
          />
          {rightIcon && (
            <span className="absolute right-wallet-sm top-1/2 -translate-y-1/2 text-wallet-text-tertiary pointer-events-none">
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p id={errorId} className="text-wallet-xs text-wallet-danger" role="alert">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-wallet-xs text-wallet-text-tertiary">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
