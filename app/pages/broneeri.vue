<template>
  <div>
    <!-- Page header -->
    <section class="pt-40 pb-20 px-6 bg-stone-50">
      <div class="max-w-3xl mx-auto text-center">
        <p class="text-xs tracking-[0.35em] uppercase text-stone-400 mb-4">{{ $t('broneeri.eyebrow') }}</p>
        <h1 class="text-4xl md:text-6xl font-extralight text-stone-800 tracking-[0.08em] uppercase leading-tight">
          {{ $t('broneeri.title') }}
        </h1>
        <p class="mt-8 text-base text-stone-500 font-light max-w-lg mx-auto leading-relaxed">
          {{ $t('broneeri.subtitle') }}
        </p>
      </div>
    </section>

    <!-- Form -->
    <section class="py-24 px-6 bg-white">
      <div class="max-w-xl mx-auto">

        <!-- Success -->
        <div v-if="status === 'success'" class="text-center py-16">
          <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">{{ $t('broneeri.form.successEyebrow') }}</p>
          <h2 class="text-2xl font-extralight text-stone-700 mb-6 tracking-wide">
            {{ $t('broneeri.form.successTitle') }}
          </h2>
          <p class="text-stone-500 font-light text-sm leading-relaxed">
            {{ $t('broneeri.form.successBody') }}
          </p>
        </div>

        <form v-else class="space-y-10" @submit.prevent="submit">

          <!-- Honeypot: invisible to humans, bots fill it -->
          <div class="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
            <label>Website<input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" /></label>
          </div>

          <div>
            <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-3">{{ $t('broneeri.form.type') }}</p>
            <div class="space-y-3">
              <label
                v-for="option in typeOptions"
                :key="option.value"
                class="flex items-start gap-3 cursor-pointer group"
              >
                <input
                  v-model="form.tseremoonia"
                  type="radio"
                  name="tseremoonia"
                  :value="option.value"
                  required
                  class="mt-1 accent-stone-800"
                />
                <span class="text-sm font-light text-stone-600 group-hover:text-stone-800 transition-colors leading-relaxed">
                  {{ option.label }}
                </span>
              </label>
            </div>
          </div>

          <div v-if="form.tseremoonia === 'plan'">
            <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-3">{{ $t('broneeri.form.package') }}</p>
            <div class="space-y-3">
              <label
                v-for="option in packageOptions"
                :key="option.value"
                class="flex items-start gap-3 cursor-pointer group"
              >
                <input
                  v-model="form.pakett"
                  type="radio"
                  name="pakett"
                  :value="option.value"
                  class="mt-1 accent-stone-800"
                />
                <span class="text-sm font-light text-stone-600 group-hover:text-stone-800 transition-colors leading-relaxed">
                  {{ option.label }}
                </span>
              </label>
            </div>
          </div>

          <div>
            <label class="block text-xs tracking-[0.2em] uppercase text-stone-400 mb-3">{{ $t('broneeri.form.name') }}</label>
            <input
              v-model="form.nimi"
              type="text"
              required
              :placeholder="$t('broneeri.form.namePlaceholder')"
              class="w-full border-b border-stone-200 bg-transparent py-3 text-stone-800 placeholder-stone-300 focus:outline-none focus:border-stone-600 transition-colors text-sm"
            />
          </div>

          <div>
            <label class="block text-xs tracking-[0.2em] uppercase text-stone-400 mb-3">{{ $t('broneeri.form.email') }}</label>
            <input
              v-model="form.epost"
              type="email"
              required
              :placeholder="$t('broneeri.form.emailPlaceholder')"
              class="w-full border-b border-stone-200 bg-transparent py-3 text-stone-800 placeholder-stone-300 focus:outline-none focus:border-stone-600 transition-colors text-sm"
            />
          </div>

          <div>
            <label class="block text-xs tracking-[0.2em] uppercase text-stone-400 mb-3">{{ $t('broneeri.form.phone') }}</label>
            <input
              v-model="form.telefon"
              type="tel"
              :placeholder="$t('broneeri.form.phonePlaceholder')"
              class="w-full border-b border-stone-200 bg-transparent py-3 text-stone-800 placeholder-stone-300 focus:outline-none focus:border-stone-600 transition-colors text-sm"
            />
          </div>

          <div>
            <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-1">{{ $t('broneeri.form.date') }}</p>
            <p class="text-xs text-stone-400 font-light mb-4">{{ $t('broneeri.form.dateHint') }}</p>
            <div class="grid grid-cols-2 gap-8">
              <div>
                <label class="block text-xs tracking-[0.15em] uppercase text-stone-300 mb-2">{{ $t('broneeri.form.dateFrom') }}</label>
                <input
                  v-model="form.kuupaevAlates"
                  type="date"
                  class="w-full border-b border-stone-200 bg-transparent py-3 text-stone-800 placeholder-stone-300 focus:outline-none focus:border-stone-600 transition-colors text-sm"
                />
              </div>
              <div>
                <label class="block text-xs tracking-[0.15em] uppercase text-stone-300 mb-2">{{ $t('broneeri.form.dateTo') }}</label>
                <input
                  v-model="form.kuupaevKuni"
                  type="date"
                  :min="form.kuupaevAlates || undefined"
                  class="w-full border-b border-stone-200 bg-transparent py-3 text-stone-800 placeholder-stone-300 focus:outline-none focus:border-stone-600 transition-colors text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs tracking-[0.2em] uppercase text-stone-400 mb-3">{{ $t('broneeri.form.info') }}</label>
            <textarea
              v-model="form.lisainfo"
              rows="4"
              :placeholder="$t('broneeri.form.infoPlaceholder')"
              class="w-full border-b border-stone-200 bg-transparent py-3 text-stone-800 placeholder-stone-300 focus:outline-none focus:border-stone-600 transition-colors text-sm resize-none"
            />
          </div>

          <p v-if="status === 'error'" class="text-red-400 text-xs tracking-wide">
            {{ $t('broneeri.form.error') }}
          </p>

          <button
            type="submit"
            :disabled="status === 'sending'"
            class="w-full border border-stone-800 text-stone-800 text-xs tracking-[0.25em] uppercase py-4 hover:bg-stone-800 hover:text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {{ status === 'sending' ? $t('broneeri.form.sending') : $t('broneeri.form.submit') }}
          </button>

          <p class="text-center text-xs text-stone-400 font-light">
            {{ $t('privacy.formNote') }}
            <NuxtLink :to="localePath('/privaatsus')" class="underline underline-offset-2 hover:text-stone-600 transition-colors">{{ $t('privacy.formNoteLink') }}</NuxtLink>.
          </p>
        </form>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { t, tm } = useI18n()
const { packages } = useCatalogue()
const route = useRoute()
const localePath = useLocalePath()

useSeoMeta({
  title: () => t('broneeri.seo.title'),
  description: () => t('broneeri.seo.description'),
  ogTitle: () => t('broneeri.seo.title'),
  ogDescription: () => t('broneeri.seo.description'),
  ogImage: 'https://tahistadeselu.ee/og-image.jpg',
})

const typeOptions = computed(() => [
  { value: 'meeting', label: t('broneeri.form.typeMeeting') },
  { value: 'plan', label: t('broneeri.form.typePlan') },
  { value: 'organize', label: t('broneeri.form.typeOrganize') },
])

// Pre-planning packages, shared with the home and teenused pages
const packageOptions = computed(() => [
  ...packages.value.map(p => ({ value: p.id, label: `${p.title} — ${p.price}` })),
  { value: 'undecided', label: t('broneeri.form.packageUndecided') },
])

const form = reactive({
  tseremoonia: '',
  pakett: '',
  nimi: '',
  epost: '',
  telefon: '',
  kuupaevAlates: '',
  kuupaevKuni: '',
  lisainfo: '',
  website: '',
})

// When the form appeared, for the spam check in Code.gs: a person takes more
// than a few seconds to fill it in; a bot posting straight to the script sends
// no time at all.
let openedAt = 0

// Pre-select on the client only, so prerendered HTML matches initial hydration
onMounted(() => {
  openedAt = Date.now()
  const type = route.query.type
  if (type === 'meeting' || type === 'plan' || type === 'organize') form.tseremoonia = type
  const pkg = route.query.package
  if (typeof pkg === 'string' && packageOptions.value.some(o => o.value === pkg)) form.pakett = pkg
})

const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')

async function submit() {
  // Honeypot filled → bot; pretend success without sending
  if (form.website) {
    status.value = 'success'
    return
  }
  const url = import.meta.env.VITE_APPS_SCRIPT_URL
  if (!url || url === 'your_url_here') {
    status.value = 'error'
    return
  }
  status.value = 'sending'
  try {
    // ISO (2026-08-12) → Estonian format (12.08.2026); range joined for the sheet/email
    const fmt = (iso: string) => iso ? iso.split('-').reverse().join('.') : ''
    const kuupaev = [fmt(form.kuupaevAlates), fmt(form.kuupaevKuni)].filter(Boolean).join(' – ')

    // The chosen package rides along in the existing tseremoonia column, so Code.gs needs no change
    const typeLabel = typeOptions.value.find(o => o.value === form.tseremoonia)?.label ?? form.tseremoonia
    const packageLabel = form.tseremoonia === 'plan'
      ? packageOptions.value.find(o => o.value === form.pakett)?.label
      : undefined
    const tseremoonia = packageLabel ? `${typeLabel} — ${packageLabel}` : typeLabel

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        type: 'broneering',
        tseremoonia,
        nimi: form.nimi,
        epost: form.epost,
        telefon: form.telefon,
        kuupaev,
        lisainfo: form.lisainfo,
        website: form.website,
        t: openedAt ? Date.now() - openedAt : 0,
      }),
    })
    const json = await res.json()
    if (!json.success) throw new Error(json.error || 'server error')
    status.value = 'success'
  } catch {
    status.value = 'error'
  }
}
</script>
