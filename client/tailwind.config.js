/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#123D2A',
        fresh: '#55A95B',
        lime: '#C7E86B',
        cream: '#FFF9EF',
        charcoal: '#202820',
        strawberry: '#E63946',
        mango: '#FFB703',
        citrus: '#FB8500',
        blueberry: '#3A0CA3',
      },
      fontFamily: {
        sans: ['"DM Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Manrope"', '"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -10px rgba(18, 61, 42, 0.08)',
        elevated: '0 24px 60px -15px rgba(18, 61, 42, 0.16)',
      },
    },
  },
  plugins: [],
};
