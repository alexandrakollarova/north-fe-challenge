import React from "react";
import clsx from "clsx";

/**
 * Props for the Avatar component.
 */
export interface AvatarProps {
  /** The source URL for the avatar image. */
  src?: string;
  /** The alt text for the avatar image. */
  alt?: string;
  /** The size of the avatar. */
  size?: "sm" | "md" | "lg" | "xl";
  /** The fallback text to display when no image is provided. */
  fallback?: string;
  /** Additional CSS classes to apply. */
  className?: string;
}

/**
 * Avatar component for displaying user profile images or initials.
 *
 * @param props - The avatar component props
 * @param props.src - The source URL for the avatar image
 * @param props.alt - The alt text for the avatar image
 * @param props.size - The size of the avatar
 * @param props.fallback - The fallback text to display when no image is provided
 * @param props.className - Additional class names
 *
 * @example
 * ```tsx
 * <Avatar src="/user.jpg" alt="User" size="md" fallback="JD" />
 * ```
 */
export default function Avatar({
  src,
  alt,
  size = "md",
  fallback,
  className,
}: AvatarProps): React.ReactElement {
  const sizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
    xl: "w-16 h-16 text-xl",
  };

  if (src) {
    return (
      <img
        src={src}
        alt={alt || "Avatar"}
        className={clsx(
          "rounded-full object-cover",
          sizeClasses[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={clsx(
        "rounded-full bg-gray-light flex items-center justify-center font-medium text-gray-dark",
        sizeClasses[size],
        className
      )}
    >
      {fallback || "?"}
    </div>
  );
}
