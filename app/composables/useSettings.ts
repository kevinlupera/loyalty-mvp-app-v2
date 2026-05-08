export interface LoyaltySettings {
  issuerName: string
  programName: string
  backgroundColor: string
  logoUrl: string
  heroImageUrl: string
  barcodeType: 'QR_CODE' | 'PDF_417' | 'AZTEC' | 'CODE_128'
  language: 'en' | 'es'
  showMinReward: boolean
}

export const I18N = {
  en: { points: 'Points', member: 'Member', scan: 'Scan to earn points', reward: 'Reward' },
  es: { points: 'Puntos', member: 'Miembro', scan: 'Escanea para ganar puntos', reward: 'Premio' },
} as const

const DEFAULTS: LoyaltySettings = {
  issuerName: 'My Business',
  programName: 'Loyalty Program',
  backgroundColor: '#4285F4',
  logoUrl: '',
  heroImageUrl: '',
  barcodeType: 'QR_CODE',
  language: 'en',
  showMinReward: false,
}

export function useSettings() {
  const settings = useState<LoyaltySettings>('loyalty-settings', () => {
    if (!import.meta.client) return { ...DEFAULTS }
    try {
      const raw = localStorage.getItem('loyalty-settings')
      return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS }
    } catch {
      return { ...DEFAULTS }
    }
  })

  function saveSettings() {
    try {
      localStorage.setItem('loyalty-settings', JSON.stringify(settings.value))
    } catch {}
  }

  function resetSettings() {
    settings.value = { ...DEFAULTS }
    try { localStorage.removeItem('loyalty-settings') } catch {}
  }

  return { settings, saveSettings, resetSettings, DEFAULTS, I18N }
}
