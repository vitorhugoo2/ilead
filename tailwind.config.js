/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Identidade iLead — "mapa à noite": verde-profundo + menta + âmbar.
        base: "#07110D",
        panel: "#0E1B15",
        panel2: "#14241C",
        border: "#22392E",
        accent: "#3DDC97",
        accentDark: "#25B978",
        signal: "#FFC24B",
        cream: "#F4F1E6",
        muted: "#9DB3A8",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
