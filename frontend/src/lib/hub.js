// Opened from RTM Hub: one address and one account for every app its owner runs.
//
// The hub has already checked an email and a password, so this build has no sign-in screen. It
// asks the hub who opened it, and gets back the id their data is stored under and a one-hour
// Firebase token for that id. The database, its rules and the data stay exactly where they are:
// only the way of proving who you are changes.
//
// Every app behind the hub shares one origin, so also one localStorage — which is why the store
// checks that the copy on this device belongs to whoever is signed in before showing any of it.

export const HUB = import.meta.env.VITE_HUB === '1'

/**
 * Who opened the app: `{ ok: true, espace, nom, email, jeton }`, or `{ ok: false, why }`:
 *   leaving  the browser is on its way to another page of the hub
 *   denied   this account may no longer open the app
 *   outside  there is no hub at this address
 *   down     no answer — no network, or a failure on the other side
 *
 * Only the hub's own "acces" counts as a refusal. A 403 from anything in between (a firewall, a
 * captive portal) must not be read as one, because a refusal clears this device's copy.
 */
export async function hubSession() {
  try {
    const res = await fetch('/api/session/bodyevolve', { cache: 'no-store', signal: AbortSignal.timeout?.(6000) })
    const body = await res.json().catch(() => ({}))
    if (res.ok && body.espace && body.jeton) return { ok: true, ...body }
    if (res.status === 401 && body.erreur === 'session') {
      location.replace('/connexion?suite=' + encodeURIComponent(location.pathname + location.search + location.hash))
      return { ok: false, why: 'leaving' }
    }
    if (res.status === 409) { location.replace('/reglages'); return { ok: false, why: 'leaving' } }
    if (res.status === 403 && body.erreur === 'acces') return { ok: false, why: 'denied' }
    if (res.status === 404) return { ok: false, why: 'outside' }
  } catch { /* no network */ }
  return { ok: false, why: 'down' }
}
