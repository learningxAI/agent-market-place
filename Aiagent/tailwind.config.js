/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12161C",
        paper: "#F6F5F1",
        card: "#FBFAF7",
        line: "#DEDACF",
        muted: "#8A8578",
        signal: "#E8A33D",
        good: "#2F6B3A",
        bad: "#9B3B33",
      },
      fontFamily: {
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};
