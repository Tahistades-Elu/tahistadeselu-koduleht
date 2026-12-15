<template>
  <div class="max-w-5xl mx-auto">
    <p class="text-xs tracking-[0.3em] uppercase text-stone-400 mb-8 text-center">
      {{ $t('teenused.pricing.label') }}
    </p>
    <p class="text-stone-500 font-light text-sm leading-relaxed max-w-xl mx-auto text-center mb-16">
      {{ $t('teenused.pricing.intro') }}
    </p>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
      <div
        v-for="(item, i) in pricingItems"
        :key="i"
        :class="[
          'flex flex-col p-8 sm:p-10 lg:p-8 h-full transition-shadow duration-300 hover:shadow-xl',
          i === 0 ? 'bg-stone-900' : 'bg-white border border-stone-200 hover:border-stone-400',
        ]"
      >
        <span
          :class="[
            'text-6xl font-extralight tracking-tighter leading-none mb-8',
            i === 0 ? 'text-stone-700' : 'text-stone-200',
          ]"
        >{{ String(i + 1).padStart(2, '0') }}</span>

        <h2
          :class="[
            'text-base tracking-[0.1em] uppercase font-light mb-5 min-h-[48px]',
            i === 0 ? 'text-white' : 'text-stone-800',
          ]"
        >
          {{ item.title }}
        </h2>
        <p
          :class="[
            'text-4xl font-extralight tracking-wide',
            i === 0 ? 'text-white' : 'text-stone-700',
          ]"
        >
          {{ item.priceFrom ? `${$t('teenused.pricing.fromLabel')} ${fromPrice(item.priceFrom)}` : item.price }}
        </p>
        <p v-if="item.priceNote" class="text-xs tracking-[0.15em] uppercase text-stone-400 mt-2">
          {{ item.priceNote }}
        </p>

        <p
          v-if="item.description"
          :class="['font-light text-sm leading-relaxed mt-6', i === 0 ? 'text-stone-300' : 'text-stone-500']"
        >
          {{ item.description }}
        </p>

        <p class="text-xs tracking-[0.2em] uppercase text-stone-400 mt-8 mb-4">
          {{ item.listLabel }}
        </p>
        <!-- Package name left, price right, each kept on one line -->
        <ul v-if="item.showPackages" class="space-y-3 flex-1">
          <li
            v-for="pkg in packages"
            :key="pkg.id"
            :class="['flex flex-wrap items-baseline justify-between gap-x-4 text-sm font-light', i === 0 ? 'text-stone-300' : 'text-stone-500']"
          >
            <span class="whitespace-nowrap">{{ pkg.title }}</span>
            <span :class="['whitespace-nowrap ml-auto', i === 0 ? 'text-white' : 'text-stone-700']">{{ pkg.price }}</span>
          </li>
        </ul>
        <ul v-else class="space-y-3 flex-1">
          <li
            v-for="(entry, j) in item.list"
            :key="j"
            :class="['flex items-start gap-3 text-sm font-light', i === 0 ? 'text-stone-300' : 'text-stone-500']"
          >
            <span :class="['mt-0.5 flex-shrink-0', i === 0 ? 'text-stone-600' : 'text-stone-300']">—</span>
            <span>{{ entry }}</span>
          </li>
        </ul>

        <div
          v-if="item.notes && item.notes.length"
          :class="['mt-8 border-t pt-6 space-y-3', i === 0 ? 'border-stone-700' : 'border-stone-100']"
        >
          <p
            v-for="(note, j) in item.notes"
            :key="j"
            class="text-stone-400 font-light text-xs leading-relaxed"
          >
            {{ note }}
          </p>
        </div>

        <a
          :href="ctaTargets[i]"
          :class="[
            'mt-10 text-center text-xs tracking-[0.25em] uppercase px-6 py-4 transition-all duration-300',
            i === 0
              ? 'bg-white text-stone-900 hover:bg-stone-100'
              : 'border border-stone-800 text-stone-800 hover:bg-stone-800 hover:text-white',
          ]"
        >
          {{ item.cta }}
        </a>
        <!-- The package bought online, ordered straight from here (owner,
             2026-12-15: buying it should not need a call). -->
        <a
          v-if="item.showPackages && quickBuy"
          :href="quickBuy.href"
          :class="['mt-4 text-center text-xs font-light underline underline-offset-4 transition-colors', i === 0 ? 'text-stone-300 hover:text-white' : 'text-stone-500 hover:text-stone-800']"
        >
          {{ $t('teenused.pricing.quickBuy', { name: quickBuy.title, price: quickBuy.price }) }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// The three priced cards — first meeting, pre-planning, arranging a ceremony —
// each with its own button into the booking form, prefilled. Shown on /teenused
// and on the home page (owner, 2026-12-15: the home page follows /teenused).
const { tm } = useI18n()
const { packages, fromPrice, bookingHref, checkoutHref } = useCatalogue()

interface PricingItem {
  title: string
  price: string
  priceNote?: string
  description?: string
  listLabel: string
  list: string[]
  showPackages?: boolean
  // A portal price-list group: the card shows its cheapest item as "alates".
  priceFrom?: 'pre_planning' | 'ceremony'
  notes?: string[]
  cta: string
}

const pricingItems = computed(() => tm('teenused.pricing.items') as PricingItem[])

// Each pricing card pre-selects its matching option on the booking form
const ctaTargets = computed(() => [bookingHref('meeting'), bookingHref('plan'), bookingHref('organize')])

// The package that can be bought online (null while the shop is closed).
const quickBuy = computed(() => {
  for (const p of packages.value) {
    const href = checkoutHref({ pakett: p.code })
    if (href) return { href, title: p.title, price: p.price }
  }
  return null
})
</script>
