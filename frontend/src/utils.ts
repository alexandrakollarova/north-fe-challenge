import {
  Plus,
  MessageSquare,
  Search,
  BarChart3,
  Settings,
  Edit,
} from "lucide-react";

export const sidebarButtons = [
  {
    id: "new-chat",
    label: "New Chat",
    icon: Plus,
    bgColor: "bg-gray-light",
    textColor: "text-gray-dark",
    tooltip: "Demo Only",
    tooltipStates: {},
  },
  {
    id: "edit",
    label: "Edit",
    icon: Edit,
    bgColor: "bg-gray-light",
    textColor: "text-gray-dark",
    tooltip: "Demo Only",
    tooltipStates: {},
  },
  {
    id: "search",
    label: "Search",
    icon: Search,
    bgColor: "bg-gray-light",
    textColor: "text-gray-dark",
    tooltip: "Demo Only",
    tooltipStates: {},
  },
  {
    id: "chat-history",
    label: "Chat History",
    icon: MessageSquare,
    bgColor: "bg-accent",
    textColor: "text-white",
    tooltip: "Demo Only",
    tooltipStates: {},
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    bgColor: "bg-secondary",
    textColor: "text-white",
    tooltip: "Demo Only",
    tooltipStates: {},
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    bgColor: "bg-primary",
    textColor: "text-white",
    tooltip: "Demo Only",
    tooltipStates: {},
  },
];

export const suggestionButtons = [
  { id: "data-analysis", label: "Data Analysis" },
  { id: "research", label: "Research" },
  { id: "problem-solving", label: "Problem Solving" },
];
