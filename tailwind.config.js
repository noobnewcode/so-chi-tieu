const c = (n) => `rgb(var(--${n}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: { extend: {
    colors: { bg: c('bg'), card: c('card'), ink: c('ink'), mute: c('mute'), line: c('line'),
      accent: c('accent'), 'accent-fg': c('accent-fg'), income: c('income'), expense: c('expense') },
    borderRadius: { app: 'var(--radius)' },
    fontFamily: { sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'] }
  } },
  plugins: []
}
