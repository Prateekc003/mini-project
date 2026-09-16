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
        brand: {
          dark: "#0B132B",
          card: "#1C2541",
          border: "#3A506B",
          accent: "#48E5C2",
        },
        alert: {
          critical: "#FF4D4D",
          high: "#FF7675",
          medium: "#FDCB6E",
          low: "#00CEC9",
          safe: "#0984E3",
          gray: "#B2BEC3",
        }
      },
    },
  },
  plugins: [],
};
export default config;
