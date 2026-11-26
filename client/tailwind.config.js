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
        primary: {
          50: '#fdf2f4',
          100: '#fce4e8',
          200: '#f7ccd4',
          300: '#ee9cae',
          400: '#de5b78',
          500: '#b81d3c', // Vivid Crimson
          600: '#981432', // Rich Crimson Burgundy
          700: '#7a0e26', // Deep Crimson Burgundy
          800: '#62091c', // Velvet Burgundy
          900: '#480614', // Deepest Wine
          950: '#2b020b', // Midnight Burgundy Noir
        },
        secondary: {
          50: '#faf3f4',
          100: '#f4e5e7',
          200: '#e8c9cd',
          300: '#d6a5ac',
          400: '#be7884',
          500: '#a14f5d', // Mellow Burgundy Rose
          600: '#873846', // Garnet Wine
          700: '#6f2b37', // Deep Wine
          800: '#57222b',
          900: '#421a20',
          950: '#260d12',
        },
        accent: {
          50: '#faf7ef',
          100: '#f4ecd9',
          200: '#e7d8b1',
          300: '#d8c084',
          400: '#c7a658',
          500: '#b68e34', // Warm Antique Champagne Gold
          600: '#9c7323',
          700: '#7c571c',
          800: '#61431b',
          900: '#4a3317',
          950: '#291c0b',
        },
        ivory: {
          50: '#fdfcf7',
          100: '#faf6ec', // Warm Ivory Cream
          200: '#f3ebda',
          300: '#e9ddc3',
          400: '#d9c6a3',
          500: '#c3ab82',
          600: '#a38b64',
          700: '#806c4c',
          800: '#5e4f37',
          900: '#3e3424',
          950: '#221c13',
        },
        cream: {
          50: '#fdfcf7',
          100: '#faf6ec', // Warm Ivory Cream
          200: '#f4efe4',
          300: '#eae2d3',
          400: '#dcceb8',
          500: '#c7b499',
          600: '#a9957a',
          700: '#87745c',
          800: '#645442',
          900: '#43372b',
          950: '#241d16',
        },
        slate: {
          50: '#faf6f0',  // Warm ivory cream page canvas
          100: '#f4efe6', // Warm cream container / inputs
          200: '#e7dfce', // Warm ivory border
          300: '#d5cabe', // Warm ivory divider
          400: '#9e9081', // Muted warm taupe text
          500: '#7a6e5f', // Secondary warm text
          600: '#594e41', // Body text
          700: '#433a31', // Deep warm espresso charcoal
          800: '#2b231d', // Rich warm dark roast
          900: '#1f1714', // Dark velvet espresso noir
          950: '#140e0c', // Midnight warm noir
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
