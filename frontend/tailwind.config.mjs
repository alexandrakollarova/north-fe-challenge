import preset from "./src/design-system/tailwind.preset";

/** @type {import('tailwindcss').Config} */
const config = {
  presets: [preset],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
};

export default config;
