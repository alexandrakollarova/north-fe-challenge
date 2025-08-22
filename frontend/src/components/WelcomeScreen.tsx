import { Brain } from "lucide-react";
import Tooltip from "../design-system/components/Tooltip";

interface WelcomeScreenProps {
  tooltipStates: Record<string, boolean>;
  showTooltip: (id: string) => void;
  hideTooltip: (id: string) => void;
}

export default function WelcomeScreen({
  tooltipStates,
  showTooltip,
  hideTooltip,
}: WelcomeScreenProps) {
  const suggestionButtons = [
    { id: "data-analysis", label: "Data Analysis" },
    { id: "research", label: "Research" },
    { id: "problem-solving", label: "Problem Solving" },
  ];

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
