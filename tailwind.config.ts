import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        poe: {
          gold: '#c8a96e',
          'gold-light': '#e8d5b0',
          'gold-dark': '#9a7a4a',
          bg: '#0a0a0f',
          card: '#12121a',
          border: '#2a2a3a',
          muted: '#6b6b8a',
          fire: '#e05020',
          cold: '#4080ff',
          lightning: '#ffe040',
          chaos: '#c040c0',
          physical: '#c8c8c8',
        }
      },
      fontFamily: {
        sans: ['Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
