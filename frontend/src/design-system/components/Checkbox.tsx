import React, { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";
import { CheckIcon } from "lucide-react";
import { baseLabelStyle } from "../utils/baseLabelStyle";

/**
 * Props for Checkbox component.
 * @typedef {Object} CheckboxProps
 * @property {string} [id] - Checkbox id.
 * @property {string} [label] - Checkbox label.
 * @property {boolean} [checked] - Checked state.
 * @property {boolean} [disabled] - Disabled state.
 * @property {function} [onChange] - Change handler.
 * @property {string} [className] - Additional class names.
 */

interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  indeterminate?: boolean;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, checked, disabled, indeterminate, className, ...props }, ref) => {
    React.useEffect(() => {
      if (ref && typeof ref !== "function" && ref?.current) {
        ref.current.indeterminate = !!indeterminate;
      }
    }, [ref, indeterminate]);

    const disabledCursor = disabled ? "cursor-not-allowed" : "cursor-pointer";

    return (
      <label
        className={clsx(
          "inline-flex items-center gap-3 select-none",
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
          className
        )}
      >
        <span
          className={clsx(
            "relative flex items-center justify-center",
            "w-6 h-6 shrink-0", // ensure a stable hit area
            disabledCursor
          )}
        >
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            aria-checked={indeterminate ? "mixed" : checked}
            className={clsx(
              "peer appearance-none w-6 h-6 rounded-md transition-all",
              "border border-black checked:bg-black checked:border-black",
              "focus:outline-none focus:ring-0",
              disabledCursor
            )}
            style={{ accentColor: "transparent" }}
            {...props}
          />

          {/* Checkmark */}
          <CheckIcon
            aria-hidden="true"
            className={clsx(
              "absolute left-1 top-1 w-4 h-4 transition-opacity text-white",
              checked ? "opacity-100" : "opacity-0",
              disabled ? "cursor-not-allowed" : "cursor-pointer"
            )}
            strokeWidth={2}
          />
        </span>

        {label && <span className={baseLabelStyle}>{label}</span>}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
