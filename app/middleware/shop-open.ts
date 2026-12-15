// /pood exists only while the portal's shop is open and has something in it
// besides the packages (decided when the site is built, from the price feed;
// owner, 2026-12-15: hidden until the book or other things exist). Until then
// direct visitors are sent home.
import catalogue from '~/data/catalogue.json'

export default defineNuxtRouteMiddleware((to) => {
  const c = catalogue as { shop?: { open: boolean; checkoutUrl: string | null }; groups: { shop: { items: unknown[] } } }
  if (c.shop?.open && c.shop.checkoutUrl && c.groups.shop.items.length > 0) return
  return navigateTo(to.path.startsWith('/en') ? '/en' : '/', { redirectCode: 302 })
})
