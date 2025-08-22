import { useRef, useEffect, useLayoutEffect, useState } from "react";
import WelcomeScreen from "../components/WelcomeScreen";
import Message from "../components/Message";
import TypingIndicator from "../components/TypingIndicator";
import ChatInput from "../components/ChatInput";
import { ChatAreaProps } from "../../types";

/**
 * ChatArea container component for managing the main chat interface.
 *
 * Features:
 * - Displays messages with proper scrolling behavior
 * - Auto-scrolls to bottom on new messages
 * - Shows typing indicator during AI streaming
 * - Manages scroll position and pinned state
 * - Handles message rendering and input management
 * - Responsive design with mobile support
 * - Performance optimized with requestAnimationFrame
 *
 * @param props - The chat area component props
 * @param props.messages - Array of messages to display
 * @param props.input - The current input value
 * @param props.setInput - Callback function to update the input value
 * @param props.canSend - Whether the send button should be enabled
 * @param props.isStreaming - Whether the AI is currently streaming
 * @param props.onSend - Callback function when send is clicked
 * @param props.useWiki - Whether Wikipedia tool is enabled
 * @param props.setUseWiki - Callback function to toggle Wikipedia tool
 * @param props.streamingMode - The current streaming mode
 * @param props.setStreamingMode - Callback function to update streaming mode
 * @param props.isLoading - Whether a request is currently loading
 * @param props.retryCount - The number of retry attempts
 * @param props.onCopy - Callback function when copy is clicked
 * @param props.onRetry - Callback function when retry is clicked
 * @param props.tooltipStates - Tooltip states for various elements
 * @param props.showTooltip - Callback function to show a tooltip
 * @param props.hideTooltip - Callback function to hide a tooltip
 *
 * @example
 * ```tsx
 * <ChatArea
 *   messages={messages}
 *   input={input}
 *   setInput={setInput}
 *   canSend={canSend}
 *   isStreaming={isStreaming}
 *   onSend={handleSend}
 *   useWiki={useWiki}
 *   setUseWiki={setUseWiki}
 *   streamingMode="streaming"
 *   setStreamingMode={setStreamingMode}
 *   isLoading={false}
 *   retryCount={0}
 *   onCopy={handleCopy}
 *   onRetry={handleRetry}
 *   tooltipStates={tooltipStates}
 *   showTooltip={showTooltip}
 *   hideTooltip={hideTooltip}
 * />
 * ```
 */
export default function ChatArea(props: ChatAreaProps) {
  const {
    messages,
    input,
    setInput,
    canSend,
    isStreaming,
    onSend,
    useWiki,
    setUseWiki,
    streamingMode,
    setStreamingMode,
    isLoading,
    retryCount,
    onCopy,
    onRetry,
    tooltipStates,
    showTooltip,
    hideTooltip,
  } = props;

  // * Refs
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bottomSentinelRef = useRef<HTMLDivElement>(null);

  // * States
  const [isPinned, setIsPinned] = useState(true);
  const raf = useRef<number | null>(null);

  // * Functions
  // Only one scroll per frame; scroll TO the sentinel (more stable than scrollHeight)
  const scheduleScrollToBottom = (behavior: ScrollBehavior) => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      bottomSentinelRef.current?.scrollIntoView({
        block: "end",
        inline: "nearest",
        behavior,
      });
      raf.current = null;
    });
  };

  // Detect "at bottom" with IntersectionObserver
  useEffect(() => {
    const root = scrollerRef.current;
    const sentinel = bottomSentinelRef.current;
    if (!root || !sentinel) return;

    const io = new IntersectionObserver(
      entries => setIsPinned(entries[0]?.isIntersecting ?? false),
      { root, threshold: 0.999 } // be strict: almost fully visible
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  // ResizeObserver: whenever content grows, keep bottom in view
  useEffect(() => {
    const target = contentRef.current;
    if (!target || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => {
      // While streaming we *always* keep the bottom visible;
      // use "auto" to avoid animating every token append.
      if (isStreaming || isPinned) {
        scheduleScrollToBottom(isStreaming ? "auto" : "smooth");
      }
    });
    ro.observe(target);
    return () => ro.disconnect();
  }, [isPinned, isStreaming]);

  // When a user message is added (send), snap to bottom smoothly once.
  useLayoutEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === "user") {
      scheduleScrollToBottom("smooth");
    }
  }, [messages.length]);

  // When streaming finishes, do one final smooth align.
  useEffect(() => {
    if (!isStreaming && isPinned) {
      scheduleScrollToBottom("smooth");
    }
  }, [isStreaming, isPinned]);

  return (
    <main className="flex-1 flex flex-col mt-16 h-screen">
      {/* Scroll area */}
      <div
        ref={scrollerRef}
        className="flex-1 overflow-y-auto px-8 pt-4 pb-28 overscroll-contain"
        style={{ scrollbarGutter: "stable both-edges" }} // prevents layout shift when scrollbar appears
      >
        <div ref={contentRef}>
          {messages.length === 0 ? (
            <WelcomeScreen
              tooltipStates={tooltipStates}
              showTooltip={showTooltip}
              hideTooltip={hideTooltip}
            />
          ) : (
            <ul className="space-y-6">
              {messages.map(message => (
                <Message
                  key={message.id}
                  message={message}
                  retryCount={retryCount}
                  onCopy={onCopy}
                  onRetry={onRetry}
                  useWiki={useWiki}
                  isStreaming={isStreaming}
                />
              ))}
            </ul>
          )}

          {/* Keep a stable-height typing row to avoid height jitter */}
          {isStreaming && <TypingIndicator />}

          {/* Bottom sentinel (must be last) */}
          <div ref={bottomSentinelRef} aria-hidden className="h-0" />
        </div>
      </div>

      {/* Sticky composer (no lateral shift) */}
      <div className="sticky bottom-0 bg-white ml-4">
        <ChatInput
          input={input}
          setInput={setInput}
          canSend={canSend}
          onSend={onSend}
          useWiki={useWiki}
          setUseWiki={setUseWiki}
          streamingMode={streamingMode}
          setStreamingMode={setStreamingMode}
          isLoading={isLoading}
          isStreaming={isStreaming}
          tooltipStates={tooltipStates}
          showTooltip={showTooltip}
          hideTooltip={hideTooltip}
          messagesCount={messages.length}
        />
      </div>
    </main>
  );
}
