import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        charcoal: {
          bg: "#101114",
          sidebar: "#111216",
          card: "#191B20",
          border: "#292C32",
          accent: "#A52832",
          text: "#F5F5F5",
          muted: "#9CA3AF",
        },
      },
    },
  },
  plugins: [],
};
export default config;
