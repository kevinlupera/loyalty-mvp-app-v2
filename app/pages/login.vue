<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <svg width="22" height="22" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          <polygon points="7,0 13.06,3.5 13.06,10.5 7,14 0.94,10.5 0.94,3.5"/>
        </svg>
        <span>PuntoEc</span>
      </div>

      <h1>{{ t('login.title') }}</h1>
      <p class="login-sub">{{ t('login.sub') }}</p>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="field">
          <label for="username">{{ t('login.userLabel') }}</label>
          <input
            id="username"
            v-model="username"
            type="text"
            autocomplete="username"
            :placeholder="t('login.userPlaceholder')"
            :disabled="loading"
            required
          />
        </div>

        <div class="field">
          <label for="password">{{ t('login.passLabel') }}</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
            :disabled="loading"
            required
          />
        </div>

        <div v-if="error" class="error-msg">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {{ error }}
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          <span v-if="loading" class="spinner" />
          {{ loading ? t('login.submitting') : t('login.submit') }}
        </button>
      </form>

      <div class="login-back">
        <NuxtLink to="/">{{ t('login.back') }}</NuxtLink>
      </div>
    </div>

    <!-- Controls: theme + language -->
    <div class="login-controls">
      <div class="lp-lang-switcher">
        <button
          :class="['lp-lang-btn', { active: locale === 'es' }]"
          @click="setLocale('es')"
          aria-label="Español"
        >ES</button>
        <span class="lp-lang-sep">|</span>
        <button
          :class="['lp-lang-btn', { active: locale === 'en' }]"
          @click="setLocale('en')"
          aria-label="English"
        >EN</button>
      </div>
      <button class="login-theme-btn" @click="toggleDark" :aria-label="isDark ? 'Light mode' : 'Dark mode'">
        <svg v-if="isDark" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
        <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ layout: 'public' })
useHead({ title: 'Login' })

const { t, locale, setLocale } = useI18n()
const { isDark, toggleDark } = useTheme()
const { login, user } = useAuth()

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

if (import.meta.client && user.value) {
  await navigateTo('/dashboard')
}

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await login(username.value, password.value)
    await navigateTo('/dashboard')
  } catch (e: unknown) {
    const err = e as { statusMessage?: string; message?: string }
    error.value = t('login.invalidCredentials')
    console.error(err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  padding: 24px;
  position: relative;
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 40px 36px;
  box-shadow: 0 8px 40px rgba(0,0,0,0.08);
  animation: cardIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}
html.dark .login-card { box-shadow: 0 8px 40px rgba(0,0,0,0.4); }

@keyframes cardIn {
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 28px;
  color: var(--text);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}
.login-brand svg { color: var(--text-3); }

h1 {
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--text);
  margin-bottom: 6px;
}

.login-sub { font-size: 13.5px; color: var(--text-3); margin-bottom: 28px; }

.login-form { display: flex; flex-direction: column; gap: 18px; }

.field { display: flex; flex-direction: column; gap: 7px; }

.field label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
}

.field input {
  padding: 11px 14px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--bg);
  font-family: var(--font);
  font-size: 15px;
  color: var(--text);
  transition: border-color 0.15s, box-shadow 0.15s;
  width: 100%;
}
.field input:focus { outline: none; border-color: var(--text-3); box-shadow: 0 0 0 3px rgba(0,0,0,0.06); }
html.dark .field input:focus { box-shadow: 0 0 0 3px rgba(255,255,255,0.06); }
.field input:disabled { opacity: 0.5; cursor: not-allowed; }

.error-msg {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 13px;
  color: #ef4444;
  font-weight: 500;
  animation: shake 0.3s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-6px); }
  75% { transform: translateX(6px); }
}

.login-btn {
  width: 100%;
  padding: 13px;
  background: var(--ink);
  color: var(--ink-inv);
  border: none;
  border-radius: 9px;
  font-family: var(--font);
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: opacity 0.15s, box-shadow 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}
.login-btn:hover:not(:disabled) { opacity: 0.85; box-shadow: 0 4px 16px rgba(0,0,0,0.2); }
.login-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes spin { to { transform: rotate(360deg); } }

.login-back { text-align: center; margin-top: 24px; font-size: 13px; }
.login-back a { color: var(--text-3); text-decoration: none; transition: color 0.15s; }
.login-back a:hover { color: var(--text); }

/* ── Controls (top-right) ── */
.login-controls {
  position: fixed;
  top: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.lp-lang-switcher {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 4px 10px;
}

.lp-lang-btn {
  background: none;
  border: none;
  padding: 2px 4px;
  font-family: var(--font);
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--text-3);
  cursor: pointer;
  transition: color 0.15s;
  border-radius: 4px;
}
.lp-lang-btn.active { color: var(--text); }
.lp-lang-btn:hover { color: var(--text); }

.lp-lang-sep { font-size: 0.6rem; color: var(--border); user-select: none; }

.login-theme-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition), background var(--transition);
  padding: 0;
}
.login-theme-btn:hover { color: var(--text); background: var(--surface-2); }
</style>
