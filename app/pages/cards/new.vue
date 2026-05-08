<template>
  <div class="new-card-layout">
    <!-- Left: form -->
    <div class="new-card-form-col">
      <h2>New Card</h2>

      <div v-if="message" :class="['alert', message.type === 'success' ? 'alert-success' : 'alert-error']">
        {{ message.text }}
      </div>

      <!-- Success state -->
      <div v-if="createdCard" class="form-section success-section">
        <div class="success-check">✓</div>
        <h3 style="font-size:1rem;text-transform:none;letter-spacing:0;color:var(--text);margin-bottom:6px">
          Card Created
        </h3>
        <p>{{ createdCard.accountHolderName }} · {{ createdCard.points }} pts</p>

        <!-- Wallet QR — primary -->
        <div class="wallet-block">
          <p class="wallet-block-label">Add to Google Wallet</p>
          <img v-if="createdCard.qrCode" :src="createdCard.qrCode" alt="Wallet QR" class="qr-wallet" />
          <div v-if="createdCard.walletUrl" class="link-box" style="margin-top:12px">
            <code>{{ createdCard.walletUrl }}</code>
            <button @click="copyLink" class="button button-small button-secondary">Copy</button>
          </div>
          <p v-if="!createdCard.walletUrl" class="wallet-unavailable">
            Google Wallet not configured — card saved locally.
          </p>
          <div v-if="createdCard.shortWalletUrl" class="short-url-row">
            <code class="short-url">{{ createdCard.shortWalletUrl }}</code>
            <button @click="copyLink" class="button button-small button-secondary">Copiar</button>
          </div>
        </div>

        <button
          v-if="createdCard.walletUrl"
          @click="shareWhatsApp"
          class="button button-whatsapp button-full"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          Compartir por WhatsApp
        </button>

        <div class="button-group">
          <NuxtLink to="/pos" class="button button-primary">Go to POS</NuxtLink>
          <NuxtLink to="/" class="button button-secondary">All Cards</NuxtLink>
          <button @click="resetForm" class="button button-secondary">New Card</button>
        </div>
      </div>

      <!-- Form -->
      <form v-else @submit.prevent="createCard" class="form-section">
        <div class="settings-hint">
          <span>Using settings from <NuxtLink to="/settings">Program Settings</NuxtLink></span>
          <span class="settings-badge" :style="{ background: settings.backgroundColor }"></span>
          <img v-if="settings.logoUrl" :src="settings.logoUrl" class="settings-hint-logo" alt="" />
        </div>

        <div class="form-group">
          <label for="accountHolderName">Customer Name *</label>
          <input
            id="accountHolderName"
            v-model="form.accountHolderName"
            type="text"
            placeholder="e.g., Jane Doe"
            required
            autocomplete="name"
          />
        </div>

        <div class="form-group">
          <label for="points">Starting Points</label>
          <input
            id="points"
            v-model.number="form.points"
            type="number"
            placeholder="0"
            min="0"
          />
        </div>

        <div class="form-group">
          <label for="email">Email <span class="optional-tag">optional</span></label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="customer@example.com"
            autocomplete="email"
          />
        </div>

        <div class="form-group">
          <label for="phone">WhatsApp <span class="optional-tag">optional</span></label>
          <input
            id="phone"
            v-model="form.phone"
            type="tel"
            placeholder="+1 555 000 0000"
            autocomplete="tel"
          />
        </div>

        <div class="form-group">
          <button type="submit" class="button button-primary button-full" :disabled="loading">
            {{ loading ? 'Creating…' : 'Create Card' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Right: live preview -->
    <div class="new-card-preview-col">
      <p class="preview-label">Preview</p>
      <WalletPassPreview
        :issuer-name="settings.issuerName"
        :program-name="settings.programName"
        :background-color="settings.backgroundColor"
        :logo-url="settings.logoUrl"
        :hero-image-url="settings.heroImageUrl"
        :barcode-type="settings.barcodeType"
        :language="settings.language"
        :min-reward="settings.showMinReward ? minReward : null"
        :account-holder-name="form.accountHolderName || 'Customer Name'"
        :points="form.points || 0"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { RewardConfig } from '~/types'

interface CreatedCard {
  objectId: string
  name: string
  accountHolderName: string
  points: number
  backgroundColor: string
  barcodeValue: string
  phone?: string
  walletUrl: string
  shortWalletUrl?: string
  qrCode: string
  cashierQr: string
}

const { settings } = useSettings()

const rewards = ref<RewardConfig[]>([])
const minReward = computed(() => {
  if (!rewards.value.length) return null
  const r = [...rewards.value].sort((a, b) => a.pointsCost - b.pointsCost)[0]
  return { name: r.name, pointsCost: r.pointsCost }
})

onMounted(async () => {
  try {
    const raw = localStorage.getItem('loyalty-settings')
    if (raw) Object.assign(settings.value, JSON.parse(raw))
  } catch {}
  try {
    rewards.value = await $fetch<RewardConfig[]>('/api/rewards')
  } catch {}
})

const loading = ref(false)
const message = ref<{ type: string; text: string } | null>(null)
const createdCard = ref<CreatedCard | null>(null)

const form = ref({
  accountHolderName: '',
  email: '',
  phone: '+593',
  points: 0,
})

async function createCard() {
  loading.value = true
  message.value = null
  try {
    const card = await $fetch<CreatedCard>('/api/cards', {
      method: 'POST',
      body: {
        name: settings.value.programName,
        accountHolderName: form.value.accountHolderName,
        email: form.value.email,
        phone: form.value.phone,
        points: form.value.points,
        issuerName: settings.value.issuerName,
        backgroundColor: settings.value.backgroundColor,
        logoUrl: settings.value.logoUrl || undefined,
        heroImageUrl: settings.value.heroImageUrl || undefined,
        barcodeType: settings.value.barcodeType,
        language: settings.value.language,
        minReward: (settings.value.showMinReward && minReward.value) ? minReward.value : undefined,
      },
    })
    createdCard.value = card
    message.value = { type: 'success', text: 'Card created!' }
  } catch (err: unknown) {
    const e = err as { message?: string }
    message.value = { type: 'error', text: e.message || 'Failed to create card' }
  } finally {
    loading.value = false
  }
}

function copyLink() {
  const url = createdCard.value?.shortWalletUrl || createdCard.value?.walletUrl
  if (url) navigator.clipboard.writeText(url)
}

function resetForm() {
  createdCard.value = null
  form.value = { accountHolderName: '', email: '', phone: '+593', points: 0 }
  message.value = null
}

function shareWhatsApp() {
  if (!createdCard.value) return
  const link = createdCard.value.shortWalletUrl || createdCard.value.walletUrl
  const phone = createdCard.value.phone?.replace(/\D/g, '')
  const text = encodeURIComponent(`¡Hola ${createdCard.value.accountHolderName}! 🎉 Tu tarjeta de fidelidad está lista. Agrégala a Google Wallet: ${link}`)
  const base = phone ? `https://wa.me/${phone}` : 'https://wa.me/'
  window.open(`${base}?text=${text}`, '_blank')
}
</script>

<style scoped>
.new-card-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
}

@media (max-width: 860px) {
  .new-card-layout { grid-template-columns: 1fr; }
  .new-card-form-col { order: 1; }
  .new-card-preview-col { order: 2; position: relative; top: auto; z-index: 0; }
}

.new-card-preview-col {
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

/* Settings hint strip */
.settings-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-3);
  margin-bottom: 20px;
  padding: 10px 14px;
  background: var(--surface-2);
  border-radius: 7px;
  border: 1px solid var(--border);
}

.settings-hint a { color: var(--text-2); font-weight: 600; }

.settings-badge {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: inline-block;
  border: 1px solid rgba(0,0,0,0.15);
}

.settings-hint-logo {
  width: 18px;
  height: 18px;
  object-fit: contain;
  border-radius: 4px;
  background: white;
}

.optional-tag {
  font-size: 0.65rem;
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;
  color: var(--text-3);
  margin-left: 4px;
}

.button-full { width: 100%; }

/* Success */
.success-section {
  text-align: center;
}

.success-check {
  font-size: 2.5rem;
  color: #22c55e;
  margin-bottom: 8px;
}

.wallet-block {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px;
  margin: 20px 0;
  text-align: center;
}

.wallet-block-label {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 12px;
}

.qr-wallet {
  max-width: 200px;
  width: 100%;
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid var(--border);
  display: block;
  margin: 0 auto;
}

.wallet-unavailable {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 8px;
}

.link-box {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  text-align: left;
}

.link-box code {
  flex: 1;
  word-break: break-all;
  font-size: 11px;
  color: #4285F4;
}

.short-url-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  flex-wrap: wrap;
  justify-content: space-between;
}

.short-url {
  font-size: 12px;
  color: #4285F4;
  word-break: break-all;
  flex: 1;
}

.button-whatsapp {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #25D366;
  color: #fff;
  border: none;
  margin-top: 12px;
}

.button-whatsapp:hover {
  background: #1ebe57;
}
</style>
