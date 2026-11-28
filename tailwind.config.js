/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#090711',
        night: '#0d0a12',
        surface: '#20191f',
        clay: '#442b29',
        copper: '#764a3a',
        sand: '#ae886f',
        shell: '#d8bb9f',
        cream: '#f4e9dc',
        muted: '#b7a493',
        faint: '#9a8776',
        signal: '#93c9c2',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      maxWidth: {
        shell: '1280px',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(-2%, 3%, 0) scale(1.06)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        drift: 'drift 22s ease-in-out infinite',
        'spin-slower': 'spin 120s linear infinite',
      },
    },
  },
  plugins: [],
}
