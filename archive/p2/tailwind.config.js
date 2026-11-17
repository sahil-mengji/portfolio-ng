/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      colors: {
        "theme-blue": {
          50: "#f1f8fa",
          100: "#dbecf2",
          200: "#bbdae6",
          300: "#6faeca",
          400: "#5599bb",
          500: "#3a7da0",
          600: "#336787",
          700: "#2f556f",
          800: "#2d485d",
          900: "#293e50",
          950: "#172635",
        },
        "theme-orange": {
          50: "#fef4f2",
          100: "#fee7e2",
          200: "#fed4ca",
          300: "#fbb6a6",
          400: "#f78c72",
          500: "#ef7153",
          600: "#db4a27",
          700: "#b83b1d",
          800: "#98341c",
          900: "#7e301e",
          950: "#45150a",
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
