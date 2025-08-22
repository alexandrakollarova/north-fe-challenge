import React, { useEffect, useRef } from "react";
import { XIcon } from "lucide-react";

/**
 * Props for the Drawer component.
 */
export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  /**
   * Optional title component to display in the drawer header
   */
  titleComponent?: React.ReactNode;
}

function getFocusableElements(container: HTMLElement | null) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    )
  ).filter(
    (el) => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden")
  );
}

/**
 * Drawer component for mobile overlays and modals.
 * @param {DrawerProps} props
 */
export default function Drawer({
  open,
  onClose,
  children,
  className = "",
  ariaLabel = "Drawer",
  titleComponent,
}: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement;
    const focusables = getFocusableElements(drawerRef.current);
    if (focusables.length) {
      focusables[0].focus();
    } else if (drawerRef.current) {
      drawerRef.current.focus();
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab") {
        // Focus trap
        const focusables = getFocusableElements(drawerRef.current);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      tabIndex={-1}
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        className={`relative bg-white dark:bg-card w-full max-w-[96px] h-full shadow-xl flex flex-col ${className}`}
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-light">
          {titleComponent}
          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 rounded-full hover:bg-gray-light transition cursor-pointer"
          >
            <XIcon size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2">{children}</div>
      </div>
      {/* Click outside to close */}
      <div className="flex-1" />
    </div>
  );
}
