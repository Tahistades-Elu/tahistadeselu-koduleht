<template>
  <div>
    <section class="pt-40 pb-32 px-6 bg-stone-50">
      <div class="max-w-3xl mx-auto text-center">
        <p class="text-xs tracking-[0.35em] uppercase text-stone-400 mb-4">{{ $t('broneeri.eyebrow') }}</p>
        <h1 class="text-4xl md:text-6xl font-extralight text-stone-800 tracking-[0.08em] uppercase leading-tight">
          {{ $t('broneeri.title') }}
        </h1>
        <p class="mt-8 text-base text-stone-500 font-light max-w-lg mx-auto leading-relaxed">
          {{ $t('broneeri.forwarding') }}
        </p>
        <a
          :href="target"
          class="inline-block mt-10 border border-stone-800 text-stone-800 text-xs tracking-[0.25em] uppercase px-10 py-4 hover:bg-stone-800 hover:text-white transition-all duration-300"
        >
          {{ $t('broneeri.forwardingLink') }}
        </a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
// The booking form lives in the portal (owner, 2026-12-14: one form, the
// portal's, wherever on the site a service is chosen). Buttons link there
// directly; this page is for the menu, the footer and old links, and passes
// on what was chosen: ?type=meeting|plan|organize, ?package=<site id>.
const { t } = useI18n()
const route = useRoute()
const { bookingHref } = useCatalogue()

useSeoMeta({
  title: () => t('broneeri.seo.title'),
  description: () => t('broneeri.seo.description'),
  ogTitle: () => t('broneeri.seo.title'),
  ogDescription: () => t('broneeri.seo.description'),
  ogImage: 'https://tahistadeselu.ee/og-image.jpg',
})

const target = computed(() => {
  const type = route.query.type === 'organize' ? 'organize' : route.query.type === 'meeting' ? 'meeting' : 'plan'
  const pkg = typeof route.query.package === 'string' ? route.query.package : undefined
  const href = bookingHref(type, pkg)
  // Without a portal address in the feed the helper points back here; stay put then.
  return href.startsWith('http') ? href : ''
})

onMounted(() => {
  if (target.value) window.location.replace(target.value)
})
</script>
