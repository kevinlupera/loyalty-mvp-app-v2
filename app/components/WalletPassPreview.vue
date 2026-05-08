<template>
  <div class="pass-wrapper">
    <div class="pass">

      <!-- ── Issuer header ── -->
      <div class="pass-issuer">
        <div class="pass-issuer-logo">
          <img v-if="logoUrl" :src="logoUrl" alt="logo" class="pass-logo-img" />
          <div v-else class="pass-logo-fallback" :style="{ background: backgroundColor }">
            {{ issuerName.charAt(0).toUpperCase() }}
          </div>
        </div>
        <span class="pass-issuer-name">{{ issuerName }}</span>
      </div>

      <!-- ── Card body ── -->
      <div class="pass-body" :style="{ backgroundColor }">

        <!-- Card title -->
        <div class="pass-title">{{ programName }}</div>

        <!-- Points row (+ optional min reward column) -->
        <div class="pass-fields-row">
          <div class="pass-field-col">
            <span class="pass-points-label">{{ t.points }}</span>
            <span class="pass-points-value">{{ points }}</span>
          </div>
          <div v-if="minReward" class="pass-field-col pass-field-col--right">
            <span class="pass-points-label">{{ t.reward }}</span>
            <span class="pass-reward-name">{{ minReward.name }}</span>
            <span class="pass-reward-cost">{{ minReward.pointsCost }} {{ t.points }}</span>
          </div>
        </div>

        <!-- Member name (small) -->
        <div class="pass-member-section">
          <span class="pass-member-label">{{ t.member }}</span>
          <span class="pass-member-value">{{ accountHolderName || 'Customer Name' }}</span>
        </div>

        <!-- Barcode -->
        <div class="pass-barcode-wrap">
          <div class="pass-barcode-box">
            <component :is="barcodeComponent" class="pass-barcode-svg" />
          </div>
          <span class="pass-scan-label">{{ t.scan }}</span>
        </div>

      </div>

      <!-- ── Hero image (bottom) ── -->
      <div v-if="heroImageUrl" class="pass-hero">
        <img :src="heroImageUrl" alt="hero" class="pass-hero-img" />
      </div>
      <div v-else class="pass-hero pass-hero-empty" :style="{ background: heroPlaceholderBg }">
        <span class="pass-hero-hint">Hero image</span>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h } from 'vue'

const props = defineProps<{
  issuerName: string
  programName: string
  backgroundColor: string
  logoUrl: string
  heroImageUrl: string
  barcodeType: 'QR_CODE' | 'PDF_417' | 'AZTEC' | 'CODE_128'
  accountHolderName: string
  points: number
  language?: 'en' | 'es'
  minReward?: { name: string; pointsCost: number } | null
}>()

const { I18N } = useSettings()
const t = computed(() => I18N[props.language ?? 'en'])

const heroPlaceholderBg = computed(() => props.backgroundColor + '33')

// ── Barcode SVG components ──────────────────────────────────────────

const QrArt = defineComponent({
  render() {
    return h('svg', { viewBox: '0 0 80 80', xmlns: 'http://www.w3.org/2000/svg', width: 160, height: 160 }, [
      // top-left finder
      h('rect', { x: 4,  y: 4,  width: 22, height: 22, rx: 2, fill: 'none', stroke: '#111', 'stroke-width': 2.5 }),
      h('rect', { x: 9,  y: 9,  width: 12, height: 12, rx: 1, fill: '#111' }),
      // top-right finder
      h('rect', { x: 54, y: 4,  width: 22, height: 22, rx: 2, fill: 'none', stroke: '#111', 'stroke-width': 2.5 }),
      h('rect', { x: 59, y: 9,  width: 12, height: 12, rx: 1, fill: '#111' }),
      // bottom-left finder
      h('rect', { x: 4,  y: 54, width: 22, height: 22, rx: 2, fill: 'none', stroke: '#111', 'stroke-width': 2.5 }),
      h('rect', { x: 9,  y: 59, width: 12, height: 12, rx: 1, fill: '#111' }),
      // data modules (random-ish pattern)
      ...[
        [30,4],[34,4],[38,4],[42,4],[30,8],[38,8],[42,8],
        [30,12],[34,12],[30,16],[38,16],[42,16],[34,20],[38,20],
        [4,30],[8,30],[16,30],[20,30],[4,34],[12,34],[20,34],
        [4,38],[8,38],[16,38],[4,42],[12,42],[16,42],[20,42],
        [4,46],[8,46],[20,46],[4,50],[12,50],[16,50],
        [30,30],[34,30],[42,30],[46,30],[50,30],[54,30],
        [30,34],[38,34],[46,34],[54,34],[30,38],[34,38],[50,38],
        [30,42],[42,42],[46,42],[50,42],[54,42],[34,46],[38,46],[46,46],
        [30,50],[34,50],[42,50],[50,50],[54,50],[38,54],[46,54],
        [30,58],[34,58],[42,58],[46,58],[54,58],[38,62],[42,62],[50,62],
        [30,66],[38,66],[46,66],[54,66],[34,70],[42,70],[50,70],[54,70],
        [58,30],[62,30],[70,30],[74,30],[58,34],[66,34],[74,34],
        [58,38],[62,38],[70,38],[58,42],[66,42],[70,42],[74,42],
        [58,46],[62,46],[74,46],[66,50],[70,50],[58,54],[66,54],
        [58,58],[62,58],[70,58],[74,58],[62,62],[70,62],[58,66],[66,66],[74,66],
        [58,70],[62,70],[66,70],[74,70],[58,74],[66,74],[70,74],
      ].map(([x, y]) => h('rect', { x, y, width: 4, height: 4, fill: '#111' })),
    ])
  },
})

const Pdf417Art = defineComponent({
  render() {
    const bars = [3,5,2,8,4,6,3,10,2,7,5,4,9,3,6,4,11,3,7,2,8,5,3,9,4,6,3,10,5,4]
    const rects: ReturnType<typeof h>[] = []
    let x = 4
    bars.forEach((w, i) => {
      if (i % 2 === 0) rects.push(h('rect', { x, y: 8, width: w * 4, height: 64, fill: '#111' }))
      x += w * 4 + (i % 2 !== 0 ? 3 : 0)
    })
    return h('svg', { viewBox: `0 0 ${x} 80`, xmlns: 'http://www.w3.org/2000/svg', width: '240', height: '80' }, rects)
  },
})

const AztecArt = defineComponent({
  render() {
    return h('svg', { viewBox: '0 0 80 80', xmlns: 'http://www.w3.org/2000/svg', width: 160, height: 160 }, [
      // center bull
      h('rect', { x: 28, y: 28, width: 24, height: 24, fill: '#111' }),
      h('rect', { x: 32, y: 32, width: 16, height: 16, fill: 'white' }),
      h('rect', { x: 36, y: 36, width: 8,  height: 8,  fill: '#111' }),
      // ring 1
      h('rect', { x: 20, y: 20, width: 40, height: 4, fill: '#111' }),
      h('rect', { x: 20, y: 56, width: 40, height: 4, fill: '#111' }),
      h('rect', { x: 20, y: 20, width: 4,  height: 40, fill: '#111' }),
      h('rect', { x: 56, y: 20, width: 4,  height: 40, fill: '#111' }),
      // ring 2
      h('rect', { x: 10, y: 10, width: 60, height: 4, fill: '#111' }),
      h('rect', { x: 10, y: 66, width: 60, height: 4, fill: '#111' }),
      h('rect', { x: 10, y: 10, width: 4,  height: 60, fill: '#111' }),
      h('rect', { x: 66, y: 10, width: 4,  height: 60, fill: '#111' }),
      // data dots
      ...[
        [4,4],[4,8],[8,4],[4,68],[4,72],[8,72],[68,4],[72,4],[72,8],[68,72],[72,68],[72,72],
        [26,14],[34,14],[42,14],[50,14],[14,26],[14,34],[14,42],[14,50],
        [66,26],[66,34],[66,42],[66,50],[26,66],[34,66],[42,66],[50,66],
      ].map(([x, y]) => h('rect', { x, y, width: 4, height: 4, fill: '#111' })),
    ])
  },
})

const Code128Art = defineComponent({
  render() {
    const p = [2,1,3,1,2,2,1,3,2,1,4,1,2,1,3,2,1,2,4,1,1,3,2,2,1,2,3,1,2,3,1,1,4,1,2,2,3,1,1,2]
    const rects: ReturnType<typeof h>[] = []
    let x = 6
    p.forEach((w, i) => {
      const W = w * 5
      if (i % 2 === 0) rects.push(h('rect', { x, y: 8, width: W, height: 64, fill: '#111' }))
      x += W
    })
    return h('svg', { viewBox: `0 0 ${x + 6} 80`, xmlns: 'http://www.w3.org/2000/svg', width: '260', height: '80' }, rects)
  },
})

const barcodeComponent = computed(() => ({
  QR_CODE:  QrArt,
  PDF_417:  Pdf417Art,
  AZTEC:    AztecArt,
  CODE_128: Code128Art,
}[props.barcodeType] ?? QrArt))
</script>

<style scoped>
.pass-wrapper {
  filter: drop-shadow(0 12px 40px rgba(0,0,0,0.28));
  font-family: 'Google Sans', 'Plus Jakarta Sans', system-ui, sans-serif;
}

.pass {
  border-radius: 20px;
  overflow: hidden;
  width: 100%;
  max-width: 360px;
  margin: 0 auto;
  background: #1a1a1a;
}

/* ── Issuer header ── */
.pass-issuer {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
}

.pass-issuer-logo {
  flex-shrink: 0;
}

.pass-logo-img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: contain;
  background: #f5f5f5;
  padding: 2px;
  border: 1px solid #e0e0e0;
}

.pass-logo-fallback {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1rem;
  color: white;
}

.pass-issuer-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Body ── */
.pass-body {
  padding: 20px 20px 24px;
}

.pass-title {
  font-size: 2rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.02em;
  line-height: 1.1;
  margin-bottom: 16px;
}

/* Points + reward row */
.pass-fields-row {
  display: flex;
  gap: 20px;
  margin-bottom: 8px;
  align-items: flex-start;
}

.pass-field-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.pass-field-col--right {
  border-left: 1px solid rgba(255,255,255,0.18);
  padding-left: 20px;
}

.pass-points-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 500;
  color: rgba(255,255,255,0.65);
  letter-spacing: 0.01em;
  margin-bottom: 2px;
}

.pass-points-value {
  display: block;
  font-size: 2rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
  letter-spacing: -0.03em;
}

.pass-reward-name {
  display: block;
  font-size: 0.88rem;
  font-weight: 600;
  color: #ffffff;
  line-height: 1.2;
}

.pass-reward-cost {
  display: block;
  font-size: 0.72rem;
  font-weight: 500;
  color: rgba(255,255,255,0.55);
  margin-top: 2px;
}

.pass-member-section {
  margin-bottom: 20px;
}

.pass-member-label {
  display: block;
  font-size: 0.7rem;
  font-weight: 500;
  color: rgba(255,255,255,0.5);
  margin-bottom: 2px;
}

.pass-member-value {
  display: block;
  font-size: 0.88rem;
  font-weight: 500;
  color: rgba(255,255,255,0.85);
}

/* ── Barcode ── */
.pass-barcode-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.pass-barcode-box {
  background: #ffffff;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
}

.pass-barcode-svg {
  display: block;
}

.pass-scan-label {
  font-size: 0.82rem;
  font-weight: 500;
  color: rgba(255,255,255,0.75);
  letter-spacing: 0.01em;
}

/* ── Hero (bottom) ── */
.pass-hero {
  width: 100%;
  overflow: hidden;
}

.pass-hero-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}

.pass-hero-empty {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px dashed rgba(255,255,255,0.15);
}

.pass-hero-hint {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255,255,255,0.3);
}
</style>
