import { ref } from 'vue'

const KEY = 'unigate-theme'
export type Pref = 'light' | 'dark' | 'system'
type Mode = 'light' | 'dark'
const stored = localStorage.getItem(KEY) as Pref | null
const systemDark = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null

// 手动选择优先；跟随系统时以 prefers-color-scheme 实时生效。
export const themePref = ref<Pref>(stored === 'light' || stored === 'dark' ? stored : 'system')
export const theme = ref<Mode>(resolve(stored))

function resolve(pref: Pref | null | undefined): Mode {
  if (pref === 'light' || pref === 'dark') return pref
  return systemDark?.matches ? 'dark' : 'light'
}

function apply() {
  document.documentElement.dataset.theme = theme.value
}

export function setTheme(pref: Pref) {
  themePref.value = pref
  if (pref === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, pref)
  theme.value = resolve(pref)
  apply()
}

export function toggleTheme() {
  setTheme(theme.value === 'dark' ? 'light' : 'dark')
}

export function initTheme() {
  apply()
  systemDark?.addEventListener('change', (e) => {
    if (themePref.value === 'system') {
      theme.value = e.matches ? 'dark' : 'light'
      apply()
    }
  })
}
