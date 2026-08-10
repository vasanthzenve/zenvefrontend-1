/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#F1F5F4',
          soft: '#AAB8C2',
          faint: '#77879A',
        },
        paper: '#0A0E16',
        surface: 'rgba(255,255,255,0.045)',
        surface2: 'rgba(255,255,255,0.08)',
        line: 'rgba(255,255,255,0.10)',
        brand: {
          DEFAULT: '#2FE0B8',
          dark: '#17B896',
          light: 'rgba(47,224,184,0.14)',
        },
        amber: {
          DEFAULT: '#FFB648',
          light: 'rgba(255,182,72,0.14)',
        },
        danger: {
          DEFAULT: '#FF6B75',
          light: 'rgba(255,107,117,0.14)',
        },
        species: {
          dog: '#9C8CFF',
          dogLight: 'rgba(156,140,255,0.16)',
          cat: '#F177A8',
          catLight: 'rgba(241,119,168,0.16)',
          cattle: '#E0A85C',
          cattleLight: 'rgba(224,168,92,0.16)',
          rabbit: '#5FC7F0',
          rabbitLight: 'rgba(95,199,240,0.16)',
          parrot: '#57D68D',
          parrotLight: 'rgba(87,214,141,0.16)',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 1px rgba(0,0,0,0.2), 0 12px 40px -12px rgba(0,0,0,0.55)',
        pop: '0 20px 60px -12px rgba(0,0,0,0.65)',
        glow: '0 0 0 1px rgba(47,224,184,0.35), 0 0 24px rgba(47,224,184,0.25)',
        glowBrand: '0 0 0 1px rgba(47,224,184,0.35), 0 0 24px rgba(47,224,184,0.25)',
      },
      borderRadius: {
        xl2: '18px',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        aurora1: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(6%, 8%) scale(1.15)' },
        },
        aurora2: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(-8%, -6%) scale(1.1)' },
        },
        aurora3: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(4%, -10%) scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.15s ease-out',
        'modal-in': 'modalIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        aurora1: 'aurora1 22s ease-in-out infinite',
        aurora2: 'aurora2 26s ease-in-out infinite',
        aurora3: 'aurora3 30s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
