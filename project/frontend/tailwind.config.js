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
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#1e40af",
          900: "#0f172a",
        },
      },
      boxShadow: {
        card: "0 10px 30px -18px rgb(15 23 42 / 0.35)",
      },
      borderRadius: {
        card: "1rem",
      },
      spacing: {
        "section-y": "4rem",
      },
    },
  },
  plugins: [],
};
