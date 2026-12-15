<template>
  <div>
    <!-- Page header -->
    <section class="pt-40 pb-20 px-6 bg-stone-50">
      <div class="max-w-3xl mx-auto text-center">
        <p class="text-xs tracking-[0.35em] uppercase text-stone-400 mb-4">{{ $t('teenused.eyebrow') }}</p>
        <h1 class="text-4xl md:text-6xl font-extralight text-stone-800 tracking-[0.08em] uppercase leading-tight">
          {{ titleLine1 }}<br />{{ titleLine2 }}
        </h1>
        <p class="mt-8 text-base text-stone-500 font-light max-w-lg mx-auto leading-relaxed">
          {{ $t('teenused.subtitle') }}
        </p>
        <p class="mt-4 text-base text-stone-500 font-light max-w-lg mx-auto leading-relaxed">
          {{ $t('teenused.subtitle2') }}
        </p>
      </div>
    </section>

    <!-- Services -->
    <section class="py-24 px-6 bg-white">
      <div class="max-w-2xl mx-auto">
        <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-16 text-center">
          {{ $t('teenused.services.label') }}
        </p>

        <div class="space-y-20">
          <div v-for="(service, i) in services" :key="i">
            <h2 class="text-xl md:text-2xl font-extralight text-stone-800 tracking-[0.04em] mb-5">
              {{ service.title }}
            </h2>
            <p class="text-stone-500 font-light text-sm leading-relaxed mb-6">
              {{ service.description }}
            </p>

            <template v-if="service.list && service.list.length">
              <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mb-4">
                {{ service.listLabel }}
              </p>
              <p v-if="service.listIntro" class="text-stone-500 font-light text-sm leading-relaxed mb-4">
                {{ service.listIntro }}
              </p>
              <ul class="space-y-3 mb-6">
                <li
                  v-for="(item, j) in service.list"
                  :key="j"
                  class="flex items-start gap-3 text-sm font-light text-stone-500"
                >
                  <span class="mt-0.5 flex-shrink-0 text-stone-300">—</span>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </template>

            <p v-if="service.note" class="text-stone-400 font-light text-sm leading-relaxed italic">
              {{ service.note }}
            </p>
          </div>
        </div>

        <div class="mt-20 text-center">
          <p class="text-stone-500 font-light text-sm leading-relaxed mb-6">
            {{ $t('teenused.services.closing') }}
          </p>
          <p class="text-lg md:text-xl font-extralight text-stone-700 italic tracking-wide">
            {{ $t('teenused.services.motto') }}
          </p>
        </div>
      </div>
    </section>

    <!-- Pricing. The three pre-planning packages are summed up in its middle
         card; their own cards were removed from this page (owner, 2026-12-14)
         — two sections saying the same thing confused people. The home page
         shows the same cards (owner, 2026-12-15). -->
    <section id="paketid" class="py-24 px-6 bg-stone-50 scroll-mt-16">
      <PricingCards />
    </section>

  </div>
</template>

<script setup lang="ts">
const { t, tm } = useI18n()
const { fromPrice } = useCatalogue()
const seoPrices = computed(() => ({ pre: fromPrice('pre_planning'), ceremony: fromPrice('ceremony') }))

useSeoMeta({
  title: () => t('teenused.seo.title'),
  description: () => t('teenused.seo.description', seoPrices.value),
  ogTitle: () => t('teenused.seo.title'),
  ogDescription: () => t('teenused.seo.description', seoPrices.value),
  ogImage: 'https://tahistadeselu.ee/og-image.jpg',
})

useScrollReveal()

const titleRaw = computed(() => t('teenused.title'))
const titleLine1 = computed(() => titleRaw.value.split('\n')[0] ?? '')
const titleLine2 = computed(() => titleRaw.value.split('\n')[1] ?? '')

interface ServiceItem {
  title: string
  description: string
  listLabel?: string
  listIntro?: string
  list?: string[]
  note?: string
}


const services = computed(() => tm('teenused.services.items') as ServiceItem[])

</script>
