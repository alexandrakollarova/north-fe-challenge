import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import { createPortal } from "react-dom";

interface MenuProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
}

type MenuPosition = {
  top: number;
  left: number;
  transformOrigin: string;
};

export default function Menu({
  trigger,
  children,
  open,
  onOpenChange,
  className,
}: MenuProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<MenuPosition>({
    top: 0,
    left: 0,
    transformOrigin: "top left",
  });

  useEffect(() => setMounted(true), []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(t) &&
        triggerRef.current &&
        !triggerRef.current.contains(t)
      ) {
        onOpenChange(false);
      }
    };
    document.addEventListener("mousedown", onDown, true);
    return () => document.removeEventListener("mousedown", onDown, true);
  }, [open, onOpenChange]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && onOpenChange(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const reposition = () => {
    if (!triggerRef.current || !menuRef.current) return;

    const margin = 8; // viewport padding
    const offset = 8; // space between trigger and menu
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const tr = triggerRef.current.getBoundingClientRect();
    const mm = menuRef.current.getBoundingClientRect();
    const menuW = mm.width || 280;
    const menuH = mm.height || 200;

    // Horizontal placement: prefer start (align left), else end, else clamp center
    let x = tr.left;
    let originX: "left" | "right" | "center" = "left";

    const spaceRight = vw - tr.left;
    const spaceLeft = tr.right;

    if (spaceRight >= menuW) {
      // start
      x = tr.left;
      originX = "left";
    } else if (spaceLeft >= menuW) {
      // end-align
      x = tr.right - menuW;
      originX = "right";
    } else {
      // center and clamp
      x = tr.left + tr.width / 2 - menuW / 2;
      originX = "center";
    }

    // Vertical placement: prefer below, else above, else clamp
    let y = tr.bottom + offset;
    let originY: "top" | "bottom" = "top";

    const spaceBelow = vh - tr.bottom;
    const spaceAbove = tr.top;

    if (spaceBelow >= menuH + offset) {
      y = tr.bottom + offset;
      originY = "top";
    } else if (spaceAbove >= menuH + offset) {
      y = tr.top - menuH - offset;
      originY = "bottom";
    } else {
      // Not enough space either side: clamp inside viewport
      const belowTry = Math.min(tr.bottom + offset, vh - margin - menuH);
      const aboveTry = Math.max(tr.top - offset - menuH, margin);
      // choose whichever is closer to the trigger center
      const triggerCenterY = tr.top + tr.height / 2;
      const belowDist = Math.abs(triggerCenterY - (belowTry + menuH / 2));
      const aboveDist = Math.abs(triggerCenterY - (aboveTry + menuH / 2));
      if (belowDist <= aboveDist) {
        y = belowTry;
        originY = "top";
      } else {
        y = aboveTry;
        originY = "bottom";
      }
    }

    // Clamp to viewport margins
    x = Math.max(margin, Math.min(x, vw - margin - menuW));
    y = Math.max(margin, Math.min(y, vh - margin - menuH));

    const transformOrigin =
      `${originY} ${originX}` as MenuPosition["transformOrigin"];

    setPos({ top: Math.round(y), left: Math.round(x), transformOrigin });
  };

  // Measure & position on open
  useLayoutEffect(() => {
    if (!open) return;
    // rAF ensures the menu has painted so measurements are accurate
    const id = requestAnimationFrame(reposition);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Reposition on window changes
  useEffect(() => {
    if (!open) return;
    const onScroll = () => reposition();
    const onResize = () => reposition();

    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);

    // Mobile virtual keyboard / zoom
    (window.visualViewport ?? window).addEventListener?.(
      "resize",
      onResize as any
    );

    // Observe size changes of trigger/menu
    const ro = new ResizeObserver(() => reposition());
    if (triggerRef.current) ro.observe(triggerRef.current);
    if (menuRef.current) ro.observe(menuRef.current);

    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      (window.visualViewport ?? window).removeEventListener?.(
        "resize",
        onResize as any
      );
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div className="inline-block">
      <div
        ref={triggerRef}
        onClick={() => onOpenChange(!open)}
        className="cursor-pointer"
      >
        {trigger}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={menuRef}
                initial={{ opacity: 0, scale: 0.98, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -4 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                style={{
                  position: "fixed",
                  top: pos.top,
                  left: pos.left,
                  transformOrigin: pos.transformOrigin,
                  maxHeight: "calc(100vh - 16px)",
                  maxWidth: "calc(100vw - 16px)",
                  overflow: "auto",
                }}
                className={clsx(
                  "z-[9999] min-w-64 bg-white rounded-lg shadow-lg border border-gray-light",
                  className
                )}
                role="menu"
                aria-hidden={!open}
              >
                {children}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

interface MenuItemProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}
export function MenuItem({
  children,
  onClick,
  disabled,
  className,
}: MenuItemProps) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={clsx(
        "px-4 py-2 m-2 rounded-md text-sm cursor-pointer hover:bg-gray-lighter transition-colors",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      role="menuitem"
      aria-disabled={disabled || undefined}
    >
      {children}
    </div>
  );
}

interface MenuSeparatorProps {
  className?: string;
}
export function MenuSeparator({ className }: MenuSeparatorProps) {
  return (
    <div
      className={clsx("border-t border-gray-light my-1", className)}
      role="separator"
    />
  );
}
