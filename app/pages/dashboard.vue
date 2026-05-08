<template>
  <div class="cards-page">

    <!-- ── Page header ── -->
    <div class="page-header">
      <div class="page-header-left">
        <h2 class="page-title">Members</h2>
        <span v-if="!loading" class="member-count">{{ cards.length }}</span>
      </div>
      <NuxtLink to="/cards/new" class="button button-primary new-card-btn">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        New Card
      </NuxtLink>
    </div>

    <!-- ── Stats row ── -->
    <div v-if="!loading && cards.length > 0" class="stats-row">
      <div class="stat-item">
        <span class="stat-value">{{ cards.length }}</span>
        <span class="stat-label">Total Members</span>
      </div>
      <div class="stat-divider" />
      <div class="stat-item">
        <span class="stat-value">{{ totalPoints.toLocaleString() }}</span>
        <span class="stat-label">Points Issued</span>
      </div>
      <div class="stat-divider" />
      <div class="stat-item">
        <span class="stat-value">{{ avgPoints.toLocaleString() }}</span>
        <span class="stat-label">Avg Points</span>
      </div>
      <div class="stat-divider" />
      <div class="stat-item">
        <span class="stat-value">{{ topPoints.toLocaleString() }}</span>
        <span class="stat-label">Top Balance</span>
      </div>
    </div>

    <!-- ── Toolbar ── -->
    <div class="toolbar">
      <div class="search-wrap">
        <svg class="search-icon" width="15" height="15" viewBox="0 0 15 15" fill="none">
          <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" stroke-width="1.5"/>
          <path d="M10.5 10.5L13.5 13.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <input
          v-model="searchQuery"
          class="search-input"
          type="text"
          placeholder="Search by name or program…"
          autocomplete="off"
        />
        <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>

      <div class="filter-chips">
        <button
          v-for="f in FILTERS"
          :key="f.key"
          class="chip"
          :class="{ active: activeFilter === f.key }"
          @click="activeFilter = f.key"
        >
          {{ f.label }}
          <span v-if="f.key !== 'all'" class="chip-count">{{ filterCount(f.key) }}</span>
        </button>
      </div>

      <div class="sort-wrap">
        <select v-model="sortBy" class="sort-select">
          <option value="date-desc">Newest</option>
          <option value="date-asc">Oldest</option>
          <option value="pts-desc">Points ↓</option>
          <option value="pts-asc">Points ↑</option>
          <option value="name-asc">Name A–Z</option>
        </select>
      </div>
    </div>

    <!-- ── Results meta ── -->
    <div v-if="!loading && cards.length > 0" class="results-meta">
      <span v-if="searchQuery || activeFilter !== 'all'">
        Showing <strong>{{ filteredCards.length }}</strong> of <strong>{{ cards.length }}</strong> members
      </span>
      <span v-else>
        <strong>{{ cards.length }}</strong> members total
      </span>
    </div>

    <!-- ── Loading ── -->
    <div v-if="loading" class="loading-state">
      <div class="loading-rows">
        <div v-for="n in 5" :key="n" class="loading-row">
          <div class="loading-avatar" />
          <div class="loading-lines">
            <div class="loading-line loading-line--name" />
            <div class="loading-line loading-line--sub" />
          </div>
          <div class="loading-pts" />
        </div>
      </div>
    </div>

    <!-- ── Empty state ── -->
    <div v-else-if="cards.length === 0" class="empty-state">
      <div class="empty-icon">◉</div>
      <p class="empty-title">No members yet</p>
      <p class="empty-sub">Create your first loyalty card to get started.</p>
      <NuxtLink to="/cards/new" class="button button-primary" style="margin-top:20px">Create First Card</NuxtLink>
    </div>

    <!-- ── No results ── -->
    <div v-else-if="filteredCards.length === 0" class="empty-state">
      <div class="empty-icon">⌕</div>
      <p class="empty-title">No matches found</p>
      <p class="empty-sub">Try a different search or filter.</p>
      <button class="button button-secondary" style="margin-top:16px" @click="searchQuery = ''; activeFilter = 'all'">Clear filters</button>
    </div>

    <!-- ── Card list ── -->
    <div v-else class="card-list">
      <div
        v-for="card in filteredCards"
        :key="card.objectId"
        class="card-row"
        :style="{ '--accent': card.backgroundColor }"
      >
        <div class="card-row-avatar">
          <div class="card-avatar" :style="{ background: card.backgroundColor }">
            {{ card.accountHolderName.charAt(0).toUpperCase() }}
          </div>
        </div>

        <div class="card-row-info">
          <span class="card-row-name">{{ card.accountHolderName }}</span>
          <span class="card-row-program">{{ card.name }}</span>
        </div>

        <div class="card-row-points">
          <span class="card-row-pts-value">{{ card.points.toLocaleString() }}</span>
          <span class="card-row-pts-label">pts</span>
        </div>

        <div class="card-row-date">
          {{ formatDate(card.createdAt) }}
        </div>

        <div class="card-row-actions">
          <button class="action-btn action-btn--pts" @click="editPoints(card)" title="Add/Edit Points">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1v11M1 6.5h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <span>Pts</span>
          </button>
          <button class="action-btn action-btn--redeem" @click="openRedeem(card)" title="Canjear Premio">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 6.5h9M7 2.5l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>Canjear</span>
          </button>
          <NuxtLink :to="`/cards/${card.objectId}`" class="action-btn action-btn--edit" title="Edit Card">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M9 2l2 2-7 7H2V9l7-7z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>Edit</span>
          </NuxtLink>
          <button class="action-btn action-btn--delete" @click="confirmDelete(card)" title="Delete Card">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 3.5h9M5 3.5V2h3v1.5M4 3.5l.5 7h4l.5-7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- ── Add points modal ── -->
    <div v-if="selectedCard" class="modal-overlay" @click="selectedCard = null">
      <div class="modal" @click.stop>
        <h3 style="font-size:1.1rem;font-weight:700;text-transform:none;letter-spacing:0;color:var(--text);margin-bottom:18px">
          Update Points
        </h3>
        <p style="margin-bottom:16px;font-size:13px;color:var(--text-2)">
          {{ selectedCard.accountHolderName }} · currently <strong>{{ selectedCard.points }} pts</strong>
        </p>
        <div class="form-group">
          <label>New Points Balance</label>
          <input v-model.number="newPoints" type="number" placeholder="Enter points" />
        </div>
        <div class="button-group">
          <button @click="updatePoints" class="button button-primary">Update</button>
          <button @click="selectedCard = null" class="button button-secondary">Cancel</button>
        </div>
      </div>
    </div>

    <!-- ── Redeem modal ── -->
    <div v-if="redeemCard" class="modal-overlay" @click="closeRedeem">
      <div class="modal" @click.stop>
        <h3 style="font-size:1.1rem;font-weight:700;text-transform:none;letter-spacing:0;color:var(--text);margin-bottom:6px">Canjear Premio</h3>
        <p class="redeem-balance">{{ redeemCard.accountHolderName }} · <strong>{{ redeemCard.points }} pts</strong> disponibles</p>
        <div v-if="redeemMessage" :class="['alert', redeemMessage.type === 'success' ? 'alert-success' : 'alert-error']">
          {{ redeemMessage.text }}
        </div>
        <div v-if="rewards.length === 0" class="text-center mt-20">
          <p>No hay premios configurados. <NuxtLink to="/rewards">Configura premios</NuxtLink></p>
        </div>
        <div v-else class="rewards-options">
          <div
            v-for="reward in rewards"
            :key="reward.id"
            :class="['reward-option', { disabled: redeemCard.points < reward.pointsCost }]"
            @click="redeemCard.points >= reward.pointsCost && selectReward(reward)"
          >
            <div class="reward-option-info">
              <strong>{{ reward.name }}</strong>
              <p v-if="reward.description">{{ reward.description }}</p>
            </div>
            <span class="points-badge" :class="{ 'badge-disabled': redeemCard.points < reward.pointsCost }">
              {{ reward.pointsCost }} pts
            </span>
          </div>
        </div>
        <div class="button-group mt-20">
          <button @click="closeRedeem" class="button button-secondary">Cerrar</button>
        </div>
      </div>
    </div>

    <!-- ── Delete confirm modal ── -->
    <div v-if="deleteTarget" class="modal-overlay" @click="deleteTarget = null">
      <div class="modal" @click.stop>
        <h3 style="font-size:1.1rem;font-weight:700;text-transform:none;letter-spacing:0;color:var(--text);margin-bottom:10px">Delete Card</h3>
        <p style="font-size:14px;color:var(--text-2);margin-bottom:20px">
          Delete card for <strong>{{ deleteTarget.accountHolderName }}</strong>? This cannot be undone.
        </p>
        <div class="button-group">
          <button @click="executeDelete" class="button button-danger" :disabled="deleting">
            {{ deleting ? 'Deleting…' : 'Delete' }}
          </button>
          <button @click="deleteTarget = null" class="button button-secondary">Cancel</button>
        </div>
      </div>
    </div>

    <!-- ── Redeem confirm modal ── -->
    <div v-if="confirmReward" class="modal-overlay" @click="confirmReward = null">
      <div class="modal" @click.stop>
        <h3 style="font-size:1.1rem;font-weight:700;text-transform:none;letter-spacing:0;color:var(--text);margin-bottom:10px">Confirmar Canje</h3>
        <p style="font-size:14px;color:var(--text-2)">
          ¿Canjear <strong>{{ confirmReward.name }}</strong> por <strong>{{ confirmReward.pointsCost }} pts</strong>?
        </p>
        <p style="font-size:14px;color:var(--text-2);margin-top:6px">
          {{ redeemCard?.points }} → {{ (redeemCard?.points ?? 0) - confirmReward.pointsCost }} pts
        </p>
        <div class="button-group" style="margin-top:20px">
          <button @click="executeRedeem" class="button button-primary" :disabled="redeeming">
            {{ redeeming ? 'Canjeando…' : 'Confirmar' }}
          </button>
          <button @click="confirmReward = null" class="button button-secondary">Cancelar</button>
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
  createdAt: string;
}

interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
}

const cards    = ref<Card[]>([]);
const rewards  = ref<Reward[]>([]);
const loading  = ref(false);

const searchQuery  = ref('');
const activeFilter = ref<'all' | 'high' | 'low' | 'recent'>('all');
const sortBy       = ref('date-desc');

const FILTERS = [
  { key: 'all',    label: 'All' },
  { key: 'high',   label: 'High Points' },
  { key: 'low',    label: 'Low Points' },
  { key: 'recent', label: 'Recent' },
] as const;

const totalPoints = computed(() => cards.value.reduce((s, c) => s + c.points, 0));
const avgPoints   = computed(() => cards.value.length ? Math.round(totalPoints.value / cards.value.length) : 0);
const topPoints   = computed(() => cards.value.length ? Math.max(...cards.value.map(c => c.points)) : 0);

function filterCount(key: string) {
  return applyFilter(cards.value, key as 'all' | 'high' | 'low' | 'recent').length;
}

function applyFilter(list: Card[], filter: 'all' | 'high' | 'low' | 'recent') {
  if (filter === 'all') return list;
  const threshold = list.length ? Math.max(...list.map(c => c.points)) * 0.5 : 100;
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  if (filter === 'high')   return list.filter(c => c.points >= threshold);
  if (filter === 'low')    return list.filter(c => c.points < threshold);
  if (filter === 'recent') return list.filter(c => new Date(c.createdAt).getTime() >= sevenDaysAgo);
  return list;
}

const filteredCards = computed(() => {
  let list = [...cards.value];
  const q = searchQuery.value.toLowerCase().trim();
  if (q) {
    list = list.filter(c =>
      c.accountHolderName.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q)
    );
  }
  list = applyFilter(list, activeFilter.value);
  if (sortBy.value === 'date-desc') list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  if (sortBy.value === 'date-asc')  list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  if (sortBy.value === 'pts-desc')  list.sort((a, b) => b.points - a.points);
  if (sortBy.value === 'pts-asc')   list.sort((a, b) => a.points - b.points);
  if (sortBy.value === 'name-asc')  list.sort((a, b) => a.accountHolderName.localeCompare(b.accountHolderName));
  return list;
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' });
}

const selectedCard  = ref<Card | null>(null);
const newPoints     = ref(0);
const redeemCard    = ref<Card | null>(null);
const confirmReward = ref<Reward | null>(null);
const redeemMessage = ref<{ type: string; text: string } | null>(null);
const redeeming     = ref(false);
const deleteTarget  = ref<Card | null>(null);
const deleting      = ref(false);

async function fetchCards() {
  loading.value = true;
  try { cards.value = await $fetch<Card[]>('/api/cards'); }
  catch (e) { console.error(e); }
  finally { loading.value = false; }
}

async function fetchRewards() {
  try { rewards.value = await $fetch<Reward[]>('/api/rewards'); }
  catch (e) { console.error(e); }
}

function editPoints(card: Card) { selectedCard.value = card; newPoints.value = card.points; }

async function updatePoints() {
  if (!selectedCard.value) return;
  try {
    const updated = await $fetch<Card>(`/api/cards/${selectedCard.value.objectId}/points`, {
      method: 'PATCH', body: { points: newPoints.value },
    });
    const idx = cards.value.findIndex(c => c.objectId === updated.objectId);
    if (idx >= 0) cards.value[idx] = updated;
    selectedCard.value = null;
  } catch (e) { console.error(e); }
}

function confirmDelete(card: Card) { deleteTarget.value = card; }

async function executeDelete() {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    await $fetch<void>(`/api/cards/${deleteTarget.value.objectId}`, { method: 'DELETE' });
    cards.value = cards.value.filter(c => c.objectId !== deleteTarget.value!.objectId);
    deleteTarget.value = null;
  } catch (e) { console.error(e); }
  finally { deleting.value = false; }
}

function openRedeem(card: Card) { redeemCard.value = card; redeemMessage.value = null; confirmReward.value = null; }
function closeRedeem() { redeemCard.value = null; confirmReward.value = null; redeemMessage.value = null; }
function selectReward(reward: Reward) { confirmReward.value = reward; }

async function executeRedeem() {
  if (!redeemCard.value || !confirmReward.value) return;
  redeeming.value = true;
  try {
    const data = await $fetch<{ card: Card; reward: Reward; pointsDeducted: number }>(
      `/api/cards/${redeemCard.value.objectId}/redeem`,
      { method: 'POST', body: { rewardId: confirmReward.value.id } }
    );
    const idx = cards.value.findIndex(c => c.objectId === data.card.objectId);
    if (idx >= 0) cards.value[idx] = data.card;
    redeemCard.value = data.card;
    confirmReward.value = null;
    redeemMessage.value = { type: 'success', text: `¡Canjeaste "${data.reward.name}" por ${data.pointsDeducted} pts!` };
  } catch (e: unknown) {
    const err = e as { message?: string };
    confirmReward.value = null;
    redeemMessage.value = { type: 'error', text: err.message || 'Error al canjear' };
  } finally { redeeming.value = false; }
}

onMounted(() => { fetchCards(); fetchRewards(); });
</script>

<style scoped>
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.page-header-left { display: flex; align-items: center; gap: 10px; }
.page-title { font-size: 1.6rem; font-weight: 700; letter-spacing: -0.02em; color: var(--text); margin: 0; }
.member-count { background: var(--surface-2); border: 1px solid var(--border); color: var(--text-3); font-size: 0.72rem; font-weight: 700; padding: 3px 9px; border-radius: 20px; letter-spacing: 0.04em; }
.new-card-btn { display: flex; align-items: center; gap: 7px; }

.stats-row { display: flex; align-items: center; gap: 0; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 24px; margin-bottom: 20px; overflow-x: auto; }
.stat-item { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 100px; }
.stat-value { font-size: 1.6rem; font-weight: 300; letter-spacing: -0.04em; color: var(--text); font-variant-numeric: tabular-nums; line-height: 1; }
.stat-label { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-3); }
.stat-divider { width: 1px; height: 36px; background: var(--border); margin: 0 24px; flex-shrink: 0; }

.toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
.search-wrap { position: relative; flex: 1; min-width: 200px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-3); pointer-events: none; }
.search-input { width: 100%; padding: 9px 36px 9px 36px; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; font-size: 14px; color: var(--text); font-family: var(--font); transition: border-color 0.15s, box-shadow 0.15s; }
.search-input:focus { outline: none; border-color: var(--text-3); box-shadow: 0 0 0 3px rgba(0,0,0,0.05); }
html.dark .search-input:focus { box-shadow: 0 0 0 3px rgba(255,255,255,0.05); }
.search-clear { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-3); cursor: pointer; padding: 4px; border-radius: 4px; display: flex; align-items: center; font-size: 0; }
.search-clear:hover { color: var(--text); background: var(--surface-2); }

.filter-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.chip { display: inline-flex; align-items: center; gap: 5px; padding: 6px 12px; border: 1px solid var(--border); border-radius: 20px; background: var(--surface); color: var(--text-2); font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; cursor: pointer; transition: all 0.13s; font-family: var(--font); white-space: nowrap; }
.chip:hover { border-color: var(--text-3); color: var(--text); }
.chip.active { background: var(--ink); border-color: var(--ink); color: var(--ink-inv); }
.chip-count { background: rgba(255,255,255,0.2); border-radius: 10px; padding: 1px 5px; font-size: 0.65rem; }
.chip:not(.active) .chip-count { background: var(--surface-2); color: var(--text-3); }

.sort-select { padding: 7px 10px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text-2); font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; font-family: var(--font); cursor: pointer; width: auto; }
.results-meta { font-size: 12px; color: var(--text-3); margin-bottom: 10px; }

.card-list { display: flex; flex-direction: column; gap: 0; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: var(--surface); }
.card-row { display: grid; grid-template-columns: 44px 1fr auto auto auto; align-items: center; gap: 0 16px; padding: 14px 16px; border-bottom: 1px solid var(--border); transition: background 0.12s; position: relative; }
.card-row:last-child { border-bottom: none; }
.card-row::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--accent); opacity: 0; transition: opacity 0.15s; }
.card-row:hover { background: var(--surface-2); }
.card-row:hover::before { opacity: 1; }

.card-row-avatar { display: flex; align-items: center; }
.card-avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.88rem; font-weight: 800; color: white; text-shadow: 0 1px 3px rgba(0,0,0,0.3); flex-shrink: 0; }

.card-row-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.card-row-name { font-size: 0.95rem; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-row-program { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.card-row-points { display: flex; align-items: baseline; gap: 4px; justify-content: flex-end; min-width: 80px; }
.card-row-pts-value { font-size: 1.35rem; font-weight: 300; color: var(--text); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; line-height: 1; }
.card-row-pts-label { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-3); }
.card-row-date { font-size: 11px; color: var(--text-3); white-space: nowrap; min-width: 80px; text-align: right; }

.card-row-actions { display: flex; align-items: center; gap: 4px; }
.action-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 10px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); color: var(--text-2); font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; cursor: pointer; transition: all 0.13s; font-family: var(--font); text-decoration: none; white-space: nowrap; }
.action-btn:hover { border-color: var(--text-3); color: var(--text); background: var(--surface-2); }
.action-btn--pts:hover   { border-color: #22c55e; color: #22c55e; background: rgba(34,197,94,0.06); }
.action-btn--redeem:hover { border-color: #3b82f6; color: #3b82f6; background: rgba(59,130,246,0.06); }
.action-btn--delete { padding: 6px 8px; color: var(--text-3); }
.action-btn--delete:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.06); }

.loading-rows { display: flex; flex-direction: column; gap: 0; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.loading-row { display: grid; grid-template-columns: 44px 1fr 80px; align-items: center; gap: 16px; padding: 14px 16px; border-bottom: 1px solid var(--border); background: var(--surface); }
.loading-row:last-child { border-bottom: none; }
.loading-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--surface-2); animation: shimmer 1.4s ease-in-out infinite; }
.loading-lines { display: flex; flex-direction: column; gap: 6px; }
.loading-line { height: 10px; border-radius: 5px; background: var(--surface-2); animation: shimmer 1.4s ease-in-out infinite; }
.loading-line--name { width: 55%; }
.loading-line--sub  { width: 30%; }
.loading-pts { height: 22px; width: 70px; border-radius: 5px; margin-left: auto; background: var(--surface-2); animation: shimmer 1.4s ease-in-out infinite; }
@keyframes shimmer { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }

.empty-state { text-align: center; padding: 64px 24px; border: 1px dashed var(--border); border-radius: var(--radius); background: var(--surface); }
.empty-icon { font-size: 2.4rem; color: var(--text-3); margin-bottom: 14px; line-height: 1; }
.empty-title { font-size: 1rem; font-weight: 700; color: var(--text); margin-bottom: 6px; }
.empty-sub { font-size: 13px; color: var(--text-3); margin: 0; }

.redeem-balance { margin-bottom: 16px; font-size: 13px; color: var(--text-2); }
.rewards-options { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
.reward-option { display: flex; align-items: center; gap: 12px; padding: 13px 16px; cursor: pointer; background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; transition: background 0.12s, border-color 0.12s; }
.reward-option:hover:not(.disabled) { background: var(--surface); border-color: var(--text-3); }
.reward-option.disabled { opacity: 0.35; cursor: not-allowed; }
.reward-option-info { flex: 1; }
.reward-option-info strong { font-size: 14px; font-weight: 600; color: var(--text); }
.reward-option-info p { font-size: 12px; color: var(--text-3); margin: 2px 0 0; }
.points-badge { background: var(--ink); color: var(--ink-inv); padding: 3px 10px; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; border-radius: 5px; }
.badge-disabled { background: var(--surface-2); color: var(--text-3); border: 1px solid var(--border); }
.mt-20 { margin-top: 20px; }

@media (max-width: 640px) {
  .stats-row { gap: 0; padding: 12px 16px; }
  .stat-divider { margin: 0 14px; }
  .stat-value { font-size: 1.2rem; }
  .toolbar { flex-direction: column; align-items: stretch; }
  .search-wrap { min-width: unset; }
  .card-row { grid-template-columns: 36px 1fr auto; grid-template-rows: auto auto; gap: 4px 10px; }
  .card-row-avatar { grid-row: 1 / 3; }
  .card-row-date { display: none; }
  .card-row-actions { grid-column: 1 / -1; padding-top: 8px; border-top: 1px solid var(--border); margin-top: 4px; }
  .action-btn span { display: none; }
  .action-btn { padding: 7px; }
}
</style>
