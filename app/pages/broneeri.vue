<script setup lang="ts">
// "Book a free introductory call" — tahistadeselu.ee/broneeri.
//
// The one booking form (owner, 2026-12-15: it belongs on the website, not in
// the portal). Every booking button on the site links here, prefilled:
// ?pakett=<code or site id> picks a package, ?teema=tseremoonia the ceremony.
// Old links (?type=organize|meeting|plan, ?package=) still work.
//
// What is sent lands in the portal's Päringud (sendRequest → the portal this
// build belongs to), which emails the office and the person. Nothing is
// required but a name and one way to reach them.
import { sendRequest } from '~/utils/sendRequest'

const { t, locale } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { packages: pkgList, checkoutHref, requestsEndpoint } = useCatalogue()
const lang = computed<'et' | 'en'>(() => (locale.value === 'en' ? 'en' : 'et'))

useSeoMeta({
  title: () => t('broneeri.seo.title'),
  description: () => t('broneeri.seo.description'),
  ogTitle: () => t('broneeri.seo.title'),
  ogDescription: () => t('broneeri.seo.description'),
  ogImage: 'https://tahistadeselu.ee/og-image.jpg',
})

type Pkg = (typeof pkgList.value)[number]
const packages = computed(() => pkgList.value)

// Site ids (self/supported/personal) and the portal's codes both work.
const SITE_ID: Record<string, string> = { self: 'basic', supported: 'standard', personal: 'full' }
const q = (k: string) => (typeof route.query[k] === 'string' ? (route.query[k] as string) : '')

const form = reactive({
  topic: 'package' as 'package' | 'ceremony' | 'other',
  packageCode: '',
  name: '',
  email: '',
  phone: '',
  channel: 'phone' as 'phone' | 'email',
  times: [] as string[],
  message: '',
  website: '',
})

// The choice from the link is applied in the browser, after the page has
// loaded. This page is generated once, without a query, and Vue does not fix
// a mismatched class or checked state when it takes over static HTML — so
// set during setup, "Küsi pakkumist" (?teema=tseremoonia) showed the package
// tile highlighted while the form held the ceremony (owner, 2026-12-15).
function applyQuery() {
  const wanted = q('pakett') || q('package')
  const code = SITE_ID[wanted] ?? wanted
  form.topic = q('teema') === 'tseremoonia' || q('type') === 'organize' ? 'ceremony' : 'package'
  form.packageCode = packages.value.some((p) => p.code === code) ? code : ''
}
onMounted(applyQuery)
watch(() => route.query, applyQuery)

const TIMES = ['morning', 'afternoon', 'evening'] as const

// Line icons in the style of the site's navigation (24px grid, 1.5 stroke).
const svg = (d: string) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const ICONS: Record<string, string> = {
  package: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'),
  ceremony: svg('<path d="M12 3c-1.5 2.5-4 4-4 7a4 4 0 0 0 8 0c0-3-2.5-4.5-4-7z"/><path d="M12 14v7M8 21h8"/>'),
  other: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>'),
  morning: svg('<path d="M12 2v2M4.9 6.9l1.4 1.4M2 14h2M20 14h2M17.7 8.3l1.4-1.4M17 18a5 5 0 0 0-10 0M2 22h20"/>'),
  afternoon: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  evening: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
}
const TOPICS = [
  { value: 'package', label: 'broneeri.topicPackage', hint: 'broneeri.topicPackageHint', icon: ICONS.package },
  { value: 'ceremony', label: 'broneeri.topicCeremony', hint: 'broneeri.topicCeremonyHint', icon: ICONS.ceremony },
  { value: 'other', label: 'broneeri.topicOther', hint: 'broneeri.topicOtherHint', icon: ICONS.other },
] as const
const chosen = computed(() => packages.value.find((p) => p.code === form.packageCode) ?? null)
const buyHref = computed(() => (chosen.value?.orderOnline ? checkoutHref({ pakett: chosen.value.code }) : null))
// While that package is chosen, sending the form is the secondary choice.
const buyFirst = computed(() => form.topic === 'package' && !!buyHref.value)

// The package slider. The three packages are steps up the same ladder, so
// they sit side by side on one track with a marker that glides between them,
// and one card below says what the chosen one holds. The card slides in from
// the side the person moved towards. "Ei tea veel" is the last stop on the
// same track, an equal choice rather than an afterthought (owner, 2026-12-14).
// No swiping: on a phone a scroll that drifts sideways over the card counted
// as a swipe and changed the package under the person's thumb.
// Names on the track are the first word only ("Iseseisev") — the full name is
// on the card, and three long names do not fit across a phone.
const shortName = (p: Pkg) => p.title.replace(/\s*(eelplaneerimine|pre-planning)$/i, '')
const pkgIndex = computed(() => {
  const i = packages.value.findIndex((p) => p.code === form.packageCode)
  return i < 0 ? packages.value.length : i
})
const slideDir = ref<'next' | 'prev'>('next')
watch(pkgIndex, (now, before) => { slideDir.value = now >= before ? 'next' : 'prev' })

// How far along the form is, for the thin bar at the top. Only what is
// required counts; the message is a bonus.
const progress = computed(() => {
  const parts = [true, form.name.trim().length >= 2, ready.value]
  return Math.round((parts.filter(Boolean).length / parts.length) * 100)
})

const ready = computed(() =>
  form.name.trim().length >= 2
  && (form.channel === 'phone' ? form.phone.trim().length >= 7 : /\S+@\S+\.\S+/.test(form.email))
)
// How long the form was open, for the portal's spam check: a person takes more
// than a few seconds; a bot posting straight to the endpoint sends no time.
let openedAt = 0
onMounted(() => { openedAt = Date.now() })

// What will happen, in one sentence, kept up to date while the form is filled
// in: the person sees exactly how we will reach them before they send. While
// something is missing it says what, which is also why the button is dimmed.
const whenText = computed(() => form.times.length
  ? t('broneeri.summaryWhen', { times: form.times.map((x) => t(`broneeri.timeInSentence.${x}`)).join(', ') })
  : t('broneeri.summaryWhenAny'))
const summary = computed(() => {
  if (form.name.trim().length < 2) return t('broneeri.summaryNeedName')
  if (form.channel === 'phone') {
    return form.phone.trim().length >= 7
      ? t('broneeri.summaryPhone', { phone: form.phone.trim(), when: whenText.value })
      : t('broneeri.summaryNeedPhone')
  }
  return /\S+@\S+\.\S+/.test(form.email)
    ? t('broneeri.summaryEmail', { email: form.email.trim() })
    : t('broneeri.summaryNeedEmail')
})

const busy = ref(false)
const sent = ref(false)
const problem = ref('')

async function submit() {
  if (!ready.value || busy.value) return
  busy.value = true
  problem.value = ''
  const outcome = await sendRequest(requestsEndpoint(), {
    topic: form.topic,
    packageCode: form.topic === 'package' ? form.packageCode || undefined : undefined,
    name: form.name, email: form.email, phone: form.phone, channel: form.channel,
    times: form.times, message: form.message, website: form.website, locale: lang.value,
    t: openedAt ? Date.now() - openedAt : 0,
  })
  busy.value = false
  if (outcome === 'sent') {
    sent.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    problem.value = t(outcome === 'failed' ? 'broneeri.errors.generic' : `broneeri.errors.${outcome}`)
  }
}
</script>

<template>
  <div class="request">
    <template v-if="sent">
      <header class="intro">
        <svg class="done" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="none" />
          <path fill="none" d="M15 27l7 7 15-16" />
        </svg>
        <p class="eyebrow">{{ t('broneeri.sentEyebrow') }}</p>
        <h1>{{ t('broneeri.sentTitle') }}</h1>
        <p class="lead">{{ summary }}</p>
      </header>
      <div class="after">
        <p v-if="form.email.trim()">{{ t('broneeri.sentCopy', { email: form.email.trim() }) }}</p>
        <p>{{ t('broneeri.nothingPaid') }}</p>
        <NuxtLink class="outline" :to="localePath('/')">{{ t('broneeri.backHome') }}</NuxtLink>
      </div>
    </template>

    <template v-else>
      <div class="progress" aria-hidden="true"><span :style="{ transform: `scaleX(${progress / 100})` }" /></div>
      <header class="intro">
        <p class="eyebrow">{{ t('broneeri.eyebrow') }}</p>
        <h1>{{ form.topic === 'ceremony' ? t('broneeri.titleCeremony') : t('broneeri.title') }}</h1>
        <p class="lead">{{ form.topic === 'ceremony' ? t('broneeri.introCeremony') : t('broneeri.intro') }}</p>
        <p class="call-instead">
          {{ t('broneeri.callInstead') }} <a href="tel:+37256875675">+372 5687 5675</a>
        </p>
      </header>

      <form novalidate @submit.prevent="submit">
        <!-- 01 — what about -->
        <section class="step">
          <h2 class="step-title"><span class="num">01</span>{{ t('broneeri.topicLegend') }}</h2>
          <div class="tiles" role="radiogroup" :aria-label="t('broneeri.topicLegend')">
            <label v-for="x in TOPICS" :key="x.value" class="tile" :class="{ on: form.topic === x.value }">
              <input v-model="form.topic" class="sr" type="radio" name="topic" :value="x.value">
              <span class="tile-icon" aria-hidden="true" v-html="x.icon" />
              <span class="tile-text">
                <strong>{{ t(x.label) }}</strong>
                <small>{{ t(x.hint) }}</small>
              </span>
            </label>
          </div>

          <div class="fold" :class="{ open: form.topic === 'package' && packages.length }">
            <div class="sub">
              <p class="label">{{ t('broneeri.package') }}</p>
              <div class="ladder" :style="{ '--n': packages.length + 1, '--i': pkgIndex, '--c': pkgIndex % 2, '--r': Math.floor(pkgIndex / 2) }"
                :class="{ even: (packages.length + 1) % 2 === 0 }" role="radiogroup" :aria-label="t('broneeri.package')">
                <span class="marker" aria-hidden="true" />
                <label v-for="p in packages" :key="p.code" :class="{ on: form.packageCode === p.code }">
                  <input v-model="form.packageCode" class="sr" type="radio" name="package" :value="p.code"
                    :tabindex="form.topic === 'package' ? 0 : -1">
                  <span class="rung-name">{{ shortName(p) }}</span>
                  <span class="rung-price">{{ p.price }}</span>
                </label>
                <label :class="{ on: form.packageCode === '' }">
                  <input v-model="form.packageCode" class="sr" type="radio" name="package" value=""
                    :tabindex="form.topic === 'package' ? 0 : -1">
                  <span class="rung-name">{{ t('broneeri.unsureShort') }}</span>
                  <span class="rung-price">{{ t('broneeri.unsureSub') }}</span>
                </label>
              </div>

              <div class="stage">
                <Transition :name="`slide-${slideDir}`" mode="out-in">
                  <article v-if="chosen" :key="chosen.code" class="card">
                    <header>
                      <h3>{{ chosen.title }}</h3>
                      <p class="price">{{ chosen.price }}</p>
                    </header>
                    <p v-if="chosen.description" class="desc">{{ chosen.description }}</p>
                    <ul v-if="chosen.list?.length" class="perks">
                      <li v-for="(f, i) in chosen.list" :key="f" :style="{ animationDelay: `${0.12 + i * 0.06}s` }">
                        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>{{ f }}
                      </li>
                    </ul>
                    <!-- A package bought online (the 49 € one): ordering is the main
                         way on, the call the alternative (owner, 2026-12-15). -->
                    <div v-if="buyHref" class="buy">
                      <a :href="buyHref" class="buy-btn">{{ t('broneeri.buyNow', { price: chosen.price }) }}</a>
                      <p class="buy-note">{{ t('broneeri.buyNowNote') }}</p>
                      <p class="buy-or">{{ t('broneeri.buyOr') }}</p>
                    </div>
                  </article>
                  <article v-else key="unsure" class="card unsure">
                    <h3>{{ t('broneeri.unsureTitle') }}</h3>
                    <p class="desc">{{ t('broneeri.unsureBody') }}</p>
                  </article>
                </Transition>
              </div>

            </div>
          </div>

          <!-- What happens next, under the choice it depends on (owner,
               2026-12-15): the steps change with the topic, so they read as
               the answer to it rather than as a header. -->
          <ol class="how">
            <li>{{ t('broneeri.how1') }}</li>
            <li>{{ form.topic === 'ceremony' ? t('broneeri.how2Ceremony') : t('broneeri.how2') }}</li>
            <li>{{ form.topic === 'ceremony' ? t('broneeri.how3Ceremony') : t('broneeri.how3') }}</li>
          </ol>
        </section>

        <!-- 02 — who and how -->
        <section class="step">
          <h2 class="step-title"><span class="num">02</span>{{ t('broneeri.channelLegend') }}</h2>

          <div class="field">
            <label for="req-name" class="label">{{ t('broneeri.name') }}</label>
            <input id="req-name" v-model="form.name" type="text" autocomplete="name" required :placeholder="t('broneeri.namePlaceholder')">
          </div>

          <div class="toggle" :class="form.channel" role="radiogroup" :aria-label="t('broneeri.channelLegend')">
            <span class="thumb" aria-hidden="true" />
            <label :class="{ on: form.channel === 'phone' }">
              <input v-model="form.channel" class="sr" type="radio" name="channel" value="phone">
              <span aria-hidden="true" v-html="ICONS.phone" />{{ t('broneeri.channelPhone') }}
            </label>
            <label :class="{ on: form.channel === 'email' }">
              <input v-model="form.channel" class="sr" type="radio" name="channel" value="email">
              <span aria-hidden="true" v-html="ICONS.mail" />{{ t('broneeri.channelEmail') }}
            </label>
          </div>

          <Transition name="swap" mode="out-in">
            <div v-if="form.channel === 'phone'" key="phone">
              <div class="field">
                <label for="req-phone" class="label">{{ t('broneeri.phone') }}</label>
                <input id="req-phone" v-model="form.phone" type="tel" autocomplete="tel" inputmode="tel" required :placeholder="t('broneeri.phonePlaceholder')">
              </div>
              <p class="label">{{ t('broneeri.whenLegend') }}</p>
              <div class="chips">
                <label v-for="x in TIMES" :key="x" class="chip" :class="{ on: form.times.includes(x) }">
                  <input v-model="form.times" class="sr" type="checkbox" :value="x">
                  <span aria-hidden="true" v-html="ICONS[x]" />
                  <span>{{ t(`broneeri.time.${x}`) }}</span>
                  <small>{{ t(`broneeri.timeHours.${x}`) }}</small>
                </label>
              </div>
              <p class="hint">{{ t('broneeri.whenHint') }}</p>
              <div class="field optional">
                <label for="req-email" class="label">{{ t('broneeri.email') }} <span>{{ t('broneeri.optional') }}</span></label>
                <input id="req-email" v-model="form.email" type="email" autocomplete="email" inputmode="email" :placeholder="t('broneeri.emailPlaceholder')">
                <p class="hint">{{ t('broneeri.emailWhy') }}</p>
              </div>
            </div>
            <div v-else key="email">
              <div class="field">
                <label for="req-email" class="label">{{ t('broneeri.email') }}</label>
                <input id="req-email" v-model="form.email" type="email" autocomplete="email" inputmode="email" required :placeholder="t('broneeri.emailPlaceholder')">
              </div>
              <div class="field optional">
                <label for="req-phone" class="label">{{ t('broneeri.phone') }} <span>{{ t('broneeri.optional') }}</span></label>
                <input id="req-phone" v-model="form.phone" type="tel" autocomplete="tel" inputmode="tel" :placeholder="t('broneeri.phonePlaceholder')">
              </div>
            </div>
          </Transition>
        </section>

        <!-- 03 — anything else -->
        <section class="step">
          <h2 class="step-title"><span class="num">03</span>{{ t('broneeri.message') }} <span class="opt">{{ t('broneeri.optional') }}</span></h2>
          <div class="field">
            <label for="req-message" class="sr">{{ t('broneeri.message') }}</label>
            <textarea id="req-message" v-model="form.message" rows="4" maxlength="2000"
              :placeholder="form.topic === 'ceremony' ? t('broneeri.messageHintCeremony') : t('broneeri.messageHint')" />
          </div>
        </section>

        <div class="hp" aria-hidden="true">
          <label for="website">Website</label>
          <input id="website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
        </div>

        <div class="finish">
          <p class="summary" :class="{ ready }" aria-live="polite">{{ summary }}</p>
          <p v-if="problem" class="error" role="alert">{{ problem }}</p>
          <button type="submit" class="send" :class="{ ready, quiet: buyFirst }" :disabled="!ready || busy">
            {{ busy ? t('broneeri.sending') : buyFirst ? t('broneeri.sendRequest') : t('broneeri.send') }}
          </button>
          <p class="hint center">{{ t('broneeri.nothingPaid') }}</p>
        </div>
      </form>
    </template>
    <p class="hint center contact">{{ t('broneeri.contact') }}</p>
  </div>
</template>

<style scoped>
/* The booking page (moved from the portal, owner 2026-12-15), with fields that
   are unmistakably fields and choices that are tapped, not ticked. Under every
   tile, chip and toggle is a real radio or checkbox, so keyboard and screen
   reader use is unchanged. */
.request {
  --ink: #292524; --ink-2: #57534e; --ink-3: #78716c; --ink-4: #a8a29e;
  --line: #d6d3d1; --soft: #fafaf9; --soft-2: #f5f5f4;
  max-width: 40rem; margin: 0 auto; padding: 8rem 1.5rem 5rem;
  font-size: 15px; font-weight: 300; color: var(--ink-2); line-height: 1.6;
}
.sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

/* Header */
.intro { text-align: center; padding: 2.5rem 0 1rem; }
.eyebrow { font-size: 11px; letter-spacing: 0.35em; text-transform: uppercase; color: var(--ink-4); margin: 0 0 1rem; }
.intro h1 { font-size: 34px; font-weight: 200; letter-spacing: 0.08em; text-transform: uppercase; line-height: 1.2; color: var(--ink); margin: 0; }
.lead { margin: 1.25rem auto 0; max-width: 30rem; color: var(--ink-3); }
/* How it works: three short steps in a row, numbered like the site's cards */
.how {
  list-style: none; counter-reset: how; padding: 0; margin: 1.75rem 0 0;
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; text-align: left;
}
.how li { counter-increment: how; font-size: 13px; color: var(--ink-3); line-height: 1.5; border-top: 1px solid var(--line); padding-top: 0.75rem; }
.how li::before { content: counter(how, decimal-leading-zero); display: block; font-size: 11px; letter-spacing: 0.2em; color: var(--ink-4); margin-bottom: 0.35rem; }
/* On a phone: a short vertical timeline, number in a ring, a thin line
   joining the three — read top to bottom like the form itself. */
@media (max-width: 36rem) {
  .how { grid-template-columns: 1fr; gap: 0; }
  .how li { position: relative; border-top: 0; padding: 0 0 1.1rem 2.75rem; min-height: 2rem; }
  .how li::before {
    position: absolute; left: 0; top: -2px; width: 1.9rem; height: 1.9rem; margin: 0; border-radius: 50%;
    display: grid; place-items: center; border: 1px solid var(--line); background: #fff;
    letter-spacing: 0.05em; color: var(--ink-3);
  }
  .how li:not(:last-child)::after {
    content: ''; position: absolute; left: calc(0.95rem - 0.5px); top: 1.9rem; bottom: 0; width: 1px; background: var(--line);
  }
}
.call-instead { margin: 1.5rem 0 0; color: var(--ink-3); font-size: 14px; }
.call-instead a { color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--line); font-weight: 400; }

/* Steps */
.step { margin-top: 3rem; animation: rise 0.5s ease both; }
.step:nth-of-type(2) { animation-delay: 0.08s; }
.step:nth-of-type(3) { animation-delay: 0.16s; }
.step-title {
  display: flex; align-items: baseline; gap: 12px; margin: 0 0 1.25rem; text-align: left;
  font-size: 13px; font-weight: 400; letter-spacing: 0.2em; text-transform: uppercase; color: var(--ink);
}
/* Same width for every number: in this font "1" is narrower than "2", so
   without it the 01 title started further left than 02 and 03. */
.num {
  flex: none; width: 40px; font-variant-numeric: tabular-nums;
  font-size: 28px; font-weight: 200; letter-spacing: 0; color: var(--line);
}

/* Thin bar along the top of the screen that fills as the form is completed */
.progress { position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 50; background: transparent; }
.progress span { display: block; height: 100%; background: var(--ink); transform-origin: left; transition: transform 0.5s cubic-bezier(0.65, 0, 0.35, 1); }
.opt { font-size: 11px; color: var(--ink-4); letter-spacing: 0.15em; }
.label { display: block; font-size: 11px; font-weight: 400; letter-spacing: 0.2em; text-transform: uppercase; color: var(--ink-3); margin: 0 0 0.5rem; }
.label span { color: var(--ink-4); letter-spacing: 0.1em; text-transform: none; }
.hint { font-size: 13px; color: var(--ink-4); margin: 0.5rem 0 0; }
.center { text-align: center; }

/* Topic tiles */
.tiles { display: grid; gap: 0.6rem; }
.tile {
  display: flex; gap: 1rem; align-items: center; padding: 1rem 1.1rem; cursor: pointer;
  border: 1px solid var(--line); background: #fff; transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s, transform 0.2s;
  font-weight: 300; margin: 0; text-transform: none; letter-spacing: 0;
}
.tile:hover { border-color: var(--ink-3); transform: translateY(-1px); }
.tile.on { border-color: var(--ink); background: var(--soft); box-shadow: inset 3px 0 0 var(--ink); }
.tile:has(:focus-visible), .chip:has(:focus-visible), .toggle label:has(:focus-visible) { outline: 2px solid var(--ink); outline-offset: 2px; }
.tile-icon { display: grid; place-items: center; width: 2.6rem; height: 2.6rem; flex: none; border-radius: 50%; background: var(--soft-2); color: var(--ink-3); transition: background-color 0.2s, color 0.2s; }
.tile.on .tile-icon { background: var(--ink); color: #fff; }
.tile-text { display: grid; gap: 0.1rem; }
.tile-text strong { font-weight: 400; color: var(--ink); font-size: 15px; }
.tile-text small { font-size: 13px; color: var(--ink-3); }

/* Packages: a fold that opens under the topic, a track with a gliding
   marker, and a card that slides between packages. */
.fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 0.45s ease, opacity 0.3s ease; }
.fold.open { grid-template-rows: 1fr; opacity: 1; }
.fold > .sub { overflow: hidden; min-height: 0; }
.sub { padding-top: 1.75rem; }

.ladder {
  position: relative; display: grid; grid-template-columns: repeat(var(--n), 1fr);
  border: 1px solid var(--line); background: var(--soft-2); padding: 4px;
}
.marker {
  position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / var(--n)); background: var(--ink);
  transform: translateX(calc(100% * var(--i))); transition: transform 0.45s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.3s;
}
/* On a phone four stops wrap into two rows of two; the marker then moves on
   both axes. Only when the count is even, so no stop is left alone on a row. */
@media (max-width: 30rem) {
  .ladder.even { grid-template-columns: 1fr 1fr; }
  .ladder.even .marker {
    width: calc((100% - 8px) / 2); height: calc((100% - 8px) / 2); bottom: auto;
    transform: translate(calc(100% * var(--c)), calc(100% * var(--r)));
  }
}
.ladder label {
  position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 0.15rem; margin: 0;
  padding: 0.75rem 0.25rem; cursor: pointer; color: var(--ink-3); text-transform: none; letter-spacing: 0; transition: color 0.35s;
}
.ladder label:hover:not(.on) { color: var(--ink); }
.ladder label.on { color: #fff; }
.ladder label:has(:focus-visible) { outline: 2px solid var(--ink); outline-offset: 2px; }
.rung-name { font-size: 14px; font-weight: 400; }
.rung-price { font-size: 13px; font-weight: 300; opacity: 0.8; }

.stage { position: relative; margin-top: 0.75rem; }
.card { border: 1px solid var(--line); background: #fff; padding: 1.5rem 1.4rem 1.25rem; }
.card header { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
.card h3 { margin: 0; font-size: 16px; font-weight: 400; color: var(--ink); letter-spacing: 0.02em; }
.price { margin: 0; font-size: 30px; font-weight: 200; color: var(--ink); white-space: nowrap; }
.desc { margin: 0.6rem 0 0; font-size: 14px; color: var(--ink-3); }
.perks { list-style: none; padding: 0; margin: 1rem 0 0; display: grid; gap: 0.45rem; }
.perks li { display: flex; gap: 0.6rem; align-items: flex-start; font-size: 14px; color: var(--ink-2); animation: rise 0.4s ease both; }
.perks svg { flex: none; width: 16px; height: 16px; margin-top: 3px; fill: none; stroke: var(--ink); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.buy { margin: 1.5rem 0 0; padding-top: 1.25rem; border-top: 1px solid var(--soft-2); }
.buy-btn {
  display: block; text-align: center; padding: 1rem; background: var(--ink); color: #fff; text-decoration: none;
  font-size: 12px; font-weight: 400; letter-spacing: 0.25em; text-transform: uppercase; transition: background-color 0.3s;
}
.buy-btn:hover { background: #000; }
.buy-btn:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.buy-note { margin: 0.75rem 0 0; font-size: 13px; color: var(--ink-3); text-align: center; }
.buy-or { margin: 1rem 0 0; font-size: 13px; color: var(--ink-4); text-align: center; }
.card.unsure { background: var(--soft); border-style: dashed; text-align: center; }
.slide-next-enter-active, .slide-next-leave-active, .slide-prev-enter-active, .slide-prev-leave-active { transition: opacity 0.22s ease, transform 0.22s ease; }
.slide-next-enter-from, .slide-prev-leave-to { opacity: 0; transform: translateX(24px); }
.slide-next-leave-to, .slide-prev-enter-from { opacity: 0; transform: translateX(-24px); }


/* Fields */
.field { margin: 1.25rem 0 0; }
.field input, .field textarea {
  width: 100%; min-height: 0; padding: 0.85rem 1rem; border-radius: 0;
  border: 1px solid var(--line); background: var(--soft); color: var(--ink);
  font-size: 15px; font-weight: 300; font-family: inherit;
  transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;
}
.field input::placeholder, .field textarea::placeholder { color: var(--ink-4); }
.field input:hover, .field textarea:hover { border-color: var(--ink-4); }
.field input:focus, .field textarea:focus { outline: none; border-color: var(--ink); background: #fff; box-shadow: 0 0 0 3px rgba(41, 37, 36, 0.08); }
.field textarea { min-height: 7rem; resize: vertical; line-height: 1.6; }
.optional { margin-top: 1.75rem; }

/* Phone ↔ email */
.toggle {
  position: relative; display: grid; grid-template-columns: 1fr 1fr; margin-top: 1.5rem;
  border: 1px solid var(--line); background: var(--soft-2); padding: 4px;
}
.thumb { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px); background: var(--ink); transition: transform 0.35s cubic-bezier(0.65, 0, 0.35, 1); }
.toggle.email .thumb { transform: translateX(100%); }
.toggle label {
  position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; gap: 0.6rem; margin: 0;
  padding: 0.8rem 0.5rem; cursor: pointer; font-size: 14px; font-weight: 400; color: var(--ink-3);
  text-transform: none; letter-spacing: 0; transition: color 0.35s;
}
.toggle label.on { color: #fff; }
.toggle label > span { display: grid; }
.swap-enter-active, .swap-leave-active { transition: opacity 0.2s, transform 0.2s; }
.swap-enter-from { opacity: 0; transform: translateY(6px); }
.swap-leave-to { opacity: 0; transform: translateY(-6px); }

/* Times of day */
.chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; }
.chip {
  display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 0.8rem 0.4rem; cursor: pointer; margin: 0;
  border: 1px solid var(--line); background: #fff; color: var(--ink-3); transition: all 0.2s;
  font-size: 14px; font-weight: 400; text-transform: none; letter-spacing: 0;
}
.chip small { font-size: 12px; font-weight: 300; color: var(--ink-4); }
.chip:hover { border-color: var(--ink-3); }
.chip.on { border-color: var(--ink); background: var(--ink); color: #fff; }
.chip.on small { color: #d6d3d1; }
.chip > span:first-of-type { display: grid; }

/* Finish */
.finish { margin-top: 3rem; padding-top: 2rem; border-top: 1px solid var(--soft-2); }
.summary { text-align: center; margin: 0 0 1.25rem; color: var(--ink-4); font-size: 14px; transition: color 0.3s; }
.summary.ready { color: var(--ink); font-size: 15px; }
.send {
  display: block; width: 100%; padding: 1.05rem; min-height: 0; border-radius: 0; cursor: pointer;
  background: transparent; color: var(--ink); border: 1px solid var(--ink);
  font-size: 12px; font-weight: 400; letter-spacing: 0.3em; text-transform: uppercase;
  transition: background-color 0.3s, color 0.3s, opacity 0.3s;
}
.send:disabled { opacity: 0.35; cursor: not-allowed; }
.send { position: relative; overflow: hidden; }
.send.ready { background: var(--ink); color: #fff; }
.send.ready::after {
  content: ''; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(100deg, transparent 30%, rgba(255, 255, 255, 0.18) 50%, transparent 70%);
  animation: shine 1.1s 0.2s ease;
}
@keyframes shine { to { transform: translateX(100%); } }
.send.ready:hover:not(:disabled) { background: #000; }
/* Secondary while the package can be bought straight away (see .buy). */
.send.ready.quiet { background: transparent; color: var(--ink); }
.send.ready.quiet::after { content: none; }
.send.ready.quiet:hover:not(:disabled) { background: var(--soft-2); }
.error { text-align: center; font-size: 14px; }
.contact { margin-top: 3rem; }

/* Sent */
.done { width: 56px; height: 56px; margin: 0 auto 1.5rem; display: block; stroke: var(--ink); stroke-width: 1.5; }
.done circle { stroke-dasharray: 151; stroke-dashoffset: 151; animation: draw 0.6s ease forwards; }
.done path { stroke-dasharray: 36; stroke-dashoffset: 36; animation: draw 0.4s 0.5s ease forwards; }
.after { text-align: center; color: var(--ink-3); max-width: 28rem; margin: 1rem auto 0; }
.outline {
  display: inline-block; margin-top: 1.5rem; padding: 1rem 2.5rem; text-decoration: none;
  color: var(--ink); border: 1px solid var(--ink); font-size: 11px; letter-spacing: 0.25em; text-transform: uppercase;
  transition: background-color 0.3s, color 0.3s;
}
.outline:hover { background: var(--ink); color: #fff; }
.hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }

@keyframes rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) {
  .step, .done circle, .done path { animation: none; stroke-dashoffset: 0; }
  .thumb, .tile, .swap-enter-active, .swap-leave-active, .marker, .fold, .progress span { transition: none; }
  .perks li, .send.ready::after { animation: none; }
}
@media (max-width: 30rem) {
  .intro h1 { font-size: 26px; }
  .chips { grid-template-columns: 1fr 1fr 1fr; }
}
</style>
