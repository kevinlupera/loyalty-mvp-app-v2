<template>
  <div>
    <NuxtLink to="/" class="button button-secondary mb-20">← Back to Cards</NuxtLink>

    <div v-if="loading" class="loading">Loading card...</div>

    <div v-else-if="card">
      <h2>Edit {{ card.name }}</h2>

      <div v-if="message" :class="['alert', message.type === 'success' ? 'alert-success' : 'alert-error']">
        {{ message.text }}
      </div>

      <!-- Design Section -->
      <form @submit.prevent="updateCard" class="form-section">
        <h3>Card Design</h3>
        <div class="form-group">
          <label for="name">Card Name</label>
          <input id="name" v-model="editForm.name" type="text" placeholder="Card name" />
        </div>
        <div class="form-group">
          <label for="backgroundColor">Background Color</label>
          <div class="color-picker-wrapper">
            <input id="backgroundColor" v-model="editForm.backgroundColor" type="color" />
            <span>{{ editForm.backgroundColor }}</span>
          </div>
          <div class="color-preview" :style="{ backgroundColor: editForm.backgroundColor }"></div>
        </div>
        <div class="form-group">
          <label for="accountHolderName">Cardholder Name</label>
          <input id="accountHolderName" v-model="editForm.accountHolderName" type="text" placeholder="Cardholder name" />
        </div>
        <div class="form-group">
          <label for="email">Email (para notificaciones)</label>
          <input id="email" v-model="editForm.email" type="email" placeholder="cliente@ejemplo.com" />
        </div>
        <button type="submit" class="button button-primary" :disabled="updating">
          {{ updating ? 'Saving...' : 'Save Changes' }}
        </button>
      </form>

      <!-- Points Section -->
      <div class="form-section">
        <h3>Points Management</h3>
        <p><strong>Current Balance:</strong> <span class="points-display">{{ card.points }} pts</span></p>
        <div class="form-group">
          <label for="newPoints">Set Points</label>
          <input id="newPoints" v-model.number="newPoints" type="number" min="0" placeholder="Enter points" />
        </div>
        <button @click="updatePoints" class="button button-primary" :disabled="updating">
          {{ updating ? 'Updating...' : 'Update Points' }}
        </button>
      </div>

      <!-- Preview Section -->
      <div class="form-section">
        <h3>Preview</h3>
        <div class="card">
          <div class="card-preview" :style="{ backgroundColor: editForm.backgroundColor }">{{ editForm.name }}</div>
          <h3>{{ editForm.name }}</h3>
          <p><strong>Holder:</strong> {{ editForm.accountHolderName }}</p>
          <div class="points-display">{{ card.points }} pts</div>
        </div>
      </div>

      <!-- Wallet & QR Section -->
      <div v-if="card.qrCode" class="form-section">
        <h3>Add to Google Wallet</h3>
        <div class="qr-section">
          <h4>Scan to Add to Wallet</h4>
          <img :src="card.qrCode" alt="QR Code" class="qr-image" />
          <p><small>Scan with Android device</small></p>
        </div>
        <div class="link-section">
          <h4>Or use Direct Link</h4>
          <div class="link-box">
            <code>{{ card.walletUrl }}</code>
            <button @click="copyWalletLink" class="button button-small button-secondary">Copy</button>
          </div>
        </div>
      </div>

      <!-- Cashier QR Section -->
      <div v-if="card.cashierQr" class="form-section cashier-qr-section">
        <h3>🏪 QR para Canjear en Caja</h3>
        <p>El cliente muestra este QR al cajero. El cajero lo escanea en la <NuxtLink to="/pos">Terminal de Canje</NuxtLink>.</p>
        <div class="qr-section">
          <img :src="card.cashierQr" alt="Cashier QR" class="qr-image qr-cashier" />
          <div class="barcode-value-box">
            <span>Código:</span>
            <code>{{ card.barcodeValue }}</code>
            <button @click="copyBarcodeValue" class="button button-small button-secondary">Copiar</button>
          </div>
          <a :href="card.cashierQr" :download="`qr-${card.accountHolderName}.png`" class="button button-primary button-small mt-10">
            Descargar QR
          </a>
        </div>
      </div>

      <!-- Card Info Section -->
      <div class="form-section">
        <h3>Card Information</h3>
        <p><strong>Object ID:</strong> <code>{{ card.objectId }}</code></p>
        <p><strong>Created:</strong> {{ new Date(card.createdAt).toLocaleString() }}</p>
      </div>
    </div>

    <div v-else class="text-center mt-20">
      <p>Card not found</p>
      <NuxtLink to="/" class="button button-primary">Back to Cards</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';

interface Card {
  objectId: string;
  name: string;
  accountHolderName: string;
  points: number;
  backgroundColor: string;
  createdAt: string;
  classSuffix: string;
  objectSuffix: string;
  email?: string;
  walletUrl?: string;
  walletJwt?: string;
  qrCode?: string;
  cashierQr?: string;
  barcodeValue?: string;
}

const route = useRoute();
const loading = ref(true);
const updating = ref(false);
const card = ref<Card | null>(null);
const newPoints = ref(0);
const message = ref<{ type: string; text: string } | null>(null);

const editForm = ref({ name: '', accountHolderName: '', backgroundColor: '', email: '' });

async function fetchCard() {
  try {
    const objectId = route.params.id as string;
    card.value = await $fetch<Card>(`/api/cards/${objectId}`);
    editForm.value = {
      name: card.value.name,
      accountHolderName: card.value.accountHolderName,
      backgroundColor: card.value.backgroundColor,
      email: card.value.email || '',
    };
    newPoints.value = card.value.points;
  } catch (error) {
    console.error('Failed to fetch card:', error);
  } finally {
    loading.value = false;
  }
}

async function updateCard() {
  if (!card.value) return;
  updating.value = true;
  message.value = null;
  try {
    const updated = await $fetch<Card>(`/api/cards/${card.value.objectId}`, {
      method: 'PATCH',
      body: editForm.value,
    });
    card.value = updated;
    message.value = { type: 'success', text: 'Card updated successfully!' };
  } catch (error: unknown) {
    const err = error as { message?: string };
    message.value = { type: 'error', text: err.message || 'Failed to update card' };
  } finally {
    updating.value = false;
  }
}

async function updatePoints() {
  if (!card.value) return;
  updating.value = true;
  message.value = null;
  try {
    const updated = await $fetch<Card>(`/api/cards/${card.value.objectId}/points`, {
      method: 'PATCH',
      body: { points: newPoints.value },
    });
    card.value = updated;
    message.value = { type: 'success', text: 'Points updated successfully!' };
  } catch (error: unknown) {
    const err = error as { message?: string };
    message.value = { type: 'error', text: err.message || 'Failed to update points' };
  } finally {
    updating.value = false;
  }
}

function copyWalletLink() {
  if (!card.value?.walletUrl) return;
  navigator.clipboard.writeText(card.value.walletUrl);
  message.value = { type: 'success', text: 'Wallet link copied!' };
}

function copyBarcodeValue() {
  if (!card.value?.barcodeValue) return;
  navigator.clipboard.writeText(card.value.barcodeValue);
  message.value = { type: 'success', text: 'Código copiado.' };
}

onMounted(fetchCard);
</script>

<style scoped>
.qr-section, .link-section { margin: 20px 0; text-align: center; }

.qr-image {
  max-width: 240px;
  width: 100%;
  border: 1px solid var(--border);
  padding: 12px;
  background: white;
  border-radius: 8px;
  display: block;
  margin: 0 auto;
}

.qr-cashier { border: 2px solid var(--border-strong); }

.cashier-qr-section {
  border: 1px solid var(--border);
  border-top: 3px solid var(--border-strong);
  border-radius: 10px;
  background: var(--surface-2);
}

.barcode-value-box {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 8px 14px;
  font-size: 13px;
  flex-wrap: wrap;
  justify-content: center;
}

.mt-10 { margin-top: 10px; }

.link-box {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px;
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}

.link-box code { flex: 1; word-break: break-all; font-size: 12px; color: var(--text-2); }
</style>
