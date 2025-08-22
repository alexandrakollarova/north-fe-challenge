import { Brain } from "lucide-react";
import Tooltip from "../design-system/components/Tooltip";
import { WelcomeScreenProps } from "../../types";
import { suggestionButtons } from "../utils";

/**
 * WelcomeScreen component for the initial chat experience.
 *
 * Features:
 * - Displays welcome message with AI assistant branding
 * - Shows suggestion buttons for common use cases
 * - Tooltip support for interactive elements
 * - Responsive design with mobile-friendly layout
 * - Clean and modern UI design
 *
 * @param props - The welcome screen component props
 * @param props.tooltipStates - Tooltip states for various elements
 * @param props.showTooltip - Callback function to show a tooltip
 * @param props.hideTooltip - Callback function to hide a tooltip
 *
 * @example
 * ```tsx
 * <WelcomeScreen
 *   tooltipStates={tooltipStates}
 *   showTooltip={showTooltip}
 *   hideTooltip={hideTooltip}
 * />
 * ```
 */
export default function WelcomeScreen({
  tooltipStates,
  showTooltip,
  hideTooltip,
}: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center mt-32 text-center">
      <div className="bg-gradient rounded-full p-4 mb-6">
        <Brain size={32} className="text-white" />
      </div>
      <h2 className="text-2xl font-bold text-gray-dark mb-4">
        Welcome to AI Assistant
      </h2>
      <p className="text-gray max-w-md mb-8">
        I'm here to help you with analysis, generate reports, answer questions,
        and assist with various tasks. Start a conversation by typing a message
        below.
      </p>
      <div className="flex flex-col md:flex-row gap-3">
        {suggestionButtons.map(({ id, label }) => (
          <div key={id} className="relative">
            <button
              className="px-4 py-2 bg-gray-light text-gray-dark rounded-full text-sm font-medium hover:bg-gray-light hover:-translate-y-0.5 transition-all duration-200"
              onMouseEnter={() => showTooltip(id)}
              onMouseLeave={() => hideTooltip(id)}
            >
              {label}
            </button>
            <Tooltip show={tooltipStates[id]} orientation="bottom">
              Demo Only
            </Tooltip>
          </div>
        ))}
      </div>
    </div>
  );
}
