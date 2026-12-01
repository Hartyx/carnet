/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        creme: "#F8F5EF",
        beige: "#E9DFD0",
        terracotta: {
          DEFAULT: "#B66A4A",
          dark: "#9B5639",
          light: "#C98264",
        },
        or: {
          DEFAULT: "#C5933A",
          light: "#DFB464",
        },
        marron: {
          DEFAULT: "#40332B",
          light: "#5C4A3F",
        },
        noir: "#242321",
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "Georgia", "Cambria", "serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 20px 50px -20px rgba(64, 51, 43, 0.12)",
        card: "0 10px 30px -12px rgba(36, 35, 33, 0.08)",
      },
    },
  },
  plugins: [],
};
