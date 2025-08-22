import React from "react";
import { forwardRef, ReactNode, TextareaHTMLAttributes } from "react";
import clsx from "clsx";
import { sizeClasses, Size } from "../utils/sizeClasses";
import { baseInputStyle } from "../utils/baseInputStyle";

type NativeTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "size"
>;

interface TextareaProps extends NativeTextareaProps {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  size?: Size;
  fullWidth?: boolean;
  rows?: number;
  maxRows?: number;
}

/**
 * Textarea component for multiline text input.
 * @param {TextareaProps} props - Textarea properties
 */
const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      leftIcon,
      rightIcon,
      size = "sm",
      disabled,
      fullWidth = false,
      rows = 3,
      maxRows = 10,
      ...props
    },
    ref
  ) => (
    <div className={clsx("relative", fullWidth && "w-full")}>
      {leftIcon && (
        <span
          className={clsx(
            "absolute left-2 top-2 text-gray pointer-events-none flex items-center"
          )}
        >
          {leftIcon}
        </span>
      )}
      {rightIcon && (
        <span
          className={clsx("absolute right-2 top-2 text-gray flex items-center")}
        >
          {rightIcon}
        </span>
      )}
      <textarea
        ref={ref}
        className={clsx(
          fullWidth && "w-full",
          "placeholder-gray",
          "resize-none",
          "overflow-y-auto",
          baseInputStyle,
          sizeClasses[size],
          disabled && "bg-gray-light text-gray cursor-not-allowed opacity-6",
          className,
          leftIcon && "pl-8",
          rightIcon && "pr-8"
        )}
        disabled={disabled}
        aria-disabled={disabled}
        rows={rows}
        style={{
          minHeight: `${rows * 1.5}rem`,
          maxHeight: `${maxRows * 1.5}rem`,
        }}
        {...props}
      />
    </div>
  )
);
Textarea.displayName = "Textarea";

/**
 * Props for Textarea component.
 * @typedef {Object} TextareaProps
 * @property {string} [className] - Additional class names.
 * @property {ReactNode} [leftIcon] - Icon on the left.
 * @property {ReactNode} [rightIcon] - Icon on the right.
 * @property {string} [size] - Textarea size.
 * @property {boolean} [disabled] - Disabled state.
 * @property {boolean} [fullWidth] - Full width textarea.
 * @property {number} [rows] - Number of visible rows.
 * @property {number} [maxRows] - Maximum number of rows before scrolling.
 */

export default Textarea;
