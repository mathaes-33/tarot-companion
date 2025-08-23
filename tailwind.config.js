
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#100f14',
        surface: '#1c1b22',
        text: '#f0eef4',
        sub: '#a09aa8',
        accent: '#e0c483',
        border: '#302e38',
        'accent-dark': '#1a1205',
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'ui-serif', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '24px',
        'ui': '12px',
      },
      boxShadow: {
        'main': '0 8px 30px rgba(0,0,0,.35)',
        'glow': '0 0 25px rgba(224, 196, 131, 0.3), 0 0 10px rgba(224, 196, 131, 0.2)',
        'inset': 'inset 0 2px 4px 0 rgba(0,0,0,.1)',
      },
      transitionTimingFunction: {
        'soft': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 500ms cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'flip-in': 'flipIn 600ms cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0px)' },
        },
        flipIn: {
          '0%': { transform: 'perspective(800px) rotateY(90deg)', opacity: 0 },
          '100%': { transform: 'perspective(800px) rotateY(0deg)', opacity: 1 },
        },
        shimmer: {
            '0%': { 'background-position': '0% 50%' },
            '50%': { 'background-position': '100% 50%' },
            '100%': { 'background-position': '0% 50%' },
        }
      }
    },
  },
  plugins: [],
}
