/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#F47A0B',
        'primary-hover': '#D96606',
        'primary-soft': '#FFF0DE',
        canvas: '#FAF7F3',
        surface: '#F4E7DC',
        ink: '#111111',
        muted: '#777777',
        border: '#ECE8E3',
        success: '#16A34A',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
