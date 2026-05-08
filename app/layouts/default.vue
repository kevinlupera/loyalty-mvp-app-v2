<template>
  <div>
    <header>
      <div class="container">
        <NuxtLink to="/dashboard" class="logo-link" @click="menuOpen = false">
          <svg class="logo-icon" width="13" height="13" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <polygon points="7,0 13.06,3.5 13.06,10.5 7,14 0.94,10.5 0.94,3.5"/>
          </svg>
          <span class="logo-text">PuntoEc</span>
        </NuxtLink>

        <nav class="desktop-nav" aria-label="Main navigation">
          <NuxtLink to="/dashboard">{{ t('nav.members') }}</NuxtLink>
          <NuxtLink to="/cards/new">{{ t('nav.newCard') }}</NuxtLink>
          <NuxtLink to="/rewards">{{ t('nav.rewards') }}</NuxtLink>
          <NuxtLink to="/pos">{{ t('nav.terminal') }}</NuxtLink>
          <NuxtLink to="/notifications">{{ t('nav.notifs') }}</NuxtLink>
          <NuxtLink to="/settings">{{ t('nav.settings') }}</NuxtLink>
        </nav>

        <div class="header-controls">
          <span v-if="user" class="user-badge">{{ user.username }}</span>

          <button class="theme-btn" @click="toggleDark" :aria-label="isDark ? 'Light mode' : 'Dark mode'">
            <Transition name="icon-swap" mode="out-in">
              <svg v-if="isDark" key="sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
              <svg v-else key="moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            </Transition>
          </button>

          <button class="logout-btn" @click="logout" title="Sign out">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>

          <button
            class="hamburger"
            :class="{ open: menuOpen }"
            @click="menuOpen = !menuOpen"
            :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
            :aria-expanded="menuOpen"
          >
            <span class="bar" />
            <span class="bar" />
            <span class="bar" />
          </button>
        </div>
      </div>
    </header>

    <Transition name="overlay">
      <div v-if="menuOpen" class="mobile-overlay" role="dialog" aria-label="Navigation menu">
        <nav class="mobile-nav" aria-label="Mobile navigation">
          <NuxtLink
            v-for="(link, i) in navLinks"
            :key="link.to"
            :to="link.to"
            :style="{ '--i': i }"
            @click="menuOpen = false"
          >
            <span class="link-index">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="link-name">{{ link.label }}</span>
          </NuxtLink>
        </nav>

        <div class="mobile-footer">
          <button class="mobile-theme-btn" @click="toggleDark">
            <svg v-if="isDark" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
            {{ isDark ? 'Light mode' : 'Dark mode' }}
          </button>
          <button v-if="user" class="mobile-logout-btn" @click="logout">
            Sign out · {{ user.username }}
          </button>
        </div>
      </div>
    </Transition>

    <main class="container">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const { t } = useI18n()
const { isDark, toggleDark } = useTheme()
const { user, logout } = useAuth()

const menuOpen = ref(false)

const navLinks = computed(() => [
  { to: '/dashboard', label: t('nav.members') },
  { to: '/cards/new', label: t('nav.newCard') },
  { to: '/rewards', label: t('nav.rewards') },
  { to: '/pos', label: t('nav.terminal') },
  { to: '/notifications', label: t('nav.notifs') },
  { to: '/settings', label: t('nav.settings') },
])

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') menuOpen.value = false
}

watch(menuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

let mq: MediaQueryList | null = null
function onMqChange(e: MediaQueryListEvent) {
  if (e.matches) menuOpen.value = false
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  mq = window.matchMedia('(min-width: 769px)')
  mq.addEventListener('change', onMqChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  mq?.removeEventListener('change', onMqChange)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.logo-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--text);
  flex-shrink: 0;
}

.logo-icon { color: var(--text-3); transition: color var(--transition); flex-shrink: 0; }
.logo-link:hover .logo-icon { color: var(--text); }

.logo-text {
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text);
}

.desktop-nav { display: flex; align-items: center; gap: 2px; }

.header-controls { display: flex; align-items: center; gap: 6px; }

.user-badge {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-3);
  background: var(--surface-2);
  border: 1px solid var(--border);
  padding: 4px 10px;
  border-radius: 20px;
}

.theme-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition), background var(--transition), border-color var(--transition);
  flex-shrink: 0;
  padding: 0;
}
.theme-btn:hover { color: var(--text); background: var(--surface-2); border-color: var(--text-3); }

.logout-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition), background var(--transition), border-color var(--transition);
  flex-shrink: 0;
  padding: 0;
}
.logout-btn:hover { color: #ef4444; background: rgba(239,68,68,0.06); border-color: #ef4444; }

.icon-swap-enter-active { animation: iconIn 0.22s cubic-bezier(0.34, 1.56, 0.64, 1); }
.icon-swap-leave-active { animation: iconOut 0.14s ease-in forwards; }

@keyframes iconIn {
  from { opacity: 0; transform: rotate(-45deg) scale(0.5); }
  to   { opacity: 1; transform: rotate(0deg) scale(1); }
}
@keyframes iconOut {
  from { opacity: 1; transform: rotate(0deg) scale(1); }
  to   { opacity: 0; transform: rotate(45deg) scale(0.5); }
}

.hamburger {
  display: none;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: transparent;
  cursor: pointer;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0;
  transition: background var(--transition), border-color var(--transition);
}
.hamburger:hover { background: var(--surface-2); border-color: var(--text-3); }

.bar {
  display: block;
  width: 18px;
  height: 1.5px;
  background: var(--text-2);
  border-radius: 2px;
  transform-origin: center;
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease, background var(--transition);
}
.hamburger.open .bar:nth-child(1) { transform: translateY(6.5px) rotate(45deg); background: var(--text); }
.hamburger.open .bar:nth-child(2) { opacity: 0; transform: scaleX(0); }
.hamburger.open .bar:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); background: var(--text); }

.mobile-overlay {
  position: fixed;
  inset: 0;
  top: 58px;
  z-index: 40;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 32px 24px 48px;
  overflow-y: auto;
}

.overlay-enter-active { animation: overlayIn 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
.overlay-leave-active { animation: overlayOut 0.2s ease-in; }

@keyframes overlayIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes overlayOut { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-6px); } }

.mobile-nav { display: flex; flex-direction: column; }

.mobile-nav a {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 15px 0;
  text-decoration: none;
  border-bottom: 1px solid var(--border);
  color: var(--text-3);
  background: none;
  border-radius: 0;
  font-size: inherit;
  font-weight: inherit;
  text-transform: none;
  letter-spacing: normal;
  opacity: 0;
  animation: linkIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: calc(var(--i) * 50ms + 60ms);
  transition: color var(--transition);
}
.mobile-nav a:first-child { border-top: 1px solid var(--border); }
.mobile-nav a:hover { color: var(--text); background: none; }
.mobile-nav a.router-link-exact-active, .mobile-nav a.router-link-active { color: var(--text); background: none; }
.mobile-nav a.router-link-exact-active .link-name, .mobile-nav a.router-link-active .link-name { font-weight: 800; }

@keyframes linkIn { from { opacity: 0; transform: translateX(-14px); } to { opacity: 1; transform: translateX(0); } }

.link-index {
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--text-3);
  width: 20px;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  font-family: 'Courier New', monospace;
}

.link-name {
  font-size: 1.55rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
  color: inherit;
}

.mobile-footer {
  margin-top: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: 0;
  animation: linkIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: calc(6 * 50ms + 80ms);
}

.mobile-theme-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 16px;
  font-family: var(--font);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-2);
  cursor: pointer;
  transition: color var(--transition), background var(--transition), border-color var(--transition);
  width: fit-content;
}
.mobile-theme-btn:hover { color: var(--text); background: var(--surface-2); border-color: var(--text-3); }

.mobile-logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 16px;
  font-family: var(--font);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-3);
  cursor: pointer;
  transition: color var(--transition), border-color var(--transition);
  width: fit-content;
}
.mobile-logout-btn:hover { color: #ef4444; border-color: #ef4444; }

@media (max-width: 768px) {
  .desktop-nav { display: none; }
  .hamburger { display: flex; }
  .user-badge { display: none; }
  .logout-btn { display: none; }
}
</style>
