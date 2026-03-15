/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6',
        primaryHover: '#2563eb',
        darkbg: '#0f172a',
        darkcard: '#1e293b',
        darkborder: '#334155'
      }
    },
  },
  plugins: [],
}
