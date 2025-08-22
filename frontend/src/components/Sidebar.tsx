import DSSidebar from "../design-system/components/Sidebar";
import { SidebarProps } from "../../types";
import { sidebarButtons } from "../utils";

/**
 * Sidebar component for chat settings and controls.
 *
 * Features:
 * - Responsive sidebar with mobile drawer support
 * - Tooltip management for interactive elements
 * - External drawer state control
 * - Mobile trigger visibility control
 * - Navigation buttons with icons and tooltips
 *
 * @param props - The sidebar component props
 * @param props.tooltipStates - Tooltip states for various elements
 * @param props.showTooltip - Callback function to show a tooltip
 * @param props.hideTooltip - Callback function to hide a tooltip
 * @param props.drawerOpen - Control drawer state externally
 * @param props.onDrawerToggle - Callback function when drawer state changes
 * @param props.hideMobileTrigger - Whether to hide the mobile trigger button
 *
 * @example
 * ```tsx
 * <Sidebar
 *   tooltipStates={tooltipStates}
 *   showTooltip={showTooltip}
 *   hideTooltip={hideTooltip}
 *   drawerOpen={drawerOpen}
 *   onDrawerToggle={setDrawerOpen}
 *   hideMobileTrigger={false}
 * />
 * ```
 */
export default function Sidebar({
  tooltipStates,
  showTooltip,
  hideTooltip,
  drawerOpen,
  onDrawerToggle,
  hideMobileTrigger = false,
}: SidebarProps) {
  return (
    <DSSidebar
      titleComponent={<div className="sr-only">Chat Assistant</div>}
      drawerOpen={drawerOpen}
      onDrawerToggle={onDrawerToggle}
      hideMobileTrigger={hideMobileTrigger}
      tooltipStates={tooltipStates}
      showTooltip={showTooltip}
      hideTooltip={hideTooltip}
      nav={sidebarButtons}
    />
  );
}
