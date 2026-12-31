import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#171938', paper: '#fffdf7', sun: '#ffdf70', coral: '#ff7056', muted: '#595c70' },
      fontFamily: { sans: ['"DM Sans Variable"', 'Arial', 'sans-serif'] },
    },
  },
} satisfies Config;
