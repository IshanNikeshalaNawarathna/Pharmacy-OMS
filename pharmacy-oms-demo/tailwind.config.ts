import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13233B",
        paper: "#F6F7F5",
        muted: "#5F6B7A",
        line: "#E2E6E9",
        teal: { DEFAULT: "#0E7C7B", soft: "#E4F2F1", deep: "#0A5C5B" },
      },
      fontFamily: {
        sans: [
          "\"IBM Plex Sans\"",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
