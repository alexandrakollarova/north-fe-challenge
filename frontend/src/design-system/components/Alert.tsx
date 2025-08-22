import React from "react";
import { CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";

/**
 * Map of severity levels to their corresponding icons and styles.
 */
const severityMap = {
  success: {
    icon: CheckCircle,
    bg: "bg-success-light",
    text: "text-white",
  },
  error: {
    icon: AlertCircle,
    bg: "bg-error-light",
    text: "text-white",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-warning-light",
    text: "text-white",
  },
  info: {
    icon: Info,
    bg: "bg-info-light",
    text: "text-white",
  },
};

/**
 * Available alert severity levels.
 */
export type AlertSeverity = keyof typeof severityMap;

/**
 * Props for the Alert component.
 */
export interface AlertProps {
  /** The severity level of the alert. */
  severity: AlertSeverity;
  /** The content to display in the alert. */
  children: React.ReactNode;
  /** Additional CSS classes to apply. */
  className?: string;
}

/**
 * Alert component for displaying status messages with different severity levels.
 *
 * @param props - The alert component props
 * @param props.severity - The severity level of the alert
 * @param props.children - The content to display in the alert
 * @param props.className - Additional class names
 *
 * @example
 * ```tsx
 * <Alert severity="success">
 *   Your changes have been saved successfully!
 * </Alert>
 * ```
 */
export default function Alert({
  severity,
  children,
  className,
}: AlertProps): React.ReactElement {
  const { icon: Icon, bg, text } = severityMap[severity];
  return (
    <div
      className={`flex items-center gap-3 rounded-md px-4 py-3 ${bg} ${text} ${
        className || ""
      }`}
    >
      <Icon className="w-5 h-5" aria-hidden="true" />
      <span className="text-sm font-medium">{children}</span>
    </div>
  );
}
