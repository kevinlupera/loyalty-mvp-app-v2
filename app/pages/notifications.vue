<template>
  <div>
    <h2>Notificaciones</h2>
    <p class="page-desc">Envía mensajes push a las tarjetas Google Wallet de tus clientes. Máximo 3 notificaciones por tarjeta cada 24 horas.</p>

    <div v-if="alert" :class="['alert', alert.type === 'success' ? 'alert-success' : 'alert-error']">
      {{ alert.text }}
    </div>

    <!-- Send form -->
    <form @submit.prevent="sendNotification" class="form-section">
      <h3>Nueva Notificación</h3>

      <div class="form-group">
        <label for="subject">Título / Asunto *</label>
        <input id="subject" v-model="form.subject" type="text" placeholder="ej. ¡Oferta especial para ti!" required maxlength="60" />
        <span class="char-count">{{ form.subject.length }}/60</span>
      </div>

      <div class="form-group">
        <label for="message">Mensaje *</label>
        <textarea id="message" v-model="form.message" placeholder="Escribe el mensaje para tus clientes..." required maxlength="200" rows="4"></textarea>
        <span class="char-count">{{ form.message.length }}/200</span>
      </div>

      <div class="form-group">
        <label>Destinatarios</label>
        <div class="filter-options">
          <label class="radio-option" :class="{ active: form.filterType === 'all' }">
            <input type="radio" v-model="form.filterType" value="all" />
            <span class="radio-label">
              <strong>Todos</strong>
              <small>{{ cards.length }} tarjetas</small>
            </span>
          </label>
          <label class="radio-option" :class="{ active: form.filterType === 'points_gte' }">
            <input type="radio" v-model="form.filterType" value="points_gte" />
            <span class="radio-label">
              <strong>Por puntos</strong>
              <small>Con al menos X puntos</small>
            </span>
          </label>
          <label class="radio-option" :class="{ active: form.filterType === 'specific' }">
            <input type="radio" v-model="form.filterType" value="specific" />
            <span class="radio-label">
              <strong>Específicos</strong>
              <small>Buscar clientes</small>
            </span>
          </label>
        </div>
      </div>

      <!-- Points filter -->
      <div v-if="form.filterType === 'points_gte'" class="form-group sub-filter">
        <label for="minPoints">Mínimo de puntos</label>
        <input id="minPoints" v-model.number="form.minPoints" type="number" min="0" placeholder="ej. 50" />
        <span class="filter-preview">
          {{ pointsFilterCount }} tarjeta{{ pointsFilterCount !== 1 ? 's' : '' }} califica{{ pointsFilterCount === 1 ? '' : 'n' }}
        </span>
      </div>

      <!-- Specific cards search -->
      <div v-if="form.filterType === 'specific'" class="form-group sub-filter">
        <label for="cardSearch">Buscar clientes</label>
        <input id="cardSearch" v-model="cardSearch" type="text" placeholder="Nombre, email..." @input="searchCards" />
        <div v-if="searchResults.length > 0" class="search-results">
          <div
            v-for="card in searchResults"
            :key="card.objectId"
            class="search-result-item"
            @click="toggleCard(card)"
            :class="{ selected: selectedIds.includes(card.objectId) }"
          >
            <div class="result-avatar" :style="{ backgroundColor: card.backgroundColor }">{{ initials(card.accountHolderName) }}</div>
            <div class="result-info">
              <strong>{{ card.accountHolderName }}</strong>
              <small>{{ card.name }} · {{ card.points }} pts</small>
            </div>
            <span class="check-mark">{{ selectedIds.includes(card.objectId) ? '✓' : '+' }}</span>
          </div>
        </div>
        <div v-if="selectedIds.length > 0" class="selected-tags">
          <span v-for="id in selectedIds" :key="id" class="tag" @click="selectedIds = selectedIds.filter(x => x !== id)">
            {{ cardName(id) }} ×
          </span>
        </div>
        <span v-if="form.filterType === 'specific'" class="filter-preview">
          {{ selectedIds.length }} seleccionado{{ selectedIds.length !== 1 ? 's' : '' }}
        </span>
      </div>

      <div class="send-bar">
        <div class="recipient-summary">
          <span class="summary-count">{{ recipientCount }}</span>
          <span class="summary-label">destinatario{{ recipientCount !== 1 ? 's' : '' }}</span>
        </div>
        <button type="submit" class="button button-primary" :disabled="sending || recipientCount === 0">
          {{ sending ? 'Enviando...' : 'Enviar Notificación' }}
        </button>
      </div>
    </form>

    <!-- History -->
    <div class="form-section">
      <h3>Historial</h3>
      <div v-if="history.length === 0" class="empty-state">
        <p>No hay notificaciones enviadas aún.</p>
      </div>
      <div v-else class="history-list">
        <div v-for="n in history" :key="n.id" class="history-item">
          <div class="history-meta">
            <span class="history-date">{{ formatDate(n.sentAt) }}</span>
            <span :class="['status-badge', `status-${n.status}`]">{{ n.status }}</span>
          </div>
          <div class="history-subject">{{ n.subject }}</div>
          <div class="history-body">{{ n.message }}</div>
          <div class="history-stats">
            <span>{{ n.recipientCount }} tarjeta{{ n.recipientCount !== 1 ? 's' : '' }}</span>
            <span v-if="n.emailsSent > 0">· {{ n.emailsSent }} email{{ n.emailsSent !== 1 ? 's' : '' }}</span>
            <span v-if="n.emailsFailed > 0" class="text-error">· {{ n.emailsFailed }} fallidos</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

interface Card {
  objectId: string;
  name: string;
  accountHolderName: string;
  points: number;
  backgroundColor: string;
}

interface NotificationRecord {
  id: string;
  subject: string;
  message: string;
  recipientCount: number;
  sentAt: string;
  status: string;
  emailsSent: number;
  emailsFailed: number;
}

const cards = ref<Card[]>([]);
const history = ref<NotificationRecord[]>([]);
const alert = ref<{ type: string; text: string } | null>(null);
const sending = ref(false);
const cardSearch = ref('');
const searchResults = ref<Card[]>([]);
const selectedIds = ref<string[]>([]);

const form = ref({
  subject: '',
  message: '',
  filterType: 'all' as 'all' | 'points_gte' | 'specific',
  minPoints: 0,
});

const pointsFilterCount = computed(() =>
  cards.value.filter((c) => c.points >= (form.value.minPoints || 0)).length
);

const recipientCount = computed(() => {
  if (form.value.filterType === 'all') return cards.value.length;
  if (form.value.filterType === 'points_gte') return pointsFilterCount.value;
  return selectedIds.value.length;
});

function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

function cardName(id: string) {
  return cards.value.find((c) => c.objectId === id)?.accountHolderName ?? id.slice(0, 8);
}

function searchCards() {
  const q = cardSearch.value.toLowerCase().trim();
  if (!q) { searchResults.value = []; return; }
  searchResults.value = cards.value.filter(
    (c) => c.accountHolderName.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
  ).slice(0, 8);
}

function toggleCard(card: Card) {
  if (selectedIds.value.includes(card.objectId)) {
    selectedIds.value = selectedIds.value.filter((id) => id !== card.objectId);
  } else {
    selectedIds.value = [...selectedIds.value, card.objectId];
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('es', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

async function fetchCards() {
  try { cards.value = await $fetch<Card[]>('/api/cards'); } catch {}
}

async function fetchHistory() {
  try { history.value = await $fetch<NotificationRecord[]>('/api/notifications'); } catch {}
}

async function sendNotification() {
  sending.value = true;
  alert.value = null;

  const filter =
    form.value.filterType === 'all'
      ? { type: 'all' }
      : form.value.filterType === 'points_gte'
      ? { type: 'points_gte', minPoints: form.value.minPoints }
      : { type: 'specific', objectIds: selectedIds.value };

  try {
    const data = await $fetch<{ recipientCount: number; walletSent: number; emailsSent: number }>(
      '/api/notifications/send',
      { method: 'POST', body: { subject: form.value.subject, message: form.value.message, filter } }
    );
    alert.value = {
      type: 'success',
      text: `Enviado a ${data.recipientCount} tarjeta${data.recipientCount !== 1 ? 's' : ''}${data.walletSent ? ` · ${data.walletSent} push Wallet` : ''}${data.emailsSent ? ` · ${data.emailsSent} emails` : ''}.`,
    };
    form.value.subject = '';
    form.value.message = '';
    selectedIds.value = [];
    cardSearch.value = '';
    searchResults.value = [];
    await fetchHistory();
  } catch (e: unknown) {
    const err = e as { message?: string };
    alert.value = { type: 'error', text: err.message || 'Error al enviar' };
  } finally {
    sending.value = false;
  }
}

onMounted(() => {
  fetchCards();
  fetchHistory();
});
</script>

<style scoped>
.page-desc {
  color: var(--text-3);
  font-size: 13px;
  margin-bottom: 28px;
  border-left: 2px solid var(--border-strong);
  padding-left: 12px;
}

.char-count { font-size: 11px; color: var(--text-3); float: right; margin-top: 4px; }

textarea {
  width: 100%;
  resize: vertical;
  min-height: 80px;
  font-family: var(--font);
  font-size: 14px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  box-sizing: border-box;
  transition: border-color 0.15s;
}

textarea:focus { outline: none; border-color: var(--border-strong); }

.filter-options { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }

@media (max-width: 540px) { .filter-options { grid-template-columns: 1fr; } }

.radio-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  background: var(--surface-2);
  transition: border-color 0.15s, background 0.15s;
}

.radio-option input[type="radio"] { display: none; }
.radio-option.active { border-color: var(--border-strong); background: var(--surface); }
.radio-option:hover:not(.active) { border-color: var(--text-3); }

.radio-label { display: flex; flex-direction: column; gap: 2px; }
.radio-label strong { font-size: 13px; color: var(--text); font-weight: 600; }
.radio-label small { font-size: 11px; color: var(--text-3); }

.sub-filter { background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }

.filter-preview { display: block; font-size: 12px; color: var(--text-2); margin-top: 8px; }

.search-results { border: 1px solid var(--border); border-radius: var(--radius); margin-top: 8px; overflow: hidden; background: var(--surface); }

.search-result-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  cursor: pointer;
  border-bottom: 1px solid var(--border);
  transition: background 0.1s;
}

.search-result-item:last-child { border-bottom: none; }
.search-result-item:hover { background: var(--surface-2); }
.search-result-item.selected { background: var(--surface-2); }

.result-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.result-info { flex: 1; }
.result-info strong { font-size: 13px; display: block; color: var(--text); }
.result-info small { font-size: 11px; color: var(--text-3); }

.check-mark { font-size: 14px; font-weight: 700; color: var(--text-3); width: 20px; text-align: center; }

.selected-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }

.tag {
  background: var(--ink);
  color: var(--ink-inv);
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 600;
}

.send-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  gap: 16px;
}

.recipient-summary { display: flex; align-items: baseline; gap: 6px; }

.summary-count { font-size: 2rem; font-weight: 800; color: var(--text); line-height: 1; }
.summary-label { font-size: 12px; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.08em; }

.empty-state { color: var(--text-3); font-size: 14px; text-align: center; padding: 24px 0; }

.history-list { display: flex; flex-direction: column; gap: 10px; }

.history-item { border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; background: var(--surface-2); }

.history-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.history-date { font-size: 11px; color: var(--text-3); }

.status-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-sent { background: #e8f5e9; color: #2e7d32; }
.status-partial { background: #fff3e0; color: #e65100; }
.status-queued { background: var(--surface); color: var(--text-3); border: 1px solid var(--border); }

html.dark .status-sent { background: #1b2e1b; color: #81c784; }
html.dark .status-partial { background: #2e1a00; color: #ffb74d; }

.history-subject { font-size: 14px; font-weight: 600; color: var(--text); margin-bottom: 4px; }
.history-body { font-size: 13px; color: var(--text-2); margin-bottom: 8px; white-space: pre-wrap; }
.history-stats { font-size: 11px; color: var(--text-3); display: flex; gap: 8px; }
.text-error { color: #c62828; }

html.dark .text-error { color: #ef9a9a; }
</style>
