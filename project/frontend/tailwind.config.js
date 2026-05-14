/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}", // Include all JS/TS/JSX/TSX files in src
    "./index.html", // Include index.html
    "./public/**/*.{html,js,ts,jsx,tsx}", // Include public folder files
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      fontSize: {
        base: "clamp(14px, 1.5vw + 8px, 16px)",
        "4xl": "clamp(2.5rem, 5vw + 1rem, 3.75rem)",
        "3xl": "clamp(2rem, 4vw + 1rem, 3rem)",
        "2xl": "clamp(1.5rem, 3vw + 1rem, 2.25rem)",
      },
      spacing: { "section-y": "clamp(3rem, 6vw + 1rem, 4rem)" },
    },
  },
  plugins: [],
};
