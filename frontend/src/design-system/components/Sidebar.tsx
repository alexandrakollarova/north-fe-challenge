"use client";

import React, { useState } from "react";
import clsx from "clsx";
import Drawer from "./Drawer";
import { MenuIcon } from "lucide-react";
import Tooltip from "./Tooltip";

export interface SidebarNavItem {
  label: string;
  href?: string;
  active?: boolean;
  icon?: React.ElementType;
  section?: boolean;
  actions?: React.ReactNode;
  onClick?: () => void;
  id: string;
  bgColor: string;
  textColor: string;
  tooltip: string;
}

export interface SidebarProps {
  nav?: SidebarNavItem[];
  className?: string;
  children?: React.ReactNode; // For custom bottom content (e.g., storage card)
  /**
   * Optional action (e.g., button) to render as the last item in the nav list.
   */
  navAction?: React.ReactNode;
  /**
   * Title component to display in the mobile drawer header
   */
  titleComponent?: React.ReactNode;
  /**
   * Control drawer state externally
   */
  drawerOpen?: boolean;
  onDrawerToggle?: (open: boolean) => void;
  /**
   * Hide the mobile trigger button (useful when controlled by external component like Appbar)
   */
  hideMobileTrigger?: boolean;
  /** Tooltip state map for button ids */
  tooltipStates: Record<string, boolean>;
  /** Show a tooltip for a given id */
  showTooltip: (id: string) => void;
  /** Hide a tooltip for a given id */
  hideTooltip: (id: string) => void;
}

export default function Sidebar({
  children,
  nav,
  className = "",
  navAction,
  titleComponent = "Title",
  drawerOpen: externalDrawerOpen,
  onDrawerToggle,
  hideMobileTrigger = false,
  tooltipStates,
  showTooltip,
  hideTooltip,
}: SidebarProps) {
  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);

  const isDrawerOpen =
    externalDrawerOpen !== undefined ? externalDrawerOpen : internalDrawerOpen;
  const setDrawerOpen = onDrawerToggle || setInternalDrawerOpen;

  const navItems = (
    <nav className="flex-1 px-4 py-6 space-y-2">
      <ul className="space-y-1">
        {nav?.map((item, i) =>
          item.section ? (
            <li key={i}>
              <div className="px-3 py-2 text-xs font-semibold text-gray-dark uppercase tracking-wide opacity-70 cursor-default select-none">
                {item.label}
              </div>
            </li>
          ) : (
            <li key={i}>
              <div className="flex items-center group">
                {item.href ? (
                  <a
                    className={clsx(
                      "flex-1 block px-3 py-2 rounded-xl font-medium flex items-center transition",
                      item.active
                        ? "bg-gray-light text-gray-dark font-semibold"
                        : "text-gray-dark hover:bg-gray-light"
                    )}
                    href={item.href}
                    onClick={item.onClick}
                  >
                    {item.icon ? (
                      <item.icon
                        className={clsx("mr-2", item.textColor)}
                        size={16}
                      />
                    ) : null}
                    {item.label}
                  </a>
                ) : (
                  <div key={item.id} className="relative">
                    <button
                      className={`w-12 h-12 ${item.bgColor} rounded-lg flex items-center justify-center hover:opacity-90 transition-colors shadow-lg`}
                      onMouseEnter={() => showTooltip(item.id)}
                      onMouseLeave={() => hideTooltip(item.id)}
                    >
                      {item.icon ? (
                        <item.icon size={16} className={item.textColor} />
                      ) : null}
                    </button>
                    <Tooltip show={tooltipStates[item.id]} orientation="right">
                      {item.tooltip}
                    </Tooltip>
                  </div>
                )}
                {item.actions && <div>{item.actions}</div>}
              </div>
            </li>
          )
        )}
        {navAction && <li className="mt-2">{navAction}</li>}
      </ul>
    </nav>
  );

  const sidebarContent = (
    <aside
      className={clsx(
        `bg-gray-lighter border-r border-gray-light h-screen flex flex-col z-20 fixed left-0 top-0`,
        className
      )}
    >
      <div className="px-6 py-6">{titleComponent}</div>
      {navItems}
      {children && <div className="px-4 pb-6 mt-auto">{children}</div>}
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden md:block">{sidebarContent}</div>

      {/* Mobile trigger button - only show if not hidden */}
      {!hideMobileTrigger && (
        <div className="md:hidden fixed top-6 left-6 z-30">
          <button
            onClick={() => setDrawerOpen(true)}
            className="cursor-pointer transition"
            aria-label="Open menu"
          >
            <MenuIcon size={20} />
          </button>
        </div>
      )}

      {/* Mobile drawer - only shown on mobile */}
      <div className="md:hidden">
        <Drawer
          open={isDrawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={
            typeof titleComponent === "string" ? titleComponent : undefined
          }
        >
          <div className="flex flex-col h-full">
            {navItems}
            {children && <div className="px-4 pb-6 mt-auto">{children}</div>}
          </div>
        </Drawer>
      </div>
    </>
  );
}
