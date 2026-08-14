/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0078D4',
        'primary-dark': '#005EA2',
        'primary-light': '#EBF4FF',
        surface: '#F5F7FA',
        'text-main': '#1A1A2E',
        'text-muted': '#6B7280',
        border: '#E5E7EB',
        success: '#059669',
        'success-light': '#ECFDF5',
        warning: '#D97706',
        'warning-light': '#FFFBEB',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
