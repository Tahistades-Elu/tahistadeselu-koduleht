// Every price on this site, from one place.
//
// app/data/catalogue.json is written by scripts/fetch-catalogue.mjs from the
// portal's public price feed when the site is built. Pages never hardcode a
// price or a package's contents: the portal's price list (Seaded → Hinnakiri)
// is the source, so the site and the invoice cannot disagree.
// (#catalogue is that file, or the local portal's feed under `npm run dev:local`,
// see nuxt.config.ts.)
import catalogue from '#catalogue'

type Lang = 'et' | 'en'

interface CatalogueItem {
  code: string
  priceCents: number
  requiresShipping: boolean
  /** Bought at the checkout; otherwise it starts with a free introductory call. Absent in older feeds. */
  orderOnline?: boolean
  name: Record<Lang, string>
  description: Record<Lang, string>
  features: Record<Lang, string[]>
}

type Group = 'pre_planning' | 'ceremony' | 'shop'

// The portal's codes predate this site's package ids. Links and the booking
// form still speak the site's ids, so they are mapped here until the codes are
// renamed on both sides (owner: "don't rename yet").
export const SITE_PACKAGE_ID: Record<string, string> = {
  basic: 'self',
  standard: 'supported',
  full: 'personal',
}

/** 4900 -> "49 €" (et, non-breaking space as the site always had) / "€49" (en). */
export function formatPrice(cents: number, lang: Lang): string {
  const whole = cents % 100 === 0
  const value = whole ? String(cents / 100) : (cents / 100).toFixed(2)
  return lang === 'et' ? `${value.replace('.', ',')}\u00A0€` : `€${value}`
}

interface ShopFlag { open: boolean; checkoutUrl: string | null; requestUrl?: string | null }

export function useCatalogue() {
  const { locale } = useI18n()
  const lang = computed<Lang>(() => (locale.value === 'en' ? 'en' : 'et'))
  const groups = (catalogue as { groups: Record<Group, { fromCents: number | null; items: CatalogueItem[] }> }).groups

  const view = (item: CatalogueItem) => ({
    code: item.code,
    id: SITE_PACKAGE_ID[item.code] ?? item.code,
    title: item.name[lang.value],
    price: formatPrice(item.priceCents, lang.value),
    priceCents: item.priceCents,
    fit: item.description[lang.value],
    description: item.description[lang.value],
    list: item.features[lang.value],
    requiresShipping: item.requiresShipping,
    orderOnline: item.orderOnline !== false,
  })

  const packages = computed(() => groups.pre_planning.items.map(view))
  const shopItems = computed(() => groups.shop.items.map(view))

  /** "Alates 49 €" / "From €49" — the cheapest visible item in the group. */
  function fromPrice(group: Group): string {
    const cents = groups[group]?.fromCents
    return cents === null || cents === undefined ? '' : formatPrice(cents, lang.value)
  }

  // The portal's checkout, once the shop is open (payments set up and terms
  // written). Decided when the site is built; while closed, the buy buttons
  // keep leading to the booking form and /pood stays hidden.
  const shop = ((catalogue as { shop?: ShopFlag }).shop ?? { open: false, checkoutUrl: null }) as ShopFlag
  const shopOpen = shop.open && !!shop.checkoutUrl
  // The store (/pood, its nav link, the home page teaser) only once there is
  // something in it besides the packages (owner, 2026-12-15: hidden until the
  // book or other things exist). Untick "show on site" for an item in the
  // portal's Seaded → Hinnakiri to take it out; the next build follows.
  const storeOpen = shopOpen && groups.shop.items.length > 0

  /**
   * Absolute link into the checkout with one thing preselected, or null while
   * the shop is closed — or for a package that starts with a call instead.
   */
  function checkoutHref(what: { pakett: string } | { toode: string }): string | null {
    if (!shopOpen) return null
    if ('pakett' in what && groups.pre_planning.items.find((i) => i.code === what.pakett)?.orderOnline === false) return null
    const q = new URLSearchParams(what as Record<string, string>)
    if (lang.value === 'en') q.set('lang', 'en')
    return `${shop.checkoutUrl}?${q.toString()}`
  }

  // The "book a free introductory call" form (owner, 2026-11-23: the larger
  // packages and ceremonies start with a conversation). It lives on this site
  // at /broneeri (owner, 2026-12-15 — until then it was the portal's page) and
  // posts to the portal's Päringud.
  const requestUrl = shop.requestUrl ?? null

  /** This site's booking form, prefilled with a package or the ceremony topic. */
  function requestHref(what: { pakett?: string; teema?: 'tseremoonia' } = {}): string {
    const q = new URLSearchParams(Object.entries(what).filter(([, v]) => v) as [string, string][])
    const qs = q.toString()
    const base = lang.value === 'en' ? '/en/broneeri' : '/broneeri'
    return qs ? `${base}?${qs}` : base
  }

  /**
   * The portal this build belongs to: the one whose price feed it was built
   * from, so a staging build talks to the test portal and the live build to
   * the live one. Without a feed address (local dev on the committed
   * snapshot) it is the live portal — which refuses requests from any site but
   * tahistadeselu.ee, so local testing can never put rows in the real list.
   * Under `npm run dev:local` the feed is the local portal's, so this is it.
   */
  function portalOrigin(): string {
    const portal = shop.checkoutUrl ?? requestUrl
    return portal ? new URL(portal).origin : 'https://iseteenindus.tahistadeselu.ee'
  }

  /**
   * The portal's terms of sale page. Linked from the footer at all times, not
   * only while the shop is open: Maksekeskus checks the site for it before
   * they switch payments on (2026-12-05).
   */
  function termsHref(): string {
    return `${portalOrigin()}/muugitingimused${lang.value === 'en' ? '?lang=en' : ''}`
  }

  /**
   * Where /broneeri and /kontakt send what people write (2026-12-13; until
   * then a Google Apps Script and Sheet). Lands in the portal's Päringud.
   */
  function requestsEndpoint(): string {
    return `${portalOrigin()}/api/public/requests`
  }

  /**
   * Every "book" button on the site: the booking form, prefilled. A first
   * meeting or planning one's own ceremony is an introductory call, with the
   * package if one was picked; arranging one for a loved one is a ceremony
   * enquiry.
   */
  function bookingHref(type: 'meeting' | 'plan' | 'organize', pakett?: string): string {
    return type === 'organize' ? requestHref({ teema: 'tseremoonia' }) : requestHref(pakett ? { pakett } : {})
  }

  return { packages, shopItems, fromPrice, lang, shopOpen, storeOpen, checkoutHref, requestHref, bookingHref, termsHref, requestsEndpoint, portalOrigin }
}
