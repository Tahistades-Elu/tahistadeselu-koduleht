import { fileURLToPath } from 'node:url'

// `npm run dev:local` (owner, 2026-12-16): the site reads the LOCAL portal's
// price feed, fetched into .data/ by scripts/fetch-catalogue.mjs --local, so
// its links, checkout and forms lead to the local portal. Never for a build
// or generate: a published site always reads the committed or fetched
// app/data/catalogue.json.
const building = process.argv.some((a) => a === 'build' || a === 'generate')
const catalogue = process.env.LOCAL_CATALOGUE && !building ? './.data/catalogue.local.json' : './app/data/catalogue.json'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  app: {
    baseURL: '/',
  },

  nitro: {
    output: {
      dir: 'dist',
      publicDir: 'dist',
    },
  },

  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/i18n'],

  alias: {
    '#catalogue': fileURLToPath(new URL(catalogue, import.meta.url)),
  },

  i18n: {
    baseUrl: 'https://tahistadeselu.ee',
    strategy: 'prefix_except_default',
    defaultLocale: 'et',
    bundle: {
      optimizeTranslationDirective: false,
    },
    locales: [
      { code: 'et', language: 'et-EE', name: 'Eesti' },
      { code: 'en', language: 'en-US', name: 'English' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
      // Apply the saved language choice on every visit to the root,
      // not just the first one
      alwaysRedirect: true,
    },
  },
})