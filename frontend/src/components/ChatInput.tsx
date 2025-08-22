import { Send, Settings2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Textarea from "../design-system/components/Textarea";
import Tooltip from "../design-system/components/Tooltip";
import Menu, {
  MenuItem,
  MenuSeparator,
} from "../design-system/components/Menu";
import RadioGroup from "../design-system/components/RadioGroup";
import Radio from "../design-system/components/Radio";
import Checkbox from "../design-system/components/Checkbox";

interface ChatInputProps {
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
  messagesCount?: number; // Add this to track when messages change
}

export default function ChatInput({
  input,
  setInput,
  canSend,
  onSend,
  useWiki,
  setUseWiki,
  streamingMode,
  setStreamingMode,
  isLoading,
  isStreaming,
  tooltipStates,
  showTooltip,
  hideTooltip,
  messagesCount = 0,
}: ChatInputProps) {
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`; // Max height of 5 rows
    }
  }, [input]);

  // Maintain focus after receiving a response
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea && !isStreaming && !isLoading) {
      // Small delay to ensure the component has finished updating
      const timeoutId = setTimeout(() => {
        textarea.focus();
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [messagesCount, isStreaming, isLoading]);

  return (
    <div className="bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSend();
              }
            }}
            fullWidth
            maxLength={4000}
            rows={1}
            maxRows={5}
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
            <Menu
              trigger={
                <button className="w-6 h-6 text-gray hover:text-gray-dark transition-colors">
                  <Settings2 size={16} />
                </button>
              }
              open={toolsMenuOpen}
              onOpenChange={setToolsMenuOpen}
            >
              <div className="px-4 py-2 border-b border-gray-light">
                <h3 className="text-sm font-medium text-gray-dark">Tools</h3>
              </div>

              <div className="px-4 pt-4">
                <h3 className="text-sm font-medium text-gray-dark">
                  Response Mode
                </h3>
              </div>

              <MenuItem
                onClick={() =>
                  !isLoading && !isStreaming && setStreamingMode("streaming")
                }
                disabled={isLoading || isStreaming}
              >
                <div className="flex items-center gap-3">
                  <Radio
                    value="streaming"
                    checked={streamingMode === "streaming"}
                    onChange={() =>
                      !isLoading &&
                      !isStreaming &&
                      setStreamingMode("streaming")
                    }
                    disabled={isLoading || isStreaming}
                  />
                  <span className="text-sm">
                    Streaming (shows the answer as it's generated)
                  </span>
                </div>
              </MenuItem>

              <MenuItem
                onClick={() =>
                  !isLoading && !isStreaming && setStreamingMode("one-shot")
                }
                disabled={isLoading || isStreaming}
              >
                <div className="flex items-center gap-3">
                  <Radio
                    value="one-shot"
                    checked={streamingMode === "one-shot"}
                    onChange={() =>
                      !isLoading && !isStreaming && setStreamingMode("one-shot")
                    }
                    disabled={isLoading || isStreaming}
                  />
                  <span className="text-sm">
                    One-shot (returns the full answer at once)
                  </span>
                </div>
              </MenuItem>

              <MenuSeparator />

              <MenuItem>
                <Checkbox
                  label="Wikipedia tool"
                  checked={useWiki}
                  onChange={(e) => setUseWiki(e.target.checked)}
                  disabled={isLoading || isStreaming}
                  className="text-sm"
                />
              </MenuItem>
            </Menu>

            <Tooltip show={tooltipStates["chat-tools"]} orientation="left">
              Tools
            </Tooltip>
          </div>
        </div>

        {/* Send Button */}
        <div className="relative hidden md:block">
          <button
            className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200 ${
              canSend
                ? "bg-gradient hover:opacity-90 shadow-lg hover:shadow-xl"
                : "bg-gray-200 cursor-not-allowed opacity-50"
            }`}
            onClick={() => canSend && onSend(true)}
            disabled={!canSend || input.length >= 4000}
            onMouseEnter={() => showTooltip("send")}
            onMouseLeave={() => hideTooltip("send")}
          >
            <Send
              size={18}
              className={`${
                canSend ? "text-white" : "text-gray-400"
              } transition-transform duration-200 ${
                canSend ? "hover:translate-x-0.5" : ""
              }`}
            />
          </button>
          <Tooltip show={tooltipStates["send"]} orientation="left">
            {canSend ? "Send message" : "Type a message to send"}
          </Tooltip>
        </div>
      </div>
      <div className="flex flex-col items-center md:flex-row gap-4 text-xs text-gray">
        <span className={input.length >= 4000 ? "text-error" : ""}>
          {input.length}/4000 characters
        </span>
        <span className="hidden md:block">
          Press Enter to send, Shift+Enter for new line
        </span>
      </div>
    </div>
  );
}
