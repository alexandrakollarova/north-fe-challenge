import { useEffect, useState } from "react";
import { chatNonStreaming, chatStreaming } from "../lib/api";
import { Message } from "../../types";
import Sidebar from "../components/Sidebar";
import ChatArea from "./ChatArea";
import Appbar from "../design-system/components/Appbar";
import { MenuIcon, Brain, Settings } from "lucide-react";
import Tooltip from "../design-system/components/Tooltip";

// Local storage keys
const STREAMING_MODE_KEY = "ai-assistant-streaming-mode";

/**
 * ChatContainer component for managing the complete chat application state.
 *
 * Features:
 * - Centralized state management for the entire chat application
 * - Handles message history and conversation flow
 * - Manages API communication with streaming and non-streaming modes
 * - Controls Wikipedia tool integration
 * - Manages tooltip states across the application
 * - Handles error states and retry functionality
 * - Provides copy functionality for messages
 * - Responsive design with sidebar and mobile support
 * - Local storage persistence for user preferences
 *
 * State Management:
 * - Messages: Array of chat messages with user and AI responses
 * - Input: Current text input value
 * - Streaming mode: Toggle between streaming and one-shot responses
 * - Wikipedia tool: Toggle for Wikipedia search integration
 * - Loading states: Track API request status
 * - Tooltip states: Manage tooltip visibility across components
 * - Retry count: Track failed message attempts
 *
 * @example
 * ```tsx
 * <ChatContainer />
 * ```
 */
export default function ChatContainer() {
  // * State
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [useWiki, setUseWiki] = useState(false);
  const [streamingMode, setStreamingMode] = useState<"streaming" | "one-shot">(
    () => {
      const saved = localStorage.getItem(STREAMING_MODE_KEY);
      return (saved as "streaming" | "one-shot") || "streaming";
    }
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [tooltipStates, setTooltipStates] = useState<Record<string, boolean>>(
    {}
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const canSend =
    input.trim().length > 0 &&
    input.length < 4000 &&
    !isLoading &&
    !isStreaming;

  // * Functions
  const showTooltip = (id: string) =>
    setTooltipStates(prev => ({ ...prev, [id]: true }));
  const hideTooltip = (id: string) =>
    setTooltipStates(prev => ({ ...prev, [id]: false }));

  async function handleSend(retryAttempt = 0) {
    const content = input.trim();
    if (!content) return;

    // Clear input and add user message
    setInput("");
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content };
    setMessages(prev => [...prev, userMsg]);

    const shouldStream = streamingMode === "streaming";

    if (shouldStream) {
      setIsStreaming(true);
      const assistantId = crypto.randomUUID();
      setMessages(prev => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ]);

      // Announce AI response started to screen readers
      const announcement = document.createElement("div");
      announcement.setAttribute("aria-live", "polite");
      announcement.setAttribute("aria-atomic", "true");
      announcement.className = "sr-only";
      announcement.textContent = "AI response started";
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);

      try {
        // Convert messages to the format expected by the API
        const conversationHistory = messages
          .filter(msg => msg.role === "user" || msg.role === "assistant")
          .map(msg => ({
            role: msg.role,
            content: msg.content,
          }));

        await chatStreaming(
          {
            content,
            use_wikipedia_tool: useWiki,
            messages: conversationHistory, // Add this line
          },
          token => {
            setMessages(prev =>
              prev.map(m => {
                if (m.id === assistantId) {
                  // Append chunks as-is without any processing
                  const currentContent = m.content;
                  const newContent = currentContent + token;

                  return { ...m, content: newContent };
                }
                return m;
              })
            );
          },
          () => {
            setIsStreaming(false);
            setRetryCount(0); // Reset retry count on success

            // Smart paragraphs: Add readability pass at stream completion
            setMessages(prev =>
              prev.map(m => {
                if (m.id === assistantId) {
                  // Only insert breaks where double newlines already exist
                  const normalizedContent = m.content
                    .replace(/\r\n/g, "\n") // Normalize line endings
                    .replace(/\n{3,}/g, "\n\n") // Collapse 3+ newlines to 2
                    .replace(/\n+$/, "\n"); // Strip trailing newlines except one

                  return { ...m, content: normalizedContent };
                }
                return m;
              })
            );

            // Announce AI response completed and focus on new message
            setTimeout(() => {
              const announcement = document.createElement("div");
              announcement.setAttribute("aria-live", "polite");
              announcement.setAttribute("aria-atomic", "true");
              announcement.className = "sr-only";
              announcement.textContent = "AI response completed";
              document.body.appendChild(announcement);
              setTimeout(() => document.body.removeChild(announcement), 1000);

              // Focus on the new message for accessibility
              const messageElement = document.querySelector(
                `[data-message-id="${assistantId}"]`
              );
              if (messageElement) {
                (messageElement as HTMLElement).focus();
              }
            }, 100);
          },
          err => {
            setIsStreaming(false);
            const errorMsg = (err as Error).message || "Stream error";

            // Remove the empty assistant message
            setMessages(prev => prev.filter(m => m.id !== assistantId));

            // Add error message
            setMessages(prev => [
              ...prev,
              {
                id: crypto.randomUUID(),
                role: "error",
                content: errorMsg,
              },
            ]);

            // Auto-retry for network errors (max 3 attempts)
            if (
              (retryAttempt < 2 && errorMsg.includes("network")) ||
              errorMsg.includes("fetch")
            ) {
              setTimeout(
                () => {
                  setRetryCount(retryAttempt + 1);
                  handleSend(retryAttempt + 1);
                },
                1000 * (retryAttempt + 1)
              ); // Exponential backoff
            }
          }
        );
      } catch (err) {
        setIsStreaming(false);
        setMessages(prev => prev.filter(m => m.id !== assistantId));
        setMessages(prev => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "error",
            content: (err as Error).message || "Stream error",
          },
        ]);
      }
      return;
    }

    // Create a pending AI message with spinner
    const assistantId = crypto.randomUUID();
    setMessages(prev => [
      ...prev,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    // Announce AI response started to screen readers
    const announcement = document.createElement("div");
    announcement.setAttribute("aria-live", "polite");
    announcement.setAttribute("aria-atomic", "true");
    announcement.className = "sr-only";
    announcement.textContent = "AI response started";
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);

    try {
      setIsLoading(true);

      // Convert messages to the format expected by the API
      const conversationHistory = messages
        .filter(msg => msg.role === "user" || msg.role === "assistant")
        .map(msg => ({
          role: msg.role,
          content: msg.content,
        }));

      const response = await chatNonStreaming({
        content,
        use_wikipedia_tool: useWiki,
        messages: conversationHistory, // Add this line
      });

      // Replace the pending message with the full response
      setMessages(prev =>
        prev.map(m => (m.id === assistantId ? { ...m, content: response } : m))
      );
      setRetryCount(0); // Reset retry count on success

      // Announce AI response completed and focus on new message
      setTimeout(() => {
        const announcement = document.createElement("div");
        announcement.setAttribute("aria-live", "polite");
        announcement.setAttribute("aria-atomic", "true");
        announcement.className = "sr-only";
        announcement.textContent = "AI response completed";
        document.body.appendChild(announcement);
        setTimeout(() => document.body.removeChild(announcement), 1000);

        // Focus on the new message for accessibility
        const messageElement = document.querySelector(
          `[data-message-id="${assistantId}"]`
        );
        if (messageElement) {
          (messageElement as HTMLElement).focus();
        }
      }, 100);
    } catch (err) {
      // Remove the pending assistant message
      setMessages(prev => prev.filter(m => m.id !== assistantId));

      const errorMsg = (err as Error).message || "Request failed";
      setMessages(prev => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "error",
          content: errorMsg,
        },
      ]);

      // Auto-retry for network errors (max 3 attempts)
      if (
        retryAttempt < 2 &&
        (errorMsg.includes("network") || errorMsg.includes("fetch"))
      ) {
        setTimeout(
          () => {
            setRetryCount(retryAttempt + 1);
            handleSend(retryAttempt + 1);
          },
          1000 * (retryAttempt + 1)
        ); // Exponential backoff
      }
    } finally {
      setIsLoading(false);
    }
  }

  function copyMessage(text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  function handleRetry() {
    const lastUserMsg = messages
      .slice()
      .reverse()
      .find((msg: Message) => msg.role === "user");
    if (lastUserMsg) {
      // Directly resend the last user message without setting input
      const content = lastUserMsg.content;

      // Remove the last error message if it exists
      setMessages(prev => prev.filter(msg => msg.role !== "error"));

      const shouldStream = streamingMode === "streaming";

      if (shouldStream) {
        setIsStreaming(true);
        const assistantId = crypto.randomUUID();
        setMessages(prev => [
          ...prev,
          { id: assistantId, role: "assistant", content: "" },
        ]);

        // Convert messages to the format expected by the API
        const conversationHistory = messages
          .filter(msg => msg.role === "user" || msg.role === "assistant")
          .map(msg => ({
            role: msg.role,
            content: msg.content,
          }));

        chatStreaming(
          {
            content,
            use_wikipedia_tool: useWiki,
            messages: conversationHistory, // Add this line
          },
          token => {
            setMessages(prev =>
              prev.map(m => {
                if (m.id === assistantId) {
                  // Append chunks as-is without any processing
                  const currentContent = m.content;
                  const newContent = currentContent + token;

                  return { ...m, content: newContent };
                }
                return m;
              })
            );
          },
          () => {
            setIsStreaming(false);
            setRetryCount(0);
          },
          err => {
            setIsStreaming(false);
            const errorMsg = (err as Error).message || "Stream error";
            setMessages(prev => prev.filter(m => m.id !== assistantId));
            setMessages(prev => [
              ...prev,
              {
                id: crypto.randomUUID(),
                role: "error",
                content: errorMsg,
              },
            ]);
          }
        );
      } else {
        setIsLoading(true);
        // Convert messages to the format expected by the API
        const conversationHistory = messages
          .filter(msg => msg.role === "user" || msg.role === "assistant")
          .map(msg => ({
            role: msg.role,
            content: msg.content,
          }));

        chatNonStreaming({
          content,
          use_wikipedia_tool: useWiki,
          messages: conversationHistory, // Add this line
        })
          .then(response => {
            setMessages(prev => [
              ...prev,
              { id: crypto.randomUUID(), role: "assistant", content: response },
            ]);
            setRetryCount(0);
          })
          .catch(err => {
            const errorMsg = (err as Error).message || "Request failed";
            setMessages(prev => [
              ...prev,
              {
                id: crypto.randomUUID(),
                role: "error",
                content: errorMsg,
              },
            ]);
          })
          .finally(() => {
            setIsLoading(false);
          });
      }
    }
  }

  const handleSendWrapper = () => {
    handleSend();
  };
  // Persist streaming mode preference
  useEffect(() => {
    localStorage.setItem(STREAMING_MODE_KEY, streamingMode);
  }, [streamingMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + Enter to send
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (canSend) handleSend();
      }
      // Escape to clear input
      if (e.key === "Escape") {
        setInput("");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [canSend, input]);

  return (
    <>
      <Appbar
        left={
          <>
            <div className="md:hidden">
              <button
                onClick={() => setMobileDrawerOpen(true)}
                className="p-2 rounded-lg hover:bg-gray-light transition cursor-pointer"
                aria-label="Open menu"
              >
                <MenuIcon size={20} />
              </button>
            </div>
            <div className="flex items-center gap-2 hidden md:flex">
              <div className="bg-gradient rounded-md p-1">
                <Brain size={12} className="text-white" />
              </div>
              <h1 className="text-lg font-semibold text-gray-dark">
                AI Assistant
              </h1>
            </div>
          </>
        }
        right={
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors"
                onMouseEnter={() => showTooltip("header-settings")}
                onMouseLeave={() => hideTooltip("header-settings")}
              >
                <Settings size={16} className="text-gray-700" />
              </button>
              <Tooltip
                show={tooltipStates["header-settings"]}
                orientation="left"
              >
                Demo Only
              </Tooltip>
            </div>
          </div>
        }
      />

      <div className="min-h-screen flex pt-20 md:pt-0">
        <Sidebar
          tooltipStates={tooltipStates}
          showTooltip={showTooltip}
          hideTooltip={hideTooltip}
          drawerOpen={mobileDrawerOpen}
          onDrawerToggle={setMobileDrawerOpen}
          hideMobileTrigger={true}
        />

        <div className="flex-1 flex flex-col md:ml-16">
          <ChatArea
            messages={messages}
            input={input}
            setInput={setInput}
            canSend={canSend}
            isStreaming={isStreaming}
            onSend={handleSendWrapper}
            useWiki={useWiki}
            setUseWiki={setUseWiki}
            streamingMode={streamingMode}
            setStreamingMode={setStreamingMode}
            isLoading={isLoading}
            retryCount={retryCount}
            onCopy={copyMessage}
            onRetry={handleRetry}
            tooltipStates={tooltipStates}
            showTooltip={showTooltip}
            hideTooltip={hideTooltip}
          />
        </div>
      </div>
    </>
  );
}
