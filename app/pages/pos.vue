<template>
  <div class="pos-wrap">
    <h2 class="pos-title">Terminal de Canje</h2>

    <!-- Mode tabs -->
    <div class="mode-tabs">
      <button :class="['tab', mode === 'search' ? 'tab-active' : '']" @click="switchMode('search')">
        🔍 Buscar Cliente
      </button>
      <button :class="['tab', mode === 'scan' ? 'tab-active' : '']" @click="switchMode('scan')">
        📷 Escanear QR
      </button>
    </div>

    <!-- SEARCH MODE -->
    <div v-if="mode === 'search'" class="search-panel">
      <input
        v-model="searchQuery"
        @input="onSearch"
        type="text"
        class="search-input"
        placeholder="Nombre del cliente o ID..."
        autofocus
      />
      <div v-if="searching" class="hint">Buscando...</div>
      <div v-if="searchResults.length > 0" class="results-list">
        <div v-for="card in searchResults" :key="card.objectId" class="result-item" @click="selectCard(card)">
          <div class="result-avatar" :style="{ background: card.backgroundColor }">{{ initials(card.accountHolderName) }}</div>
          <div class="result-info">
            <strong>{{ card.accountHolderName }}</strong>
            <span>{{ card.name }}</span>
          </div>
          <span class="result-pts">{{ card.points }} pts</span>
        </div>
      </div>
      <div v-else-if="searchQuery && !searching" class="hint">Sin resultados.</div>
    </div>

    <!-- SCAN MODE -->
    <div v-if="mode === 'scan'" class="scan-panel">
      <div v-if="!scannerSupported" class="scan-unsupported">
        <p>Tu navegador no soporta BarcodeDetector.<br>Usa Chrome en Android o escritorio.</p>
      </div>
      <div v-else>
        <div class="video-wrapper">
          <video ref="videoEl" class="video-feed" autoplay playsinline muted></video>
          <div class="scan-overlay">
            <div class="scan-frame"></div>
            <span class="scan-hint">Apunta al QR del cliente</span>
          </div>
        </div>
        <div v-if="scanError" class="alert alert-error" style="word-break:break-all">{{ scanError }}</div>
        <button v-if="!cameraActive" @click="startCamera" class="button button-primary btn-full">Activar cámara</button>
        <button v-else @click="stopCamera" class="button button-secondary btn-full">Detener cámara</button>
        <div class="manual-entry">
          <span class="manual-label">O ingresa el código manualmente:</span>
          <div class="manual-row">
            <input v-model="manualCode" type="text" placeholder="Ej: LOYALTY1748290398762" class="manual-input" @keyup.enter="submitManual" />
            <button @click="submitManual" class="button button-secondary" :disabled="!manualCode.trim()">Buscar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- SELECTED CARD -->
    <div v-if="selectedCard" class="customer-panel">
      <div class="customer-header">
        <div class="customer-avatar" :style="{ background: selectedCard.backgroundColor }">{{ initials(selectedCard.accountHolderName) }}</div>
        <div class="customer-info">
          <h3>{{ selectedCard.accountHolderName }}</h3>
          <p>{{ selectedCard.name }}</p>
        </div>
        <div class="customer-pts">
          <span class="pts-big">{{ selectedCard.points }}</span>
          <span class="pts-label">puntos</span>
        </div>
        <button @click="selectedCard = null" class="btn-close">✕</button>
      </div>

      <div v-if="redeemMessage" :class="['alert', redeemMessage.type === 'success' ? 'alert-success' : 'alert-error']">
        {{ redeemMessage.text }}
      </div>

      <h4 class="rewards-title">Premios disponibles</h4>

      <div v-if="rewards.length === 0" class="hint">
        No hay premios. <NuxtLink to="/rewards">Configura premios</NuxtLink>
      </div>

      <div v-else class="rewards-grid">
        <div
          v-for="reward in rewards"
          :key="reward.id"
          :class="['reward-card', { 'reward-disabled': selectedCard.points < reward.pointsCost }]"
          @click="selectedCard.points >= reward.pointsCost && confirmRedeem(reward)"
        >
          <div class="reward-name">{{ reward.name }}</div>
          <div v-if="reward.description" class="reward-desc">{{ reward.description }}</div>
          <div class="reward-cost-row">
            <span :class="['reward-badge', selectedCard.points < reward.pointsCost ? 'badge-grey' : 'badge-blue']">
              {{ reward.pointsCost }} pts
            </span>
            <span v-if="selectedCard.points < reward.pointsCost" class="reward-lack">
              Faltan {{ reward.pointsCost - selectedCard.points }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm redeem modal -->
    <div v-if="pendingReward && selectedCard" class="modal-overlay" @click="pendingReward = null">
      <div class="modal" @click.stop>
        <h3>Confirmar Canje</h3>
        <p style="font-size:15px;margin:12px 0">Cliente: <strong>{{ selectedCard.accountHolderName }}</strong></p>
        <p style="font-size:15px;margin:12px 0">Premio: <strong>{{ pendingReward.name }}</strong></p>
        <p style="font-size:15px;margin:12px 0">Puntos: <strong>{{ selectedCard.points }}</strong> → <strong>{{ selectedCard.points - pendingReward.pointsCost }}</strong></p>
        <div class="button-group">
          <button @click="executeRedeem" class="button button-primary" :disabled="redeeming" style="flex:1;font-size:16px;padding:14px">
            {{ redeeming ? 'Procesando...' : '✓ Canjear' }}
          </button>
          <button @click="pendingReward = null" class="button button-secondary" style="flex:1;font-size:16px;padding:14px">Cancelar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';

interface Card {
  objectId: string;
  name: string;
  accountHolderName: string;
  points: number;
  backgroundColor: string;
  barcodeValue?: string;
}

interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
}

const mode = ref<'search' | 'scan'>('search');
const searchQuery = ref('');
const searchResults = ref<Card[]>([]);
const searching = ref(false);
const selectedCard = ref<Card | null>(null);
const rewards = ref<Reward[]>([]);
const pendingReward = ref<Reward | null>(null);
const redeeming = ref(false);
const redeemMessage = ref<{ type: string; text: string } | null>(null);

const videoEl = ref<HTMLVideoElement | null>(null);
const cameraActive = ref(false);
const scanError = ref('');
const manualCode = ref('');
const scannerSupported = ref(typeof window !== 'undefined' && 'BarcodeDetector' in window);
let stream: MediaStream | null = null;
let animFrame: number | null = null;

async function fetchRewards() {
  rewards.value = await $fetch<Reward[]>('/api/rewards');
}

let searchTimer: ReturnType<typeof setTimeout> | null = null;
function onSearch() {
  if (searchTimer) clearTimeout(searchTimer);
  if (!searchQuery.value.trim()) { searchResults.value = []; return; }
  searchTimer = setTimeout(doSearch, 280);
}

async function doSearch() {
  searching.value = true;
  try {
    searchResults.value = await $fetch<Card[]>(`/api/cards/search?q=${encodeURIComponent(searchQuery.value)}`);
  } finally {
    searching.value = false;
  }
}

function selectCard(card: Card) {
  selectedCard.value = card;
  redeemMessage.value = null;
  searchResults.value = [];
  searchQuery.value = '';
  fetchRewards();
}

function switchMode(m: 'search' | 'scan') {
  if (m !== mode.value) stopCamera();
  mode.value = m;
  scanError.value = '';
}

async function startCamera() {
  scanError.value = '';
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
    });
    if (videoEl.value) {
      videoEl.value.srcObject = stream;
      await videoEl.value.play();
      cameraActive.value = true;
      scanLoop();
    }
  } catch {
    scanError.value = 'No se pudo acceder a la cámara. Verifica permisos.';
  }
}

function stopCamera() {
  if (animFrame) cancelAnimationFrame(animFrame);
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  cameraActive.value = false;
}

async function scanLoop() {
  if (!cameraActive.value || !videoEl.value) return;
  try {
    // @ts-ignore — BarcodeDetector not in TS lib yet
    const detector = new BarcodeDetector({ formats: ['qr_code'] });
    const tick = async () => {
      if (!cameraActive.value) return;
      try {
        const results = await detector.detect(videoEl.value!);
        if (results.length > 0) {
          const val = results[0].rawValue as string;
          stopCamera();
          await lookupByBarcode(val);
          return;
        }
      } catch { /* frame skip */ }
      animFrame = requestAnimationFrame(tick);
    };
    animFrame = requestAnimationFrame(tick);
  } catch {
    scanError.value = 'Error iniciando detector de QR.';
  }
}

async function submitManual() {
  if (!manualCode.value.trim()) return;
  await lookupByBarcode(manualCode.value.trim());
  manualCode.value = '';
}

async function lookupByBarcode(rawValue: string) {
  scanError.value = '';
  let value = rawValue;
  try {
    const url = new URL(rawValue);
    const parts = url.pathname.split('/');
    const last = parts[parts.length - 1];
    if (last && last.includes('.')) value = last;
  } catch { /* not a URL */ }

  try {
    const data = await $fetch<Card>(`/api/cards/barcode/${encodeURIComponent(value)}`);
    selectCard(data);
    mode.value = 'search';
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string };
    scanError.value = err.data?.message || err.message || `QR no reconocido. Valor: "${rawValue}"`;
  }
}

function confirmRedeem(reward: Reward) {
  pendingReward.value = reward;
}

async function executeRedeem() {
  if (!selectedCard.value || !pendingReward.value) return;
  redeeming.value = true;
  try {
    const data = await $fetch<{ card: Card; reward: Reward; pointsDeducted: number }>(
      `/api/cards/${selectedCard.value.objectId}/redeem`,
      { method: 'POST', body: { rewardId: pendingReward.value.id } }
    );
    selectedCard.value = data.card;
    redeemMessage.value = { type: 'success', text: `✓ Canjeado: "${data.reward.name}" — ${data.pointsDeducted} pts descontados` };
    pendingReward.value = null;
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string };
    redeemMessage.value = { type: 'error', text: err.data?.message || err.message || 'Error al canjear' };
    pendingReward.value = null;
  } finally {
    redeeming.value = false;
  }
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

onUnmounted(stopCamera);
</script>

<style scoped>
.pos-wrap { max-width: 580px; margin: 0 auto; }

.pos-title {
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-align: center;
  margin-bottom: 28px;
  color: var(--text);
}

.mode-tabs {
  display: flex;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 20px;
  background: var(--surface-2);
  padding: 4px;
  gap: 4px;
}

.tab {
  flex: 1;
  padding: 10px;
  border: none;
  background: transparent;
  font-family: var(--font);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
  color: var(--text-3);
  transition: background 0.15s, color 0.15s;
  border-radius: 7px;
}

.tab-active { background: var(--surface); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,0.1); }

.search-input {
  width: 100%;
  font-family: var(--font);
  font-size: 1.05rem;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s;
}

.search-input:focus { border-color: var(--text-3); }

.hint { text-align: center; color: var(--text-3); padding: 20px 0; font-size: 13px; }

.results-list {
  margin-top: 8px;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  background: var(--surface);
}

.result-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--border);
  transition: background 0.1s;
}

.result-item:last-child { border-bottom: none; }
.result-item:hover { background: var(--surface-2); }

.result-avatar {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
  border-radius: 8px;
}

.result-info { flex: 1; }
.result-info strong { font-size: 14px; font-weight: 600; display: block; color: var(--text); }
.result-info span { font-size: 12px; color: var(--text-3); }

.result-pts { font-size: 1.4rem; font-weight: 300; color: var(--text); letter-spacing: -0.02em; }

.scan-panel { display: flex; flex-direction: column; gap: 12px; }

.video-wrapper {
  position: relative;
  overflow: hidden;
  background: #000;
  aspect-ratio: 4/3;
  border: 1px solid var(--border);
  border-radius: 10px;
}

.video-feed { width: 100%; height: 100%; object-fit: cover; display: block; }

.scan-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  pointer-events: none;
}

.scan-frame {
  width: 190px;
  height: 190px;
  border: 2px solid rgba(255,255,255,0.85);
  border-radius: 12px;
  box-shadow: 0 0 0 2000px rgba(0,0,0,0.4);
}

.scan-hint {
  color: white;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  background: rgba(0,0,0,0.55);
  padding: 5px 14px;
  border-radius: 20px;
}

.scan-unsupported {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  font-size: 14px;
  color: var(--text-2);
}

.btn-full { width: 100%; padding: 14px; }

.manual-entry { border-top: 1px solid var(--border); padding-top: 16px; margin-top: 8px; }

.manual-label {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 8px;
}

.manual-row { display: flex; gap: 8px; }

.manual-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text);
  font-family: 'Courier New', monospace;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s;
}

.manual-input:focus { border-color: var(--text-3); }

.customer-panel {
  margin-top: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
}

.customer-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  background: var(--ink);
  position: relative;
}

.customer-avatar {
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
  border-radius: 8px;
  color: var(--ink);
  background: var(--ink-inv);
}

.customer-info { flex: 1; }
.customer-info h3 {
  font-size: 1rem;
  font-weight: 600;
  text-transform: none;
  letter-spacing: -0.01em;
  color: var(--ink-inv);
  margin-bottom: 2px;
}
.customer-info p { font-size: 11px; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.08em; }

.customer-pts { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }

.pts-big { font-size: 2.6rem; font-weight: 300; color: var(--ink-inv); line-height: 1; letter-spacing: -0.03em; }
.pts-label { font-size: 10px; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.1em; }

.btn-close {
  position: absolute;
  top: 10px;
  right: 12px;
  background: rgba(255,255,255,0.1);
  border: none;
  font-size: 14px;
  cursor: pointer;
  color: rgba(255,255,255,0.6);
  padding: 4px 8px;
  border-radius: 5px;
  line-height: 1;
  text-transform: none;
  letter-spacing: 0;
  transition: background 0.15s;
}

.btn-close:hover { background: rgba(255,255,255,0.2); color: white; }

.rewards-title { padding: 16px 20px 6px; margin: 0; }

.rewards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1px;
  background: var(--border);
  border-top: 1px solid var(--border);
}

.reward-card {
  border: none;
  padding: 16px;
  cursor: pointer;
  background: var(--surface);
  transition: background 0.12s;
}

.reward-card:hover:not(.reward-disabled) { background: var(--surface-2); }
.reward-disabled { opacity: 0.35; cursor: not-allowed; }

.reward-name { font-weight: 600; font-size: 14px; margin-bottom: 3px; color: var(--text); }
.reward-desc { font-size: 12px; color: var(--text-3); margin-bottom: 10px; }

.reward-cost-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

.reward-badge {
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border-radius: 5px;
}

.badge-blue { background: var(--ink); color: var(--ink-inv); }
.badge-grey { background: var(--surface-2); color: var(--text-3); }
.reward-lack { font-size: 11px; color: var(--text-3); }
</style>
