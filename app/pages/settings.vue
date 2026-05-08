<template>
  <div class="settings-layout">
    <!-- Left: form -->
    <div class="settings-form-col">
      <h2>Program Settings</h2>

      <div v-if="saved" class="alert alert-success">Settings saved.</div>

      <div class="form-section">
        <h3>Identity</h3>

        <div class="form-group">
          <label for="issuerName">Business Name</label>
          <input
            id="issuerName"
            v-model="settings.issuerName"
            type="text"
            placeholder="e.g., Café Central"
          />
          <p style="margin-top:6px;font-size:11px;color:var(--text-3)">Shown in the card header and Google Wallet issuer field.</p>
        </div>

        <div class="form-group">
          <label for="programName">Program Name</label>
          <input
            id="programName"
            v-model="settings.programName"
            type="text"
            placeholder="e.g., Coffee Rewards"
          />
        </div>

        <div class="form-group">
          <label for="bgColor">Card Background Color</label>
          <div class="color-picker-wrapper">
            <input id="bgColor" v-model="settings.backgroundColor" type="color" />
            <span>{{ settings.backgroundColor }}</span>
          </div>
          <div class="color-swatches">
            <button
              v-for="swatch in SWATCHES"
              :key="swatch"
              class="swatch"
              :style="{ background: swatch }"
              :class="{ active: settings.backgroundColor === swatch }"
              @click="settings.backgroundColor = swatch"
            />
          </div>
        </div>
        <div class="form-group" style="margin-top:8px">
          <label>Language / Idioma</label>
          <div class="lang-options">
            <label class="lang-option" :class="{ active: settings.language === 'en' }">
              <input type="radio" value="en" v-model="settings.language" />
              <span class="lang-flag">🇺🇸</span>
              <span class="lang-label">English — Points</span>
            </label>
            <label class="lang-option" :class="{ active: settings.language === 'es' }">
              <input type="radio" value="es" v-model="settings.language" />
              <span class="lang-flag">🇪🇸</span>
              <span class="lang-label">Español — Puntos</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label>Show Minimum Reward on Card</label>
          <label class="toggle-row">
            <input type="checkbox" v-model="settings.showMinReward" class="toggle-input" />
            <span class="toggle-track">
              <span class="toggle-thumb" />
            </span>
            <span class="toggle-desc">
              {{ settings.showMinReward
                ? (settings.language === 'es' ? 'Muestra el premio con menos puntos requeridos' : 'Shows the reward requiring fewest points')
                : (settings.language === 'es' ? 'Solo muestra puntos' : 'Only shows points') }}
            </span>
          </label>
        </div>
      </div>

      <div class="form-section">
        <h3>Logo</h3>
        <p style="margin-bottom:16px">Displayed on the card header and Google Wallet pass.</p>
        <div class="logo-upload-area">
          <img v-if="settings.logoUrl" :src="settings.logoUrl" alt="Logo" class="logo-preview" />
          <div v-else class="logo-placeholder">No logo</div>
          <div class="logo-actions">
            <label class="button button-secondary button-small logo-btn" :class="{ disabled: uploadingLogo }">
              {{ uploadingLogo ? 'Uploading…' : settings.logoUrl ? 'Change' : 'Upload' }}
              <input type="file" accept="image/png,image/jpeg,image/webp" style="display:none" :disabled="uploadingLogo" @change="onLogoFile" />
            </label>
            <button v-if="settings.logoUrl" type="button" class="button button-small button-secondary" @click="settings.logoUrl = ''">Remove</button>
          </div>
          <p class="logo-hint">PNG, JPG or WebP · max 5 MB · recommended 660×660 px</p>
        </div>
      </div>

      <div class="form-section">
        <h3>Hero Image</h3>
        <p style="margin-bottom:16px">Wide banner shown at the top of the card. Optional.</p>
        <div class="logo-upload-area">
          <img v-if="settings.heroImageUrl" :src="settings.heroImageUrl" alt="Hero" class="hero-preview" />
          <div v-else class="hero-placeholder">No hero image</div>
          <div class="logo-actions">
            <label class="button button-secondary button-small logo-btn" :class="{ disabled: uploadingHero }">
              {{ uploadingHero ? 'Uploading…' : settings.heroImageUrl ? 'Change' : 'Upload' }}
              <input type="file" accept="image/png,image/jpeg,image/webp" style="display:none" :disabled="uploadingHero" @change="onHeroFile" />
            </label>
            <button v-if="settings.heroImageUrl" type="button" class="button button-small button-secondary" @click="settings.heroImageUrl = ''">Remove</button>
          </div>
          <p class="logo-hint">PNG, JPG or WebP · max 5 MB · recommended 1032×336 px</p>
        </div>
      </div>

      <div class="form-section">
        <h3>Barcode Type</h3>
        <div class="barcode-options">
          <label
            v-for="opt in BARCODE_OPTIONS"
            :key="opt.value"
            class="barcode-option"
            :class="{ active: settings.barcodeType === opt.value }"
          >
            <input type="radio" :value="opt.value" v-model="settings.barcodeType" />
            <span class="barcode-option-icon">{{ opt.icon }}</span>
            <span class="barcode-option-label">{{ opt.label }}</span>
          </label>
        </div>
      </div>

      <div class="button-group">
        <button class="button button-primary" @click="save">Save Settings</button>
        <button class="button button-secondary" @click="reset">Reset to Defaults</button>
      </div>
    </div>

    <!-- Right: preview -->
    <div class="settings-preview-col">
      <div class="preview-sticky">
        <p class="preview-label">Live Preview</p>
        <WalletPassPreview
          :issuer-name="settings.issuerName"
          :program-name="settings.programName"
          :background-color="settings.backgroundColor"
          :logo-url="settings.logoUrl"
          :hero-image-url="settings.heroImageUrl"
          :barcode-type="settings.barcodeType"
          :language="settings.language"
          :min-reward="minRewardPreview"
          account-holder-name="Jane Doe"
          :points="150"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

import type { LoyaltySettings } from '~/composables/useSettings'

interface RewardConfig { id: string; name: string; pointsCost: number }

const { settings, saveSettings, resetSettings } = useSettings()
const saved = ref(false)
const uploadingLogo = ref(false)
const uploadingHero = ref(false)
const rewards = ref<RewardConfig[]>([])

const minRewardPreview = computed(() => {
  if (!settings.value.showMinReward || !rewards.value.length) return null
  const r = [...rewards.value].sort((a, b) => a.pointsCost - b.pointsCost)[0]
  return { name: r.name, pointsCost: r.pointsCost }
})

// Load settings + rewards from API on mount
onMounted(async () => {
  try {
    const remote = await $fetch<LoyaltySettings | null>('/api/settings')
    if (remote) {
      Object.assign(settings.value, remote)
      saveSettings()
    }
  } catch {}
  try {
    rewards.value = await $fetch<RewardConfig[]>('/api/rewards')
  } catch {}
})

const SWATCHES = [
  '#4285F4', '#0F9D58', '#DB4437', '#F4B400',
  '#9C27B0', '#E91E63', '#00BCD4', '#FF5722',
  '#607D8B', '#111110',
]

const BARCODE_OPTIONS = [
  { value: 'QR_CODE',  label: 'QR Code',   icon: '⬛' },
  { value: 'PDF_417',  label: 'PDF 417',   icon: '▬' },
  { value: 'AZTEC',    label: 'Aztec',     icon: '◉' },
  { value: 'CODE_128', label: 'Code 128',  icon: '⫾' },
] as const

async function onLogoFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploadingLogo.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await $fetch<{ url: string }>('/api/upload', { method: 'POST', body: fd })
    settings.value.logoUrl = res.url
  } finally {
    uploadingLogo.value = false
  }
}

async function onHeroFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploadingHero.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await $fetch<{ url: string }>('/api/upload', { method: 'POST', body: fd })
    settings.value.heroImageUrl = res.url
  } finally {
    uploadingHero.value = false
  }
}

async function save() {
  try {
    await $fetch('/api/settings', { method: 'PUT', body: settings.value })
  } catch {}
  saveSettings()
  saved.value = true
  setTimeout(() => { saved.value = false }, 2500)
}

function reset() {
  resetSettings()
}
</script>

<style scoped>
.settings-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
}

@media (max-width: 860px) {
  .settings-layout { grid-template-columns: 1fr; }
  .preview-sticky { position: static; }
}

.settings-form-col {}
.settings-preview-col {}

.preview-sticky {
  position: sticky;
  top: 90px;
}

.preview-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 14px;
}

.color-swatches {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.swatch {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s, border-color 0.15s;
}

.swatch:hover { transform: scale(1.15); }
.swatch.active { border-color: var(--text); transform: scale(1.15); }

.logo-upload-area {
  border: 2px dashed var(--border);
  border-radius: var(--radius);
  padding: 20px;
  text-align: center;
}

.logo-preview {
  width: 80px;
  height: 80px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: white;
  display: block;
  margin: 0 auto 12px;
}

.hero-preview {
  width: 100%;
  max-height: 120px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--border);
  display: block;
  margin: 0 auto 12px;
}

.logo-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  border: 1px dashed var(--border);
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
  font-size: 11px;
  color: var(--text-3);
}

.hero-placeholder {
  width: 100%;
  height: 80px;
  border-radius: 8px;
  border: 1px dashed var(--border);
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
  font-size: 11px;
  color: var(--text-3);
}

.logo-actions { display: flex; gap: 8px; justify-content: center; margin-bottom: 8px; }
.logo-btn { cursor: pointer; }
.logo-btn.disabled { opacity: 0.6; pointer-events: none; }
.logo-hint { font-size: 11px; color: var(--text-3); margin: 0; }

.barcode-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.barcode-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px 12px;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  background: var(--surface-2);
}

.barcode-option input { display: none; }

.barcode-option:hover { border-color: var(--text-3); }

.barcode-option.active {
  border-color: var(--text);
  background: var(--surface);
}

.barcode-option-icon { font-size: 1.6rem; }
.barcode-option-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-2);
}

/* Language */
.lang-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lang-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  background: var(--surface-2);
}

.lang-option input { display: none; }
.lang-option:hover { border-color: var(--text-3); }
.lang-option.active { border-color: var(--text); background: var(--surface); }
.lang-flag { font-size: 1.4rem; }
.lang-label { font-size: 0.82rem; font-weight: 600; color: var(--text-2); }

/* Toggle */
.toggle-row {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface-2);
}

.toggle-input { display: none; }

.toggle-track {
  position: relative;
  width: 40px;
  height: 22px;
  background: var(--border);
  border-radius: 11px;
  transition: background 0.2s;
  flex-shrink: 0;
}

.toggle-input:checked + .toggle-track { background: var(--text); }

.toggle-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  background: white;
  border-radius: 50%;
  transition: transform 0.2s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.25);
}

.toggle-input:checked ~ .toggle-track .toggle-thumb,
.toggle-input:checked + .toggle-track .toggle-thumb { transform: translateX(18px); }

.toggle-desc { font-size: 0.78rem; color: var(--text-2); }
</style>
