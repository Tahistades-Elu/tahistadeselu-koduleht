<template>
  <div>
    <!-- Page header -->
    <section class="pt-40 pb-20 px-6 bg-stone-50">
      <div class="max-w-3xl mx-auto text-center">
        <!-- Once sent, the header says so: "fill in the form" above a thank-you reads as if it failed -->
        <p class="text-xs tracking-[0.35em] uppercase text-stone-400 mb-4">
          {{ status === 'success' ? $t('broneeri.form.successEyebrow') : $t('broneeri.eyebrow') }}
        </p>
        <h1 class="text-4xl md:text-6xl font-extralight text-stone-800 tracking-[0.08em] uppercase leading-tight">
          {{ status === 'success' ? $t('broneeri.form.successTitle') : $t('broneeri.title') }}
        </h1>
        <p class="mt-8 text-base text-stone-500 font-light max-w-lg mx-auto leading-relaxed">
          {{ status === 'success' ? sentBody : $t('broneeri.subtitle') }}
        </p>
      </div>
    </section>

    <!-- Form -->
    <section class="py-24 px-6 bg-white">
      <div class="max-w-xl mx-auto">

        <!-- Success -->
        <div v-if="status === 'success'" class="text-center py-8">
          <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">{{ $t('broneeri.form.nextEyebrow') }}</p>
          <p class="text-stone-500 font-light text-sm leading-relaxed max-w-md mx-auto">
            {{ $t('broneeri.form.nextBody') }}
          </p>
          <NuxtLink
            :to="localePath('/')"
            class="inline-block mt-10 border border-stone-800 text-stone-800 text-xs tracking-[0.25em] uppercase px-10 py-4 hover:bg-stone-800 hover:text-white transition-all duration-300"
          >
            {{ $t('broneeri.form.backHome') }}
          </NuxtLink>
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
            {{ problem === 'failed' ? $t('broneeri.form.error') : $t(`formErrors.${problem}`) }}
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
import { SITE_PACKAGE_ID } from '~/composables/useCatalogue'
const { t, tm, locale } = useI18n()
const { packages, requestsEndpoint } = useCatalogue()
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

// When the form appeared, for the portal's spam check: a person takes more
// than a few seconds to fill it in; a bot posting straight to the endpoint
// sends no time at all.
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

// The website's choices, in the portal's terms: a first meeting or planning
// one's own ceremony is an introductory call (with the package, if chosen);
// arranging one for a loved one is a ceremony enquiry.
const PORTAL_CODE = Object.fromEntries(Object.entries(SITE_PACKAGE_ID).map(([code, id]) => [id, code]))
const problem = ref<'failed' | 'badEmail' | 'badPhone'>('failed')

// The dates are when the meeting could be; the call within a working day is to
// agree it. Saying only "within 1 working day" after someone picked dates read
// as if we had ignored them — so the thank-you repeats what they chose.
const sentBody = computed(() => {
  const fmt = (iso: string) => iso.split('-').reverse().join('.')
  const from = form.kuupaevAlates
  const to = form.kuupaevKuni
  const dates = from && to ? (from === to ? fmt(from) : `${fmt(from)} – ${fmt(to)}`) : from ? fmt(from) : to ? fmt(to) : ''
  return dates ? t('broneeri.form.successBodyDates', { dates }) : t('broneeri.form.successBody')
})

async function submit() {
  // Honeypot filled → bot; pretend success without sending
  if (form.website) {
    status.value = 'success'
    return
  }
  status.value = 'sending'
  const outcome = await sendRequest(requestsEndpoint(), {
    topic: form.tseremoonia === 'organize' ? 'ceremony' : 'package',
    packageCode: form.tseremoonia === 'plan' ? PORTAL_CODE[form.pakett] : undefined,
    name: form.nimi,
    email: form.epost,
    phone: form.telefon,
    preferredFrom: form.kuupaevAlates || undefined,
    preferredTo: form.kuupaevKuni || undefined,
    message: form.lisainfo,
    website: form.website,
    locale: locale.value === 'en' ? 'en' : 'et',
    t: openedAt ? Date.now() - openedAt : 0,
  })
  if (outcome === 'sent') {
    status.value = 'success'
    // The form is long; the thank-you is in the header at the top.
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    problem.value = outcome
    status.value = 'error'
  }
}
</script>
