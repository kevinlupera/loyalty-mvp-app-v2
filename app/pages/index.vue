<template>
  <div class="lp">

    <!-- ── Header ── -->
    <header class="lp-header">
      <div class="lp-header-inner">
        <div class="lp-logo">
          <svg width="16" height="16" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <polygon points="7,0 13.06,3.5 13.06,10.5 7,14 0.94,10.5 0.94,3.5"/>
          </svg>
          <span>PuntoEc</span>
        </div>
        <div class="lp-header-actions">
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
          <button class="lp-theme-btn" @click="toggleDark" :aria-label="isDark ? 'Light mode' : 'Dark mode'">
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
          <NuxtLink to="/login" class="lp-signin-btn">{{ t('nav.signIn') }}</NuxtLink>
        </div>
      </div>
    </header>

    <!-- ── Hero ── -->
    <section class="lp-hero">
      <div class="lp-hero-bg" aria-hidden="true">
        <div class="lp-hex-grid">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="hexgrid" x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
                <polygon points="30,2 56,16 56,44 30,58 4,44 4,16" fill="none" stroke="currentColor" stroke-width="0.5"/>
                <polygon points="60,2 86,16 86,44 60,58 34,44 34,16" fill="none" stroke="currentColor" stroke-width="0.5"/>
                <polygon points="0,28 26,42 26,70 0,84 -26,70 -26,42" fill="none" stroke="currentColor" stroke-width="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hexgrid)"/>
          </svg>
        </div>
        <div class="lp-glow lp-glow-1" />
        <div class="lp-glow lp-glow-2" />
      </div>

      <div class="lp-hero-content">
        <div class="lp-badge">
          <span class="lp-badge-dot" />
          {{ t('landing.badge') }}
        </div>
        <h1 class="lp-headline">
          <span class="lp-headline-line lp-hl-1">{{ t('landing.headline1') }}</span>
          <span class="lp-headline-line lp-hl-2">{{ t('landing.headline2') }}</span>
        </h1>
        <p class="lp-hero-sub">{{ t('landing.sub') }}</p>
        <div class="lp-hero-cta">
          <NuxtLink to="/login" class="lp-cta-btn">
            {{ t('landing.ctaBtn') }}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </NuxtLink>
          <a href="#features" class="lp-ghost-btn">{{ t('landing.learnMore') }}</a>
        </div>
      </div>

      <!-- Mock stats card -->
      <div class="lp-preview" aria-hidden="true">
        <div class="lp-preview-card">
          <div class="lp-preview-header">
            <span class="lp-preview-dot lp-dot-red" />
            <span class="lp-preview-dot lp-dot-amber" />
            <span class="lp-preview-dot lp-dot-green" />
            <span class="lp-preview-title">{{ t('landing.preview.title') }}</span>
          </div>
          <div class="lp-preview-stats">
            <div class="lp-preview-stat">
              <span class="lp-preview-num">247</span>
              <span class="lp-preview-lbl">{{ t('landing.preview.members') }}</span>
            </div>
            <div class="lp-preview-stat">
              <span class="lp-preview-num">18.4k</span>
              <span class="lp-preview-lbl">{{ t('landing.preview.pointsIssued') }}</span>
            </div>
            <div class="lp-preview-stat">
              <span class="lp-preview-num">94%</span>
              <span class="lp-preview-lbl">{{ t('landing.preview.retention') }}</span>
            </div>
          </div>
          <div class="lp-preview-bar-wrap">
            <div class="lp-preview-bar-label">
              <span>{{ t('landing.preview.monthlyGrowth') }}</span>
              <span class="lp-preview-bar-pct">+12%</span>
            </div>
            <div class="lp-preview-bar-track">
              <div class="lp-preview-bar-fill" />
            </div>
          </div>
          <div class="lp-preview-members">
            <div v-for="(m, i) in mockMembers" :key="m.name" class="lp-preview-member" :style="{ '--i': i }">
              <div class="lp-preview-avatar" :style="{ background: m.color }">{{ m.name[0] }}</div>
              <div class="lp-preview-member-info">
                <span class="lp-preview-member-name">{{ m.name }}</span>
                <span class="lp-preview-member-pts">{{ m.pts }} pts</span>
              </div>
              <div class="lp-preview-member-bar-wrap">
                <div class="lp-preview-member-bar" :style="{ width: m.pct + '%' }" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Features ── -->
    <section id="features" class="lp-features" ref="bentoRef">
      <div class="lp-features-inner">
        <div class="lp-features-header">
          <div>
            <div class="lp-section-tag">{{ t('landing.features.tag') }}</div>
            <h2 class="lp-section-title">{{ t('landing.features.title') }}</h2>
          </div>
          <span class="lp-features-counter" aria-hidden="true">06</span>
        </div>

        <div class="lp-bento">
          <div
            v-for="(feat, i) in features"
            :key="i"
            class="lp-bento-card"
            :class="`lp-bento-card--${i}`"
            :style="{ '--accent': accentColors[i], '--i': i }"
          >
            <span class="lp-bento-watermark" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="lp-bento-body">
              <div class="lp-bento-icon" v-html="feat.icon" />
              <h3 class="lp-bento-title">{{ feat.title }}</h3>
              <p class="lp-bento-desc">{{ feat.desc }}</p>
            </div>

            <!-- Card 0: loyalty card mock -->
            <div v-if="i === 0" class="lp-bento-deco lp-deco-card" aria-hidden="true">
              <div class="lp-loyalty-card">
                <div class="lp-lc-brand">PuntoEc</div>
                <div class="lp-lc-dots">
                  <span v-for="n in 8" :key="n" class="lp-lc-dot" :class="{ filled: n <= 5 }" />
                </div>
                <div class="lp-lc-name">Sofia R. · 840 pts</div>
              </div>
            </div>

            <!-- Card 3: notification pills -->
            <div v-if="i === 3" class="lp-bento-deco lp-deco-notifs" aria-hidden="true">
              <div class="lp-notif-pill lp-notif-pill--1">+50 pts · Marco T.</div>
              <div class="lp-notif-pill lp-notif-pill--2">Premio canjeado</div>
              <div class="lp-notif-pill lp-notif-pill--3">+25 pts · Lucia M.</div>
            </div>

            <!-- Card 4: QR code -->
            <div v-if="i === 4" class="lp-bento-deco lp-deco-qr" aria-hidden="true">
              <svg width="64" height="64" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="10" y="10" width="32" height="32" rx="4" stroke="currentColor" stroke-width="5" fill="none"/>
                <rect x="19" y="19" width="14" height="14" fill="currentColor"/>
                <rect x="58" y="10" width="32" height="32" rx="4" stroke="currentColor" stroke-width="5" fill="none"/>
                <rect x="67" y="19" width="14" height="14" fill="currentColor"/>
                <rect x="10" y="58" width="32" height="32" rx="4" stroke="currentColor" stroke-width="5" fill="none"/>
                <rect x="19" y="67" width="14" height="14" fill="currentColor"/>
                <rect x="58" y="58" width="14" height="14" fill="currentColor"/>
                <rect x="76" y="58" width="14" height="14" fill="currentColor"/>
                <rect x="58" y="76" width="14" height="14" fill="currentColor"/>
                <rect x="76" y="76" width="14" height="14" fill="currentColor"/>
              </svg>
            </div>

            <div class="lp-bento-accent-line" />
          </div>
        </div>
      </div>
    </section>

    <!-- ── How it works ── -->
    <section class="lp-steps">
      <div class="lp-steps-inner">
        <div class="lp-section-tag">{{ t('landing.steps.tag') }}</div>
        <h2 class="lp-section-title">{{ t('landing.steps.title') }}</h2>
        <div class="lp-steps-grid">
          <div v-for="(step, i) in steps" :key="i" class="lp-step-item">
            <div class="lp-step-num">{{ step.num }}</div>
            <h3 class="lp-step-title">{{ step.title }}</h3>
            <p class="lp-step-desc">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── CTA Footer ── -->
    <section class="lp-cta-section">
      <div class="lp-cta-inner">
        <div class="lp-cta-hex" aria-hidden="true">
          <svg width="80" height="92" viewBox="0 0 14 14" fill="currentColor">
            <polygon points="7,0 13.06,3.5 13.06,10.5 7,14 0.94,10.5 0.94,3.5"/>
          </svg>
        </div>
        <h2 class="lp-cta-title">{{ t('landing.ctaSection.title') }}</h2>
        <p class="lp-cta-sub">{{ t('landing.ctaSection.sub') }}</p>
        <NuxtLink to="/login" class="lp-cta-btn lp-cta-btn--large">
          {{ t('landing.ctaSection.btn') }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </NuxtLink>
      </div>
    </section>

    <!-- ── Footer ── -->
    <footer class="lp-footer">
      <div class="lp-footer-inner">
        <div class="lp-footer-brand">
          <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <polygon points="7,0 13.06,3.5 13.06,10.5 7,14 0.94,10.5 0.94,3.5"/>
          </svg>
          PuntoEc
        </div>
        <span class="lp-footer-copy">{{ t('landing.footerTagline') }}</span>
      </div>
    </footer>

  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'

definePageMeta({ layout: 'public' })

useHead({ title: 'Inicio' })

const { t, locale, setLocale } = useI18n()
const { isDark, toggleDark } = useTheme()

const mockMembers = [
  { name: 'Sofia R.', pts: 840, color: '#7C3AED', pct: 84 },
  { name: 'Marco T.', pts: 620, color: '#059669', pct: 62 },
  { name: 'Lucia M.', pts: 490, color: '#DC2626', pct: 49 },
]

const icons = [
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>`,
]

const features = computed(() =>
  icons.map((icon, i) => ({
    icon,
    title: t(`landing.features.i${i}.title`),
    desc: t(`landing.features.i${i}.desc`),
  }))
)

const steps = computed(() => [
  { num: '01', title: t('landing.steps.s0.title'), desc: t('landing.steps.s0.desc') },
  { num: '02', title: t('landing.steps.s1.title'), desc: t('landing.steps.s1.desc') },
  { num: '03', title: t('landing.steps.s2.title'), desc: t('landing.steps.s2.desc') },
  { num: '04', title: t('landing.steps.s3.title'), desc: t('landing.steps.s3.desc') },
])

const accentColors = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4', '#8b5cf6']

const bentoRef = ref<HTMLElement | null>(null)
let bentoObs: IntersectionObserver | null = null

onMounted(() => {
  if (!bentoRef.value || typeof IntersectionObserver === 'undefined') return
  const cards = bentoRef.value.querySelectorAll<HTMLElement>('.lp-bento-card')
  bentoObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        bentoObs?.unobserve(entry.target)
      }
    })
  }, { threshold: 0.1 })
  cards.forEach(card => bentoObs!.observe(card))
})

onBeforeUnmount(() => { bentoObs?.disconnect() })
</script>

<style scoped>
.lp {
  min-height: 100dvh;
  background: var(--bg);
  color: var(--text);
  overflow-x: hidden;
}

/* ── Header ── */
.lp-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.lp-header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 32px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.lp-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text);
}
.lp-logo svg { color: var(--text-3); }

.lp-header-actions { display: flex; align-items: center; gap: 10px; }

/* Language switcher */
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

.lp-lang-sep {
  font-size: 0.6rem;
  color: var(--border);
  user-select: none;
}

.lp-theme-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
  padding: 0;
}
.lp-theme-btn:hover { color: var(--text); background: var(--surface-2); border-color: var(--text-3); }

.lp-signin-btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 18px;
  background: var(--ink);
  color: var(--ink-inv);
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-decoration: none;
  transition: opacity 0.15s, box-shadow 0.15s;
}
.lp-signin-btn:hover { opacity: 0.85; box-shadow: 0 4px 16px rgba(0,0,0,0.2); }

/* ── Hero ── */
.lp-hero {
  position: relative;
  min-height: calc(100dvh - 60px);
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 60px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 80px 32px 100px;
  overflow: hidden;
}

.lp-hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.lp-hex-grid {
  position: absolute;
  inset: 0;
  color: var(--border);
  opacity: 0.6;
}

.lp-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}

.lp-glow-1 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%);
  top: -100px;
  right: 10%;
  animation: glowPulse 6s ease-in-out infinite;
}

.lp-glow-2 {
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%);
  bottom: 0;
  left: 5%;
  animation: glowPulse 8s ease-in-out infinite 2s;
}

@keyframes glowPulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.15); }
}

.lp-hero-content {
  position: relative;
  z-index: 1;
  animation: heroIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes heroIn {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

.lp-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 6px 14px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 28px;
}

.lp-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
  animation: blink 2s ease-in-out infinite;
  flex-shrink: 0;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.lp-headline {
  display: flex;
  flex-direction: column;
  font-size: clamp(2.8rem, 5.5vw, 5rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.02;
  color: var(--text);
  margin-bottom: 24px;
}

.lp-headline-line {
  display: block;
  animation: lineIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.lp-hl-1 { animation-delay: 0.1s; }
.lp-hl-2 {
  animation-delay: 0.2s;
  background: linear-gradient(135deg, var(--text) 0%, var(--text-3) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

@keyframes lineIn {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

.lp-hero-sub {
  font-size: 1.05rem;
  color: var(--text-2);
  line-height: 1.65;
  max-width: 460px;
  margin-bottom: 36px;
  animation: lineIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.3s both;
}

.lp-hero-cta {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  animation: lineIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both;
}

.lp-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--ink);
  color: var(--ink-inv);
  border-radius: 10px;
  padding: 14px 24px;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-decoration: none;
  transition: opacity 0.15s, box-shadow 0.15s, transform 0.15s;
  border: 2px solid var(--ink);
}
.lp-cta-btn:hover {
  opacity: 0.88;
  box-shadow: 0 6px 24px rgba(0,0,0,0.25);
  transform: translateY(-1px);
}

.lp-ghost-btn {
  display: inline-flex;
  align-items: center;
  padding: 14px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-2);
  text-decoration: none;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}
.lp-ghost-btn:hover { color: var(--text); border-color: var(--text-3); background: var(--surface); }

/* ── Preview card ── */
.lp-preview {
  position: relative;
  z-index: 1;
  animation: previewIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.3s both;
}

@keyframes previewIn {
  from { opacity: 0; transform: translateX(30px) scale(0.97); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}

.lp-preview-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06);
  transform: perspective(1200px) rotateY(-4deg) rotateX(2deg);
  transition: transform 0.4s ease;
}
html.dark .lp-preview-card { box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.3); }
.lp-preview-card:hover { transform: perspective(1200px) rotateY(0deg) rotateX(0deg); }

.lp-preview-header { display: flex; align-items: center; gap: 6px; margin-bottom: 20px; }
.lp-preview-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.lp-dot-red { background: #ef4444; }
.lp-dot-amber { background: #f59e0b; }
.lp-dot-green { background: #22c55e; }
.lp-preview-title { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-3); margin-left: 4px; }

.lp-preview-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid var(--border); }
.lp-preview-stat { display: flex; flex-direction: column; gap: 3px; }
.lp-preview-num { font-size: 1.6rem; font-weight: 300; letter-spacing: -0.04em; color: var(--text); line-height: 1; font-variant-numeric: tabular-nums; }
.lp-preview-lbl { font-size: 0.6rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-3); }

.lp-preview-bar-wrap { margin-bottom: 16px; }
.lp-preview-bar-label { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.lp-preview-bar-label span:first-child { font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-3); }
.lp-preview-bar-pct { font-size: 0.7rem; font-weight: 700; color: #22c55e; }
.lp-preview-bar-track { height: 4px; background: var(--surface-2); border-radius: 2px; overflow: hidden; }
.lp-preview-bar-fill { height: 100%; width: 0; background: linear-gradient(90deg, var(--ink), var(--text-3)); border-radius: 2px; animation: barFill 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.8s forwards; }
@keyframes barFill { to { width: 72%; } }

.lp-preview-members { display: flex; flex-direction: column; gap: 10px; }
.lp-preview-member { display: grid; grid-template-columns: 28px 1fr 60px; align-items: center; gap: 10px; }
.lp-preview-avatar { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 800; color: white; flex-shrink: 0; }
.lp-preview-member-info { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.lp-preview-member-name { font-size: 0.8rem; font-weight: 600; color: var(--text); }
.lp-preview-member-pts { font-size: 0.62rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-3); }
.lp-preview-member-bar-wrap { height: 3px; background: var(--surface-2); border-radius: 2px; overflow: hidden; }
.lp-preview-member-bar { height: 100%; border-radius: 2px; background: var(--border-strong); animation: barFill 1s cubic-bezier(0.22, 1, 0.36, 1) calc(0.9s + var(--i, 0) * 0.1s) both; }

/* ── Features ── */
.lp-features {
  background: var(--surface);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding: 80px 0;
}

.lp-features-inner { max-width: 1200px; margin: 0 auto; padding: 0 32px; }

.lp-features-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 40px;
}

.lp-features-counter {
  font-size: 5.5rem;
  font-weight: 800;
  letter-spacing: -0.06em;
  color: var(--border);
  line-height: 1;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  margin-top: -4px;
  user-select: none;
}

.lp-section-tag { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: var(--text-3); margin-bottom: 14px; }

.lp-section-title { font-size: clamp(1.6rem, 3vw, 2.4rem); font-weight: 800; letter-spacing: -0.04em; color: var(--text); margin-bottom: 0; max-width: 500px; line-height: 1.1; }

/* ── Bento grid ── */
.lp-bento {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-areas:
    "c0 c0 c1"
    "c2 c3 c3"
    "c4 c4 c5";
  gap: 10px;
}

.lp-bento-card--0 { grid-area: c0; }
.lp-bento-card--1 { grid-area: c1; }
.lp-bento-card--2 { grid-area: c2; }
.lp-bento-card--3 { grid-area: c3; }
.lp-bento-card--4 { grid-area: c4; }
.lp-bento-card--5 { grid-area: c5; }

.lp-bento-card {
  position: relative;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 28px 28px 32px;
  overflow: hidden;
  min-height: 210px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
  opacity: 0;
  animation: bentoIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--i, 0) * 70ms) both;
  animation-play-state: paused;
}

.lp-bento-card.visible { animation-play-state: running; }

@keyframes bentoIn {
  from { opacity: 0; transform: translateY(18px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.lp-bento-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 25% 25%, var(--accent), transparent 60%);
  opacity: 0;
  transition: opacity 0.35s;
  pointer-events: none;
  border-radius: inherit;
}

.lp-bento-card:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
  box-shadow: 0 10px 36px rgba(0,0,0,0.09);
}
html.dark .lp-bento-card:hover { box-shadow: 0 10px 36px rgba(0,0,0,0.4); }
.lp-bento-card:hover::before { opacity: 0.07; }

.lp-bento-accent-line {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  width: 100%;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.lp-bento-card:hover .lp-bento-accent-line { transform: scaleX(1); }

.lp-bento-watermark {
  position: absolute;
  top: 10px;
  right: 18px;
  font-size: 5rem;
  font-weight: 800;
  letter-spacing: -0.06em;
  color: var(--text);
  opacity: 0.04;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  font-variant-numeric: tabular-nums;
}

.lp-bento-body { position: relative; z-index: 1; }

.lp-bento-icon { color: var(--accent); margin-bottom: 16px; display: flex; }
.lp-bento-icon :deep(svg) { width: 22px; height: 22px; }

.lp-bento-title { font-size: 1rem; font-weight: 700; letter-spacing: -0.02em; color: var(--text); margin-bottom: 8px; }

.lp-bento-desc { font-size: 13px; color: var(--text-3); line-height: 1.65; margin: 0; }

/* ── Deco elements ── */
.lp-bento-deco {
  position: absolute;
  right: 24px;
  bottom: 28px;
  pointer-events: none;
  z-index: 1;
}

/* Loyalty card mock */
.lp-loyalty-card {
  background: var(--ink);
  color: var(--ink-inv);
  border-radius: 12px;
  padding: 14px 18px;
  width: 164px;
  box-shadow: 0 8px 28px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.1);
  transform: rotate(4deg);
  transition: transform 0.3s;
}
html.dark .lp-loyalty-card { box-shadow: 0 8px 28px rgba(0,0,0,0.6); }
.lp-bento-card--0:hover .lp-loyalty-card { transform: rotate(0deg); }

.lp-lc-brand { font-size: 0.6rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.55; margin-bottom: 12px; }

.lp-lc-dots { display: flex; gap: 5px; margin-bottom: 12px; }
.lp-lc-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
  opacity: 0.3;
  flex-shrink: 0;
}
.lp-lc-dot.filled { background: currentColor; opacity: 1; }

.lp-lc-name { font-size: 0.62rem; font-weight: 600; opacity: 0.65; }

/* Notification pills */
.lp-deco-notifs { display: flex; flex-direction: column; gap: 7px; align-items: flex-end; }

.lp-notif-pill {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 5px 12px;
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-2);
  white-space: nowrap;
  animation: pillFloat 3s ease-in-out infinite;
}
.lp-notif-pill--1 { animation-delay: 0s; }
.lp-notif-pill--2 { animation-delay: 0.6s; }
.lp-notif-pill--3 { animation-delay: 1.2s; }

@keyframes pillFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

/* QR deco */
.lp-deco-qr { color: var(--text); opacity: 0.12; transform: rotate(-6deg); transition: opacity 0.3s, transform 0.3s; }
.lp-bento-card--4:hover .lp-deco-qr { opacity: 0.22; transform: rotate(0deg); }

/* ── Steps ── */
.lp-steps { padding: 80px 0; background: var(--bg); border-top: 1px solid var(--border); }
.lp-steps-inner { max-width: 1200px; margin: 0 auto; padding: 0 32px; }
.lp-steps-inner .lp-section-title { margin-bottom: 48px; }
.lp-steps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
.lp-step-item { display: flex; flex-direction: column; gap: 10px; padding: 0 32px 0 0; position: relative; }
.lp-step-item:not(:last-child)::after { content: ''; position: absolute; right: 0; top: 20px; width: 1px; height: 48px; background: var(--border); }
.lp-step-num { font-size: clamp(2.2rem, 3.5vw, 3.2rem); font-weight: 800; letter-spacing: -0.05em; color: var(--border); line-height: 1; font-variant-numeric: tabular-nums; }
.lp-step-title { font-size: 0.95rem; font-weight: 700; color: var(--text); letter-spacing: -0.02em; }
.lp-step-desc { font-size: 0.82rem; color: var(--text-3); line-height: 1.65; max-width: 220px; }

/* ── CTA Section ── */
.lp-cta-section { padding: 100px 0; background: var(--bg); text-align: center; }
.lp-cta-inner { max-width: 600px; margin: 0 auto; padding: 0 32px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.lp-cta-hex { color: var(--border); margin-bottom: 12px; opacity: 0.4; }
.lp-cta-title { font-size: clamp(1.6rem, 3.5vw, 2.8rem); font-weight: 800; letter-spacing: -0.04em; color: var(--text); line-height: 1.1; margin-bottom: 8px; }
.lp-cta-sub { font-size: 1rem; color: var(--text-3); margin-bottom: 20px; }
.lp-cta-btn--large { padding: 16px 32px; font-size: 0.88rem; border-radius: 12px; gap: 10px; }

/* ── Footer ── */
.lp-footer { border-top: 1px solid var(--border); padding: 24px 0; }
.lp-footer-inner { max-width: 1200px; margin: 0 auto; padding: 0 32px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.lp-footer-brand { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 700; color: var(--text-3); letter-spacing: -0.01em; }
.lp-footer-copy { font-size: 0.7rem; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600; }

/* ── Responsive ── */
@media (max-width: 900px) {
  .lp-hero { grid-template-columns: 1fr; min-height: auto; padding: 60px 24px 80px; gap: 40px; }
  .lp-preview { display: none; }
  .lp-bento {
    grid-template-columns: repeat(2, 1fr);
    grid-template-areas:
      "c0 c1"
      "c2 c3"
      "c4 c5";
  }
  .lp-bento-card--0 { grid-area: c0; }
  .lp-bento-card--1 { grid-area: c1; }
  .lp-bento-card--2 { grid-area: c2; }
  .lp-bento-card--3 { grid-area: c3; }
  .lp-bento-card--4 { grid-area: c4; }
  .lp-bento-card--5 { grid-area: c5; }
  .lp-bento-deco { display: none; }
  .lp-steps-grid { grid-template-columns: repeat(2, 1fr); gap: 32px; }
  .lp-step-item { padding: 0; }
  .lp-step-item::after { display: none; }
}

@media (max-width: 600px) {
  .lp-header-inner { padding: 0 20px; }
  .lp-features-inner { padding: 0 20px; }
  .lp-hero { padding: 48px 20px 60px; }
  .lp-headline { font-size: clamp(2.2rem, 10vw, 3rem); }
  .lp-bento { grid-template-columns: 1fr; grid-template-areas: none; }
  .lp-bento-card--0, .lp-bento-card--1, .lp-bento-card--2,
  .lp-bento-card--3, .lp-bento-card--4, .lp-bento-card--5 { grid-area: auto; }
  .lp-features-counter { display: none; }
  .lp-steps { padding: 48px 0; }
  .lp-steps-inner { padding: 0 20px; }
  .lp-steps-grid { grid-template-columns: 1fr; gap: 24px; }
  .lp-step-desc { max-width: none; }
  .lp-footer-inner { flex-direction: column; align-items: flex-start; padding: 0 20px; }
}
</style>
