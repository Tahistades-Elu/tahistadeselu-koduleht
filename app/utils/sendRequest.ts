// Sends a form from /broneeri or /kontakt to the portal's Päringud
// (POST <portal>/api/public/requests, see useCatalogue().requestsEndpoint).
//
// The portal is a different origin, so the browser asks it first whether this
// site may post (CORS); each portal answers yes only to its own website.
// Nothing secret is involved: the endpoint is public, rate-limited and
// spam-checked on the portal's side.

export type RequestOutcome = 'sent' | 'badEmail' | 'badPhone' | 'failed'

export async function sendRequest(endpoint: string, body: Record<string, unknown>): Promise<RequestOutcome> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) return 'sent'
    const code = await res.json().then((j) => j?.data?.code).catch(() => null)
    if (code === 'request.badEmail' || code === 'request.emailRequired' || code === 'request.contactRequired') return 'badEmail'
    if (code === 'request.badPhone' || code === 'request.phoneRequired') return 'badPhone'
    return 'failed'
  } catch {
    return 'failed'
  }
}
