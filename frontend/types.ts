export type Message = {
  id: string;
  role: "user" | "assistant" | "error";
  content: string;
};

/**
 * Props for the Message component.
 */
export interface MessageProps {
  message: Message;
  retryCount?: number;
  onCopy: (text: string) => void;
  onRetry: () => void;
  useWiki?: boolean;
  isStreaming?: boolean;
}

/**
 * Props for the ChatInput component.
 */
export interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  canSend: boolean;
  onSend: (stream?: boolean) => void;
  useWiki: boolean;
  setUseWiki: (value: boolean) => void;
  streamingMode: "streaming" | "one-shot";
  setStreamingMode: (mode: "streaming" | "one-shot") => void;
  isLoading: boolean;
  isStreaming: boolean;
  tooltipStates: Record<string, boolean>;
  showTooltip: (id: string) => void;
  hideTooltip: (id: string) => void;
  messagesCount?: number;
}

/**
 * Props for the Sidebar component.
 */
export interface SidebarProps {
  tooltipStates: Record<string, boolean>;
  showTooltip: (id: string) => void;
  hideTooltip: (id: string) => void;
  drawerOpen?: boolean;
  onDrawerToggle?: (open: boolean) => void;
  hideMobileTrigger?: boolean;
}

/**
 * Props for the WelcomeScreen component.
 */
export interface WelcomeScreenProps {
  tooltipStates: Record<string, boolean>;
  showTooltip: (id: string) => void;
  hideTooltip: (id: string) => void;
}

/**
 * Props for the ChatArea component.
 */
export interface ChatAreaProps {
  messages: Message[];
  input: string;
  setInput: (value: string) => void;
  canSend: boolean;
  isStreaming: boolean;
  onSend: (stream?: boolean) => void;
  useWiki: boolean;
  setUseWiki: (value: boolean) => void;
  streamingMode: "streaming" | "one-shot";
  setStreamingMode: (mode: "streaming" | "one-shot") => void;
  isLoading: boolean;
  retryCount: number;
  onCopy: (text: string) => void;
  onRetry: () => void;
  tooltipStates: Record<string, boolean>;
  showTooltip: (id: string) => void;
  hideTooltip: (id: string) => void;
}
