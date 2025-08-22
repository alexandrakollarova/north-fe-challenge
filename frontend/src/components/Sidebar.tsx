import {
  Plus,
  MessageSquare,
  Search,
  BarChart3,
  Settings,
  Edit,
} from "lucide-react";
import DSSidebar from "../design-system/components/Sidebar";

interface SidebarProps {
  tooltipStates: Record<string, boolean>;
  showTooltip: (id: string) => void;
  hideTooltip: (id: string) => void;
  drawerOpen?: boolean;
  onDrawerToggle?: (open: boolean) => void;
  hideMobileTrigger?: boolean;
}

export default function Sidebar({
  tooltipStates,
  showTooltip,
  hideTooltip,
  drawerOpen,
  onDrawerToggle,
  hideMobileTrigger,
}: SidebarProps) {
  const sidebarButtons = [
    {
      id: "new-chat",
      icon: Plus,
      bgColor: "bg-gray-light",
      textColor: "text-gray-dark",
      tooltip: "New Chat",
    },
    {
      id: "edit",
      icon: Edit,
      bgColor: "bg-gray-light",
      textColor: "text-gray-dark",
      tooltip: "Edit",
    },
    {
      id: "search",
      icon: Search,
      bgColor: "bg-gray-light",
      textColor: "text-gray-dark",
      tooltip: "Search",
    },
    {
      id: "chat-history",
      icon: MessageSquare,
      bgColor: "bg-accent",
      textColor: "text-white",
      tooltip: "Chat History",
    },
    {
      id: "analytics",
      icon: BarChart3,
      bgColor: "bg-secondary",
      textColor: "text-white",
      tooltip: "Analytics",
    },
    {
      id: "settings",
      icon: Settings,
      bgColor: "bg-primary",
      textColor: "text-white",
      tooltip: "Settings",
    },
  ];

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
