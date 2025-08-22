import React from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const severityMap = {
  success: {
    icon: CheckCircle,
    bg: 'bg-success-light',
    text: 'text-white',
  },
  error: {
    icon: AlertCircle,
    bg: 'bg-error-light',
    text: 'text-white',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-warning-light',
    text: 'text-white',
  },
  info: {
    icon: Info,
    bg: 'bg-info-light',
    text: 'text-white',
  },
};

export type AlertSeverity = keyof typeof severityMap;

/**
 * Props for Alert component.
 * @typedef {Object} AlertProps
 * @property {AlertSeverity} severity - The alert status (success, error, warning, info).
 * @property {React.ReactNode} children - The alert content.
 * @property {string} [className] - Additional class names.
 */
export interface AlertProps {
  severity: AlertSeverity;
  children: React.ReactNode;
  className?: string;
}

export default function Alert({ severity, children, className }: AlertProps) {
  const { icon: Icon, bg, text } = severityMap[severity];
  return (
    <div className={`flex items-center gap-3 rounded-md px-4 py-3 ${bg} ${text} ${className || ''}`}>
      <Icon className="w-5 h-5" aria-hidden="true" />
      <span className="text-sm font-medium">{children}</span>
    </div>
  );
} 