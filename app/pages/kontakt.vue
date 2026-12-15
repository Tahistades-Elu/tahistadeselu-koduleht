<template>
  <div>
    <!-- Page header -->
    <section class="pt-40 pb-20 px-6 bg-stone-50">
      <div class="max-w-3xl mx-auto text-center">
        <p class="text-xs tracking-[0.35em] uppercase text-stone-400 mb-4">{{ $t('kontakt.eyebrow') }}</p>
        <h1 class="text-4xl md:text-6xl font-extralight text-stone-800 tracking-[0.08em] uppercase leading-tight">
          {{ $t('kontakt.title') }}
        </h1>
      </div>
    </section>

    <section class="py-24 px-6 bg-white">
      <div class="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20">

        <!-- Contact info -->
        <div class="space-y-12">
          <div>
            <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-6">{{ $t('kontakt.infoLabel') }}</p>
            <ul class="space-y-6">
              <li>
                <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-1">{{ $t('kontakt.phoneLabel') }}</p>
                <a
                  href="tel:+37256875675"
                  class="text-stone-700 font-light text-sm hover:text-stone-400 transition-colors"
                >
                  +372 5687 5675
                </a>
              </li>
              <li>
                <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-1">{{ $t('kontakt.emailLabel') }}</p>
                <a
                  href="mailto:info@tahistadeselu.ee"
                  class="text-stone-700 font-light text-sm hover:text-stone-400 transition-colors"
                >
                  info@tahistadeselu.ee
                </a>
              </li>
              <li>
                <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-1">{{ $t('kontakt.locationLabel') }}</p>
                <p class="text-stone-700 font-light text-sm">
                  {{ $t('kontakt.location') }}
                </p>
              </li>
            </ul>
          </div>

          <div>
            <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">{{ $t('kontakt.hoursLabel') }}</p>
            <p class="text-stone-500 font-light text-sm leading-relaxed">
              {{ $t('kontakt.hours') }}<br />
              {{ $t('kontakt.hoursEmergency') }}
            </p>
          </div>
        </div>

        <!-- Form -->
        <div>
          <!-- Success -->
          <div v-if="status === 'success'" class="py-10">
            <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">{{ $t('kontakt.form.successEyebrow') }}</p>
            <h2 class="text-xl font-extralight text-stone-700 mb-4 tracking-wide">
              {{ $t('kontakt.form.successTitle') }}
            </h2>
            <p class="text-stone-500 font-light text-sm">
              {{ $t('kontakt.form.successBody') }}
            </p>
          </div>

          <form v-else class="space-y-7" @submit.prevent="submit">

            <!-- Honeypot: invisible to humans, bots fill it -->
            <div class="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
              <label>Website<input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" /></label>
            </div>

            <div>
              <label class="block text-[11px] tracking-[0.2em] uppercase text-stone-500 mb-2">{{ $t('kontakt.form.name') }}</label>
              <input
                v-model="form.nimi"
                type="text"
                required
                :placeholder="$t('kontakt.form.namePlaceholder')"
                class="w-full border border-stone-300 bg-stone-50 px-4 py-3 text-stone-800 font-light placeholder-stone-400 hover:border-stone-400 focus:outline-none focus:border-stone-800 focus:bg-white focus:ring-1 focus:ring-stone-800 transition-colors text-[15px]"
              />
            </div>

            <div>
              <label class="block text-[11px] tracking-[0.2em] uppercase text-stone-500 mb-2">{{ $t('kontakt.form.email') }}</label>
              <input
                v-model="form.epost"
                type="email"
                required
                :placeholder="$t('kontakt.form.emailPlaceholder')"
                class="w-full border border-stone-300 bg-stone-50 px-4 py-3 text-stone-800 font-light placeholder-stone-400 hover:border-stone-400 focus:outline-none focus:border-stone-800 focus:bg-white focus:ring-1 focus:ring-stone-800 transition-colors text-[15px]"
              />
            </div>

            <div>
              <label class="block text-[11px] tracking-[0.2em] uppercase text-stone-500 mb-2">{{ $t('kontakt.form.message') }}</label>
              <textarea
                v-model="form.sonum"
                rows="5"
                required
                :placeholder="$t('kontakt.form.messagePlaceholder')"
                class="w-full border border-stone-300 bg-stone-50 px-4 py-3 text-stone-800 font-light placeholder-stone-400 hover:border-stone-400 focus:outline-none focus:border-stone-800 focus:bg-white focus:ring-1 focus:ring-stone-800 transition-colors text-[15px] resize-none"
              />
            </div>

            <p v-if="status === 'error'" class="text-red-400 text-xs tracking-wide">
              {{ problem === 'failed' ? $t('kontakt.form.error') : $t(`formErrors.${problem}`) }}
            </p>

            <button
              type="submit"
              :disabled="status === 'sending'"
              class="w-full border border-stone-900 bg-stone-900 text-white text-xs tracking-[0.25em] uppercase py-4 hover:bg-black transition-colors duration-300 disabled:bg-white disabled:text-stone-400 disabled:border-stone-300 disabled:cursor-not-allowed"
            >
              {{ status === 'sending' ? $t('kontakt.form.sending') : $t('kontakt.form.submit') }}
            </button>

            <p class="text-center text-xs text-stone-400 font-light">
              {{ $t('privacy.formNote') }}
              <NuxtLink :to="localePath('/privaatsus')" class="underline underline-offset-2 hover:text-stone-600 transition-colors">{{ $t('privacy.formNoteLink') }}</NuxtLink>.
            </p>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { t, locale } = useI18n()
const { requestsEndpoint } = useCatalogue()
const localePath = useLocalePath()

useSeoMeta({
  title: () => t('kontakt.seo.title'),
  description: () => t('kontakt.seo.description'),
  ogTitle: () => t('kontakt.seo.title'),
  ogDescription: () => t('kontakt.seo.description'),
  ogImage: 'https://tahistadeselu.ee/og-image.jpg',
})

const form = reactive({
  nimi: '',
  epost: '',
  sonum: '',
  website: '',
})

const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')

// When the form appeared, for the portal's spam check: a person takes more
// than a few seconds to fill it in; a bot posting straight to the endpoint
// sends no time at all.
let openedAt = 0
onMounted(() => { openedAt = Date.now() })

const problem = ref<'failed' | 'badEmail' | 'badPhone'>('failed')

// Lands in the portal's Päringud as "other question".
async function submit() {
  // Honeypot filled → bot; pretend success without sending
  if (form.website) {
    status.value = 'success'
    return
  }
  status.value = 'sending'
  const outcome = await sendRequest(requestsEndpoint(), {
    topic: 'other',
    name: form.nimi,
    email: form.epost,
    message: form.sonum,
    website: form.website,
    locale: locale.value === 'en' ? 'en' : 'et',
    t: openedAt ? Date.now() - openedAt : 0,
  })
  if (outcome === 'sent') {
    status.value = 'success'
  } else {
    problem.value = outcome
    status.value = 'error'
  }
}
</script>
