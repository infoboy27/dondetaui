import { useSyncExternalStore } from 'react'
import { AppState, Platform } from 'react-native'

type AdMobModule = typeof import('react-native-google-mobile-ads')

// Native module -- missing in Expo Go. A static import would throw before
// any of our code runs, so it's required inside try/catch; without it the
// app simply shows no ads.
let AdMob: AdMobModule | null = null
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  AdMob = require('react-native-google-mobile-ads')
} catch {
  AdMob = null
}

export { AdMob }

type TrackingModule = typeof import('expo-tracking-transparency')
let Tracking: TrackingModule | null = null
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Tracking = require('expo-tracking-transparency')
} catch {
  Tracking = null
}

// iOS ignores the tracking prompt unless the app is in the foreground.
function whenActive(): Promise<void> {
  if (AppState.currentState === 'active') return Promise.resolve()
  return new Promise(resolve => {
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') {
        sub.remove()
        resolve()
      }
    })
  })
}

// Apple's "Allow DóndeTa to track…" prompt. Shown once, before the ads SDK
// starts, so no ad request carries the IDFA until the user has answered.
async function askTracking() {
  if (Platform.OS !== 'ios' || !Tracking) return
  try {
    const current = await Tracking.getTrackingPermissionsAsync()
    if (current.status !== 'undetermined') return
    await whenActive()
    await Tracking.requestTrackingPermissionsAsync()
  } catch {
    // The prompt is optional: never let it block the app.
  }
}

// AdMob ad units (app ids live in app.json's plugin config). Dev builds always
// use Google's test units: tapping real ads from a dev build is invalid
// traffic and can get the AdMob account suspended.
const UNITS = {
  ios: { native: 'ca-app-pub-3955748382514121/6767303415', banner: 'ca-app-pub-3955748382514121/6424697641' },
  android: { native: 'ca-app-pub-3955748382514121/1236695005', banner: 'ca-app-pub-3955748382514121/1846149223' },
} as const

export function adUnit(format: 'native' | 'banner'): string | null {
  if (!AdMob) return null
  if (__DEV__) return format === 'native' ? AdMob.TestIds.NATIVE : AdMob.TestIds.ADAPTIVE_BANNER
  const units = Platform.OS === 'ios' ? UNITS.ios : Platform.OS === 'android' ? UNITS.android : null
  return units ? units[format] : null
}

// Shopping-related hints so AdMob serves ads that fit the app.
export const AD_KEYWORDS = ['electrodomésticos', 'tecnología', 'hogar', 'ofertas']

// --- Initialization state, shared by every ad slot -------------------------

// privacyOptions: AdMob's consent applies here (EEA/UK/CH), so Perfil must offer
// a way to review or change it (Google requires that entry point).
type AdsState = { ready: boolean; personalized: boolean; privacyOptions: boolean }
let state: AdsState = { ready: false, personalized: false, privacyOptions: false }
const listeners = new Set<() => void>()
const setState = (next: AdsState) => {
  state = next
  listeners.forEach(listener => listener())
}

let started = false

// Runs once at launch: asks for consent where required (AdMob's privacy
// message, then Apple's tracking prompt on iOS), then starts the SDK. Ads
// render only after this, and stay off if the user can't be shown ads.
export async function initAds() {
  if (started || !AdMob) return
  started = true
  const { default: mobileAds, AdsConsent, AdsConsentStatus, AdsConsentPrivacyOptionsRequirementStatus, MaxAdContentRating } = AdMob
  try {
    const consent = await AdsConsent.gatherConsent().catch(() => null)
    const privacyOptions = consent?.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    if (consent && !consent.canRequestAds) {
      setState({ ready: false, personalized: false, privacyOptions })
      return
    }
    await askTracking()
    // Stored choices only exist after the user answered AdMob's consent form
    // (EEA/UK). Elsewhere (e.g. the DR) there are none to read: ads may be
    // personalized, and on iOS the SDK still honors Apple's tracking prompt.
    const answered = consent?.status === AdsConsentStatus.OBTAINED
    const choices = answered ? await AdsConsent.getUserChoices().catch(() => null) : null
    const personalized = answered ? (choices?.selectPersonalisedAds ?? false) : consent?.status !== AdsConsentStatus.REQUIRED
    await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.PG })
    await mobileAds().initialize()
    setState({ ready: true, personalized, privacyOptions })
  } catch {
    // Ads are optional: never let them affect the app.
  }
}

// Perfil > "Privacidad de anuncios": reopens AdMob's consent form. A changed
// answer applies from the next launch (the SDK is started once per launch).
export async function showAdPrivacyOptions(): Promise<void> {
  if (!AdMob) return
  try {
    await AdMob.AdsConsent.showPrivacyOptionsForm()
  } catch {
    /* form unavailable (offline): nothing to do */
  }
}

export function useAds(): AdsState {
  return useSyncExternalStore(
    listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => state,
  )
}
