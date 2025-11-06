/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#2563eb',
          navy: '#1d4ed8',
        },
      },
      boxShadow: {
        soft: '0 20px 40px rgba(15, 23, 42, 0.1)',
      },
    },
  },
  plugins: [],
}
