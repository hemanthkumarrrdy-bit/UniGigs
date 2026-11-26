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
        // Primary Crimson Red (#A4002B)
        primary: {
          50: '#fdf2f4',
          100: '#fce4e8',
          200: '#f8ccd5',
          300: '#f199ac',
          400: '#e45778',
          500: '#c71343',
          600: '#A4002B', // Brand Crimson Red
          700: '#850022',
          800: '#64001D', // Dark Burgundy
          900: '#450014', // Deep Wine
          950: '#26000b',
        },
        // Secondary Soft Rose (#D5B1A0)
        secondary: {
          50: '#FAF5F2',  // Pale Background
          100: '#f4eae5',
          200: '#E9D3C9', // Light Rose
          300: '#dec2b4',
          400: '#D5B1A0', // Soft Rose Brand
          500: '#c49b88',
          600: '#ae806c',
          700: '#936553',
          800: '#764e3e',
          900: '#58372a',
          950: '#311c14',
        },
        // Soft Rose Accent
        accent: {
          50: '#FAF5F2',
          100: '#f4eae5',
          200: '#E9D3C9',
          300: '#dec2b4',
          400: '#D5B1A0',
          500: '#c49b88',
          600: '#ae806c',
          700: '#936553',
          800: '#764e3e',
          900: '#450014',
          950: '#26000b',
        },
        // Exact Design System Named Tokens
        crimson: '#A4002B',
        softrose: '#D5B1A0',
        deepwine: '#450014',
        darkburgundy: '#64001D',
        lightrose: '#E9D3C9',
        pale: '#FAF5F2',
        maintext: '#292126',
        secondarytext: '#756A6D',
        bordercolor: '#E8DAD5',
        status: {
          success: '#258451',
          warning: '#D69A32',
          error: '#C62828',
        },
        // Neutral Slate scale aligned to Pale Background, Border, Text, and Dark Mode
        slate: {
          50: '#FAF5F2',  // Pale Background
          100: '#f4ece7',
          200: '#E8DAD5', // Border
          300: '#d5c3bd',
          400: '#a8989c',
          500: '#756A6D', // Secondary Text
          600: '#5a4f53',
          700: '#43383d',
          800: '#30121B', // Dark Mode Card Background
          900: '#1D0B11', // Dark Mode Canvas Background
          950: '#120509',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
