/**
 * TypingIndicator component for showing AI typing animation.
 *
 * Features:
 * - Animated dots to indicate AI is processing
 * - Styled to match the chat message layout
 * - Responsive design with proper spacing
 * - Smooth animations with staggered delays
 *
 * @example
 * ```tsx
 * <TypingIndicator />
 * ```
 */
export default function TypingIndicator() {
  return (
    <div className="flex items-start gap-2 ml-8 mt-4">
      <div className="text-gray rounded-2xl px-4 py-3 max-w-[85%]">
        <div className="flex items-center gap-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-lighter rounded-full animate-bounce"></div>
            <div
              className="w-2 h-2 bg-gray-light rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            ></div>
            <div
              className="w-2 h-2 bg-gray rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            ></div>
          </div>
          <span className="text-sm">AI is typing...</span>
        </div>
      </div>
    </div>
  );
}
