import { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

/**
 * Props for Tooltip component.
 * @typedef {Object} TooltipProps
 * @property {boolean} show - Whether the tooltip is visible.
 * @property {ReactNode} children - Tooltip content.
 * @property {string} [className] - Additional class names.
 * @property {'top' | 'bottom' | 'left' | 'right'} [orientation] - Tooltip orientation.
 */

interface TooltipProps {
  show: boolean;
  children: ReactNode;
  className?: string;
  orientation?: "top" | "bottom" | "left" | "right";
}

export default function Tooltip({
  show,
  children,
  className,
  orientation = "top",
}: TooltipProps) {
  const getOrientationClasses = () => {
    switch (orientation) {
      case "top":
        return "bottom-full left-1/2 transform -translate-x-1/2 mb-2";
      case "bottom":
        return "top-full left-1/2 transform -translate-x-1/2 mt-2";
      case "left":
        return "right-full top-1/2 transform -translate-y-1/2 mr-2";
      case "right":
        return "left-full top-1/2 transform -translate-y-1/2 ml-2";
      default:
        return "bottom-full left-1/2 transform -translate-x-1/2 mb-2";
    }
  };

  const getAnimationProps = () => {
    switch (orientation) {
      case "top":
        return {
          initial: { opacity: 0, y: 4, scale: 0.95 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 4, scale: 0.95 },
        };
      case "bottom":
        return {
          initial: { opacity: 0, y: -4, scale: 0.95 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: -4, scale: 0.95 },
        };
      case "left":
        return {
          initial: { opacity: 0, x: 4, scale: 0.95 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 0, x: 4, scale: 0.95 },
        };
      case "right":
        return {
          initial: { opacity: 0, x: -4, scale: 0.95 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 0, x: -4, scale: 0.95 },
        };
      default:
        return {
          initial: { opacity: 0, y: 4, scale: 0.95 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 4, scale: 0.95 },
        };
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          {...getAnimationProps()}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className={clsx(
            "absolute z-50 bg-black text-white text-xs px-4 py-2 rounded-md shadow-xl whitespace-nowrap pointer-events-none max-w-xs",
            getOrientationClasses(),
            className
          )}
          role="tooltip"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
