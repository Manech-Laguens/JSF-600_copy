/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        
        discord: {
          gray: '#313338',
          dark: '#2B2D31',
          black: '#1E1F22',
          blue: '#5865F2',
          green: '#23A559',
        }
      }
    },
  },
  plugins: [],
}