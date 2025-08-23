import React, { useState } from "react";
import clsx from "clsx";

interface AvatarProps {
  src?: string;
  alt?: string;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

// Helper function to generate initials from name
const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map(word => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const sizeClasses = {
  sm: "w-6 h-6 text-xs",
  md: "w-8 h-8 text-sm",
  lg: "w-12 h-12 text-base",
};

export default function Avatar({
  src,
  alt,
  name,
  size = "md",
  className,
}: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  // If no src or image failed to load, show initials
  if (!src || imageError) {
    return (
      <div
        className={clsx(
          "rounded-full bg-gray-200 border border-gray-300 flex items-center justify-center font-medium text-gray-700",
          sizeClasses[size],
          className
        )}
      >
        {getInitials(name)}
      </div>
    );
  }

  // Show image if available
  return (
    <img
      src={src}
      alt={alt || name}
      className={clsx(
        "rounded-full object-cover border border-gray-200",
        sizeClasses[size],
        className
      )}
      onError={() => setImageError(true)}
    />
  );
}
