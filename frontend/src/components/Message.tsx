import { Copy, RefreshCw, Check, Loader2, Search } from "lucide-react";
import { useState } from "react";
import Avatar from "../design-system/components/Avatar";
import MarkdownRenderer from "../design-system/components/MarkdownRenderer";
import Tooltip from "../design-system/components/Tooltip";
import { Message as MessageType } from "../types/chat";
import Alert from "../design-system/components/Alert";

interface MessageProps {
  message: MessageType;
  retryCount?: number;
  onCopy: (text: string) => void;
  onRetry: () => void;
  useWiki?: boolean;
  isStreaming?: boolean;
}

export default function Message({
  message,
  retryCount = 0,
  onCopy,
  onRetry,
  useWiki = false,
  isStreaming = false,
}: MessageProps) {
  // * States
  const [copied, setCopied] = useState(false);
  const [tooltipStates, setTooltipStates] = useState({
    copy: false,
    retry: false,
  });

  const isUser = message.role === "user";
  const isError = message.role === "error";

  // * Functions
  const handleCopy = () => {
    onCopy(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const showTooltip = (id: string) => {
    setTooltipStates((prev) => ({ ...prev, [id]: true }));
  };

  const hideTooltip = (id: string) => {
    setTooltipStates((prev) => ({ ...prev, [id]: false }));
  };

  // * Styles
  const getMessageStyles = () => {
    if (isUser) {
      return "bg-gray-lighter text-gray-dark mr-2";
    } else if (isError) {
      return "border border-error bg-error/20 text-error";
    } else {
      return "bg-transparent text-gray-dark";
    }
  };

  const getAvatarStyles = () => {
    if (isUser) {
      return "bg-info-dark text-white";
    } else {
      return "bg-primary rounded-md text-white";
    }
  };

  return (
    <li
      className="group focus:outline-none"
      data-message-id={message.id}
      tabIndex={-1}
    >
      <div
        className={`flex items-start gap-2 ${isUser ? "flex-row-reverse" : ""}`}
      >
        <Avatar
          name={isUser ? "User" : "AI"}
          size="md"
          className={getAvatarStyles()}
        />
        <div
          className={`rounded-2xl px-4 py-1 max-w-[85%] ${getMessageStyles()}`}
        >
          {message.role === "assistant" ? (
            <div className="whitespace-pre-wrap overflow-wrap-anywhere">
              {message.content === "" ? (
                <div className="flex items-center gap-2 py-2">
                  <Loader2 size={16} className="animate-spin text-gray" />
                  <span className="text-gray">Thinking...</span>
                </div>
              ) : (
                <div className="whitespace-pre-wrap overflow-wrap-anywhere">
                  <MarkdownRenderer content={message.content} />
                </div>
              )}
            </div>
          ) : (
            <div className="text-gray-dark whitespace-pre-wrap overflow-wrap-anywhere py-1">
              {message.content}
            </div>
          )}
        </div>
      </div>

      {!isUser && (
        <div
          className={`transition flex items-center gap-4 mt-2 ml-12 text-xs text-gray`}
        >
          <div className="relative">
            <button
              className="hover:text-gray-dark"
              onClick={handleCopy}
              onMouseEnter={() => showTooltip("copy")}
              onMouseLeave={() => hideTooltip("copy")}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
            <Tooltip show={tooltipStates.copy} orientation="top">
              {copied ? "Copied!" : "Copy message"}
            </Tooltip>
          </div>

          {!isError ? (
            <div className="relative">
              <button
                className="hover:text-gray-dark"
                onClick={onRetry}
                onMouseEnter={() => showTooltip("retry")}
                onMouseLeave={() => hideTooltip("retry")}
              >
                <RefreshCw size={16} />
              </button>
              <Tooltip show={tooltipStates.retry} orientation="top">
                Retry message
              </Tooltip>
            </div>
          ) : (
            <Alert severity="error">Retrying... ({retryCount}/3)</Alert>
          )}

          {/* Add Wikipedia indicator - only show when streaming */}
          {useWiki && isStreaming && message.role === "assistant" && (
            <div className="flex items-center gap-2 text-sm text-gray">
              <Search size={16} className="animate-pulse" />
              <span>Searching Wikipedia...</span>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
