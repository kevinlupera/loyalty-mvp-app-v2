// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  future: { compatibilityVersion: 4 },
  css: ['~/assets/css/main.css'],

  modules: ['@nuxtjs/i18n'],

  app: {
    head: {
      titleTemplate: '%s · PuntoEc',
      meta: [
        { name: 'description', content: 'Plataforma de fidelización para pequeños negocios — puntoec.com' },
      ],
    },
  },

  i18n: {
    defaultLocale: 'es',
    locales: [
      { code: 'es', name: 'Español', file: 'es.json' },
      { code: 'en', name: 'English', file: 'en.json' },
    ],
    lazy: true,
    langDir: 'locales/',
    strategy: 'no_prefix',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'punto_locale',
      fallbackLocale: 'es',
    },
  },

  nitro: {
    preset: 'cloudflare-pages',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
  },
})
