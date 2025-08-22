import React, { useState, useEffect } from "react";

/**
 * Props for the Appbar component.
 */
export interface AppbarProps {
  /** Optional left-side content. */
  left?: React.ReactNode;
  /** Optional right-side content. */
  right?: React.ReactNode;
}

/**
 * Appbar component for top navigation/header bar with scroll detection.
 *
 * @param props - The appbar component props
 * @param props.left - Optional left-side content
 * @param props.right - Optional right-side content
 *
 * @example
 * ```tsx
 * <Appbar
 *   left={<Logo />}
 *   right={<UserMenu />}
 * />
 * ```
 */
export default function Appbar({
  left,
  right,
}: AppbarProps): React.ReactElement {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 0);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`bg-white dark:bg-gray-dark flex items-center justify-between px-6 py-4 fixed top-0 md:pl-24 w-screen z-20 transition-all duration-200 border-b border-gray-light ${
        isScrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="flex items-center gap-4">{left}</div>
      <div className="flex items-center gap-4">{right}</div>
    </header>
  );
}
