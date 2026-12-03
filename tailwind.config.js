/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF6EE',
        paper: '#FFF9F2',
        shell: '#F4EBDD',
        ink: '#33241D',
        cocoa: '#5A4033',
        'cocoa-soft': '#8A6F57',
        blush: '#E4C7B8',
        'blush-soft': '#F3E1D8',
        blue: '#CFE3EC',
        'blue-soft': '#E8F2F7',
        butter: '#E9C98B',
        line: '#E3D6C6',
        success: '#3F6B4F',
        warning: '#9A6B1F',
        danger: '#9B3D32',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 50px -24px rgba(51, 36, 29, 0.28)',
        lift: '0 24px 70px -30px rgba(51, 36, 29, 0.35)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      maxWidth: {
        '8xl': '90rem',
      },
      fontSize: {
        // Override sm and xs to be more readable for all ages
        xs: ['0.8125rem', { lineHeight: '1.5' }],   // 13px → 13px with better line height
        sm: ['0.9375rem', { lineHeight: '1.6' }],   // 15px body text
        base: ['1.0625rem', { lineHeight: '1.7' }], // 17px default readable body
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-in-left': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.2,.8,.2,1) both',
        'fade-in': 'fade-in .4s ease both',
        'scale-in': 'scale-in .2s ease both',
        'slide-in': 'slide-in .3s cubic-bezier(.2,.8,.2,1) both',
        'slide-in-left': 'slide-in-left .3s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
}
