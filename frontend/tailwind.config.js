/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif:   ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'serif'],
        sans:    ['Jost', 'system-ui', 'sans-serif'],
      },
      colors: {
        gold: {
          DEFAULT: '#C9963A',
          light:   '#E8C97A',
          pale:    '#F5E6C0',
          dark:    '#A07828',
        },
        maroon: {
          DEFAULT: '#7D1C1C',
          deep:    '#4A0A0A',
          light:   '#A63030',
        },
        ivory: {
          DEFAULT: '#FBF6EE',
          dark:    '#F0E8D8',
        },
        charcoal: {
          DEFAULT: '#1A1410',
          mid:     '#2D2420',
          light:   '#3D3430',
        },
      },
    },
  },
  plugins: [],
};
