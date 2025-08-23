import React, { useState, useRef, useEffect } from "react";
import clsx from "clsx";

/**
 * Available tooltip orientations.
 */
export type TooltipOrientation = "top" | "bottom" | "left" | "right";

/**
 * Props for the Tooltip component.
 */
export interface TooltipProps {
  /** The content to display in the tooltip. */
  children: React.ReactNode;
  /** Whether the tooltip is visible. */
  show: boolean;
  /** The orientation of the tooltip relative to its trigger. */
  orientation?: TooltipOrientation;
  /** Additional CSS classes to apply. */
  className?: string;
  /** The delay before showing the tooltip (in milliseconds). */
  delay?: number;
  /** The maximum width of the tooltip. */
  maxWidth?: number;
}

/**
 * Tooltip component for displaying contextual information.
 *
 * @param props - The tooltip component props
 * @param props.children - The content to display in the tooltip
 * @param props.show - Whether the tooltip is visible
 * @param props.orientation - The orientation of the tooltip
 * @param props.className - Additional class names
 * @param props.delay - The delay before showing the tooltip
 * @param props.maxWidth - The maximum width of the tooltip
 *
 * @example
 * ```tsx
 * <Tooltip show={isVisible} orientation="top">
 *   This is a helpful tooltip
 * </Tooltip>
 * ```
 */
export default function Tooltip({
  children,
  show,
  orientation = "top",
  className,
  delay = 0,
  maxWidth = 200,
}: TooltipProps): React.ReactElement | null {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (show) {
      if (delay > 0) {
        timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
      } else {
        setIsVisible(true);
      }
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsVisible(false);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [show, delay]);

  if (!isVisible) return null;

  const orientationClasses = {
    top: "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 transform -translate-y-1/2 mt-2",
    left: "right-full top-1/2 transform -translate-y-1/2 mr-2",
    right: "left-full top-1/2 transform -translate-y-1/2 ml-2",
  };

  // const arrowClasses = {
  //   top: "top-full left-1/2 transform -translate-x-1/2 border-t-gray-dark",
  //   bottom:
  //     "bottom-full left-1/2 transform -translate-y-1/2 border-b-gray-dark",
  //   left: "left-full top-1/2 transform -translate-y-1/2 border-l-gray-dark",
  //   right: "right-full top-1/2 transform -translate-y-1/2 border-r-gray-dark",
  // };

  return (
    <div
      className={clsx(
        "absolute z-50 px-2 py-1 text-xs text-white bg-gray-dark rounded shadow-lg max-w-xs",
        orientationClasses[orientation],
        className
      )}
      style={{ maxWidth: `${maxWidth}px` }}
      role="tooltip"
      aria-hidden={!isVisible}
    >
      {children}
      <div
        className={clsx(
          "absolute w-0 h-0 border-4 border-transparent"
          // arrowClasses[orientation]
        )}
        aria-hidden="true"
      />
    </div>
  );
}
