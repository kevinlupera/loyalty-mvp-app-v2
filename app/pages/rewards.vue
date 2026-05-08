<template>
  <div>
    <h2>Configurar Premios</h2>

    <div v-if="message" :class="['alert', message.type === 'success' ? 'alert-success' : 'alert-error']">
      {{ message.text }}
    </div>

    <!-- Add reward form -->
    <div class="form-section">
      <h3>{{ editingId ? 'Editar Premio' : 'Nuevo Premio' }}</h3>
      <form @submit.prevent="saveReward">
        <div class="form-group">
          <label>Nombre del Premio</label>
          <input v-model="form.name" type="text" placeholder="Ej: Café gratis" required />
        </div>
        <div class="form-group">
          <label>Descripción</label>
          <input v-model="form.description" type="text" placeholder="Ej: 1 café americano de cualquier tamaño" />
        </div>
        <div class="form-group">
          <label>Puntos requeridos</label>
          <input v-model.number="form.pointsCost" type="number" min="1" placeholder="Ej: 10" required />
        </div>
        <div class="button-group">
          <button type="submit" class="button button-primary" :disabled="saving">
            {{ saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Agregar Premio' }}
          </button>
          <button v-if="editingId" type="button" @click="cancelEdit" class="button button-secondary">Cancelar</button>
        </div>
      </form>
    </div>

    <!-- Rewards list -->
    <div class="form-section">
      <h3>Premios configurados</h3>
      <div v-if="rewards.length === 0" class="text-center mt-20">
        <p>No hay premios. Agrega uno arriba.</p>
      </div>
      <div v-else class="rewards-list">
        <div v-for="reward in rewards" :key="reward.id" class="reward-item">
          <div class="reward-info">
            <strong>{{ reward.name }}</strong>
            <p v-if="reward.description">{{ reward.description }}</p>
          </div>
          <div class="reward-cost">
            <span class="points-badge">{{ reward.pointsCost }} pts</span>
          </div>
          <div class="reward-actions">
            <button @click="startEdit(reward)" class="button button-small button-secondary">Editar</button>
            <button @click="deleteReward(reward.id)" class="button button-small button-danger">Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  createdAt: string;
}

const rewards = ref<Reward[]>([]);
const saving = ref(false);
const editingId = ref<string | null>(null);
const message = ref<{ type: string; text: string } | null>(null);

const form = ref({ name: '', description: '', pointsCost: 1 });

async function fetchRewards() {
  rewards.value = await $fetch<Reward[]>('/api/rewards');
}

async function saveReward() {
  saving.value = true;
  message.value = null;
  try {
    if (editingId.value) {
      await $fetch(`/api/rewards/${editingId.value}`, { method: 'PUT', body: form.value });
    } else {
      await $fetch('/api/rewards', { method: 'POST', body: form.value });
    }
    await fetchRewards();
    message.value = { type: 'success', text: editingId.value ? 'Premio actualizado.' : 'Premio agregado.' };
    cancelEdit();
  } catch (e: unknown) {
    const err = e as { message?: string };
    message.value = { type: 'error', text: err.message || 'Error' };
  } finally {
    saving.value = false;
  }
}

function startEdit(reward: Reward) {
  editingId.value = reward.id;
  form.value = { name: reward.name, description: reward.description, pointsCost: reward.pointsCost };
}

function cancelEdit() {
  editingId.value = null;
  form.value = { name: '', description: '', pointsCost: 1 };
}

async function deleteReward(id: string) {
  if (!confirm('¿Eliminar este premio?')) return;
  await $fetch(`/api/rewards/${id}`, { method: 'DELETE' });
  await fetchRewards();
  message.value = { type: 'success', text: 'Premio eliminado.' };
}

onMounted(fetchRewards);
</script>

<style scoped>
.rewards-list { display: flex; flex-direction: column; gap: 8px; }

.reward-item {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px 20px;
  transition: background 0.12s, border-color 0.12s;
}

.reward-item:hover { background: var(--surface-2); border-color: var(--text-3); }
.reward-info { flex: 1; }
.reward-info strong { font-size: 15px; font-weight: 600; color: var(--text); }
.reward-info p { margin: 3px 0 0; color: var(--text-3); font-size: 13px; }
.reward-cost { flex-shrink: 0; }

.points-badge {
  background: var(--ink);
  color: var(--ink-inv);
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border-radius: 7px;
}

.reward-actions { display: flex; gap: 8px; flex-shrink: 0; }

.button-danger { background: #ea4335; color: white; border: none; cursor: pointer; }
.button-danger:hover { background: #c5221f; }
</style>
