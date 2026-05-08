export const useTheme = () => {
  const isDark = useState<boolean>('theme:dark', () => false)

  function applyTheme(dark: boolean) {
    document.documentElement.classList.toggle('dark', dark)
    isDark.value = dark
  }

  function toggleDark() {
    const next = !isDark.value
    applyTheme(next)
    try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch {}
  }

  function initTheme() {
    let saved: string | null = null
    try { saved = localStorage.getItem('theme') } catch {}
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    applyTheme(saved === 'dark' || (!saved && prefersDark))
  }

  return { isDark, toggleDark, initTheme }
}
