/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: "#f6efe3",
        ink: "#2d1f1a",
        champagne: "#f3e9d2"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.16)"
      }
    }
  },
  plugins: []
};