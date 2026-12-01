/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        nexora: {
          midnight: '#080D1B',
          graphite: '#171C2C',
          sapphire: '#3468F5',
          violet: '#8057E7',
          cyan: '#17C5E8',
          platinum: '#F2F4FA',
          silver: '#9CA6BD'
        },
        mac: {
          dark: '#080D1B',
          editor: '#0d1222',
          sidebar: '#12172a',
          activity: '#171c2c',
          border: '#232a42',
          accent: '#3468F5',
          xcode: {
            bg: '#0c101f',
            sidebar: '#11162a',
            tab: '#0e1324',
            activeTab: '#171d34',
            border: '#212842',
            accent: '#3468F5'
          }
        }
      },
      fontFamily: {
        mono: ['Menlo', 'Monaco', 'Consolas', '"Courier New"', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', 'Helvetica', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
