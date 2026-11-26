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
        // Deep Crimson Burgundy (User exact: #790B13)
        primary: {
          50: '#fdf2f3',
          100: '#fce4e6',
          200: '#f7ccd1',
          300: '#ee9ca6',
          400: '#de5b6b',
          500: '#b41220', // Vivid Crimson
          600: '#960e1a', // Crimson Burgundy
          700: '#790B13', // Exact Deep Crimson Burgundy #790B13
          800: '#5f080e', // Velvet Burgundy
          900: '#460509', // Deepest Wine
          950: '#280205', // Midnight Burgundy Noir
        },
        // Complementary Garnet & Velvet Rosewood
        secondary: {
          50: '#faf2f3',
          100: '#f6e2e5',
          200: '#ecc6cc',
          300: '#dda2ac',
          400: '#ca7585',
          500: '#b24c60',
          600: '#97374b',
          700: '#7d2a3c',
          800: '#642230',
          900: '#4c1924',
          950: '#2c0c14',
        },
        // Warm Champagne Gold
        accent: {
          50: '#fcf8ee',
          100: '#f8eed5',
          200: '#f0dcaa',
          300: '#e5c476',
          400: '#d7ab48',
          500: '#c5942b',
          600: '#a7761f',
          700: '#84571b',
          800: '#69441c',
          900: '#52361a',
          950: '#2c1a0a',
        },
        // Warm Ivory Cream (User exact: #FFF0DC / #FFFODC)
        ivory: {
          50: '#fffdf9',
          100: '#FFF0DC', // Exact Warm Ivory Cream #FFF0DC
          200: '#fce6c7',
          300: '#f7d6a9',
          400: '#ecc082',
          500: '#dfa85e',
          600: '#c3893c',
          700: '#9c6728',
          800: '#72471b',
          900: '#4a2c10',
          950: '#291606',
        },
        cream: {
          50: '#fffdf9',
          100: '#FFF0DC', // Exact Warm Ivory Cream #FFF0DC
          200: '#fcecd7',
          300: '#f8deb8',
          400: '#ecc793',
          500: '#dfad6d',
          600: '#c58d4a',
          700: '#9d6c34',
          800: '#754d24',
          900: '#4c2f15',
          950: '#271607',
        },
        // Neutral Slate mapped to Warm Ivory Cream #FFF0DC and Dark Espresso Burgundy
        slate: {
          50: '#FFF0DC',  // Exact Warm Ivory Cream Canvas
          100: '#fcecd7', // Soft warm cream card/input container
          200: '#f4dcbe', // Warm ivory border
          300: '#e8c9a3', // Warm ivory divider
          400: '#b38f6e', // Muted warm taupe text
          500: '#8b6849', // Secondary warm text
          600: '#5f432b', // Body text
          700: '#452e1b', // Deep warm espresso
          800: '#2e1c0f', // Dark roast espresso
          900: '#18080a', // Deep velvet burgundy noir
          950: '#100405', // Midnight burgundy noir
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
