import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#142033',
          'navy-soft': '#22324D',
          terracotta: '#B85032',
          'terracotta-dark': '#993E23',
          crimson: '#9B2226',
          canvas: '#FAF8F4',
          sand: '#F2EDE4',
          border: '#E6DFD3',
          muted: '#5F5B54',
          olive: '#4F6347',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(20, 32, 51, 0.12)',
        card: '0 4px 18px -8px rgba(20, 32, 51, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
