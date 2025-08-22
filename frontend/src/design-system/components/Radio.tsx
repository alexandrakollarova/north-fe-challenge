import React, { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";
import { baseLabelStyle } from "../utils/baseLabelStyle";

/**
 * Props for Radio component.
 * @typedef {Object} RadioProps
 * @property {string} [id] - Radio id.
 * @property {string} [label] - Radio label.
 * @property {boolean} [checked] - Checked state.
 * @property {boolean} [disabled] - Disabled state.
 * @property {function} [onChange] - Change handler.
 * @property {string} [className] - Additional class names.
 */

interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, checked, disabled, className, ...props }, ref) => {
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
            "relative flex items-center justify-center w-4 h-4 shrink-0",
            disabledCursor
          )}
        >
          <input
            ref={ref}
            type="radio"
            checked={checked}
            disabled={disabled}
            aria-checked={checked}
            className={clsx(
              "peer appearance-none w-4 h-4 rounded-full border border-black bg-white transition-all",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
              disabledCursor
            )}
            {...props}
          />

          {/* Inner dot (shows only when checked) */}
          <span
            className={clsx(
              "pointer-events-none absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-black",
              "opacity-0 peer-checked:opacity-100 transition-opacity",
              "-translate-x-1/2 -translate-y-1/2 transform"
            )}
          />
        </span>

        {label && <span className={baseLabelStyle}>{label}</span>}
      </label>
    );
  }
);

Radio.displayName = "Radio";

export default Radio;
