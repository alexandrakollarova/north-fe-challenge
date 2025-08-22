import React, { useState, useEffect } from "react";

/**
 * Appbar component for top navigation/header bar.
 * @param {AppbarProps} props - Appbar properties
 */

interface AppbarProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
}

/**
 * Props for Appbar component.
 * @typedef {Object} AppbarProps
 * @property {React.ReactNode} [left] - Optional left-side content.
 * @property {React.ReactNode} [right] - Optional right-side content.
 */

export default function Appbar({ left, right }: AppbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 0);
    };

    // Add scroll event listener
    window.addEventListener("scroll", handleScroll);

    // Check initial scroll position
    handleScroll();

    // Cleanup
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`bg-white dark:bg-gray-dark flex items-center justify-between px-6 py-4 fixed top-0 md:pl-24 w-screen z-20 transition-all duration-200 border-b border-gray-light ${
        isScrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="flex items-center gap-4">{left} </div>
      <div className="flex items-center gap-4">{right}</div>
    </header>
  );
}
