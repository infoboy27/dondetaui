import type { CardPromotion, CardPromotionKind } from '../domain/cardPromotions'
import { apiFetch } from './http'

export interface PushDevices { ios: number; android: number; total: number }
export interface PushBroadcastResult { devices: number; accepted: number; disabled: number }
export interface AnnouncementRun { total: number; sent: number; failed: number; startedAt: string; finishedAt: string | null }
export interface AnnouncementStatus { accounts: number; withApp: number; sent: number; pending: number; run: AnnouncementRun | null }

export type StoreLeadStatus = 'new' | 'contacted' | 'report_sent' | 'customer' | 'discarded'
export interface StoreLead {
  id: string
  storeName: string
  contactName: string
  email: string
  whatsapp: string | null
  website: string | null
  message: string | null
  status: StoreLeadStatus
  createdAt: string
  updatedAt: string
}

export interface ClickSeries {
  total: number
  byDay: Array<{ date: string; clicks: number }>
  bySource: Array<{ label: string; clicks: number }>
  topProducts: Array<{ name: string; slug: string; store: string; clicks: number }>
}

export interface RetailerStats {
  slug: string
  name: string
  abbr: string
  color: string
  websiteUrl: string | null
  products: number
  compared: number
  wins: number
  clicks: number
}

export interface CatalogStats {
  products: number
  offers: number
  compared: number
  retailers: number
  lastSeenAt: string | null
}

export interface AnalyticsSummary {
  totals: { users: number; sessions: number; pageViews: number; avgSessionSeconds: number }
  byDay: Array<{ date: string; users: number; sessions: number; pageViews: number }>
  devices: Array<{ label: string; sessions: number }>
  channels: Array<{ label: string; sessions: number }>
  topPages: Array<{ label: string; pageViews: number }>
}

export interface AnalyticsResult {
  configured: boolean
  data: AnalyticsSummary | null
  error: string | null
}

export interface IngestionStatus {
  retailer: string
  lastStatus: string | null
  lastFinishedAt: string | null
  lastIngested: number
  lastError: string | null
  freshOffers: number
  problems: string[]
}

export interface AdminOverview {
  days: number
  generatedAt: string
  catalog: CatalogStats
  clicks: ClickSeries
  retailers: RetailerStats[]
  ingestion: IngestionStatus[]
  analytics: AnalyticsResult
}

export interface PriceComparison {
  name: string
  slug: string
  image: string | null
  myPrice: number
  otherStore: string
  otherPrice: number
}

export interface RetailerReport {
  days: number
  generatedAt: string
  catalog: CatalogStats
  analytics: AnalyticsResult
  retailer: RetailerStats
  clicks: ClickSeries
  categories: Array<{ label: string; products: number }>
  wins: PriceComparison[]
  losses: PriceComparison[]
  avgWinMargin: number
  avgLossGap: number
}

export interface InstagramStatus {
  configured: boolean
  username?: string
  tokenUpdatedAt?: string | null
  error?: string
}

export interface InstagramPost {
  id: string
  product_id: string | null
  kind: string
  target: 'feed' | 'story'
  format?: 'image' | 'carousel' | 'reel'
  source?: 'manual' | 'autopilot'
  caption: string
  status: 'pending' | 'published' | 'failed'
  permalink: string | null
  error: string | null
  created_at: string
  published_at: string | null
}

// GET /admin/instagram/insights -- apps/api/src/admin/instagram-insights.ts.
export interface InstagramInsightsPeriod {
  reach: number
  views: number
  engaged: number
  interactions: number
  linkTaps: number
  follows: number | null
  unfollows: number | null
}

export interface InstagramInsights {
  generatedAt: string
  account: { username: string; followers: number; follows: number; mediaCount: number }
  week: InstagramInsightsPeriod
  month: InstagramInsightsPeriod
  reachByDay: Array<{ date: string; value: number }>
  newFollowersByDay: Array<{ date: string; value: number }>
  followersHistory: Array<{ date: string; value: number }>
  cities: Array<{ label: string; value: number }>
  ages: Array<{ label: string; value: number }>
  genders: Array<{ label: string; value: number }>
  posts: Array<{
    id: string
    permalink: string | null
    timestamp: string
    format: 'image' | 'carousel' | 'reel'
    title: string
    source: 'manual' | 'autopilot' | null
    reach: number
    views: number
    likes: number
    comments: number
    saved: number
    shares: number
    interactions: number
  }>
  byFormat: Array<{ format: 'image' | 'carousel' | 'reel'; posts: number; avgReach: number; avgViews: number; avgInteractions: number }>
  siteVisits: number | null
}

// GET /admin/stores -- apps/api/src/admin/store-stats.ts.
export interface SourceResult<T> { configured: boolean; data: T | null; error: string | null }
export interface DailyValue { date: string; value: number }
export interface PlayStats {
  installs: number
  uninstalls: number
  activeDevices: number | null
  byDay: Array<{ date: string; installs: number; uninstalls: number }>
  byCountry: Array<{ label: string; installs: number }>
}
export interface AppStoreStats { downloads: number; updates: number; byDay: DailyValue[]; byCountry: Array<{ label: string; downloads: number }> }
export interface EarningsSource { earnings: number; impressions: number; clicks: number; byDay: DailyValue[] }
export interface EarningsStats { currency: 'USD'; admob: EarningsSource | null; adsense: EarningsSource | null; balance: number | null; payoutThreshold: number }
export interface StoresReport {
  days: number
  generatedAt: string
  play: SourceResult<PlayStats>
  appStore: SourceResult<AppStoreStats>
  earnings: SourceResult<EarningsStats>
}

// GET /admin/campaigns -- apps/api/src/admin/google-analytics.ts campaignRows.
export interface CampaignRow {
  source: string
  medium: string
  campaign: string
  paid: boolean
  sessions: number
  users: number
  engagedSessions: number
  offerClicks: number
}

export interface CampaignReport {
  days: number
  configured: boolean
  rows: CampaignRow[] | null
  error: string | null
}

export interface InstagramAutopilot {
  enabled: boolean
  slots: { target: 'feed' | 'story'; hour: number }[]
}

// GET /admin/instagram/scheduled: campaign posts and voiced Reels queued in instagram_scheduled.
export interface InstagramScheduled {
  id: string
  label: string
  target: 'feed' | 'story'
  caption: string
  status: 'scheduled' | 'published' | 'failed' | 'missed' | 'cancelled'
  publish_at: string
  published_at: string | null
  error: string | null
  has_video: boolean
}

export interface FacebookCrossPost {
  configured: boolean
  enabled: boolean
  page?: string
  error?: string
  history?: { id: string; format: string; status: 'published' | 'failed'; permalink: string | null; error: string | null; created_at: string }[]
}

export interface CardPromotionForm {
  retailerSlug: string
  kind: CardPromotionKind
  bank: string
  card: string
  percent: string
  maxDiscount: string
  minPurchase: string
  weekdays: number[]
  startsOn: string
  endsOn: string
  termsUrl: string
  note: string
}

export interface ModeratedReview {
  id: string
  productName: string
  productSlug: string | null
  rating: number
  comment: string | null
  authorName: string
  authorEmail: string
  authorBanned: boolean
  reports: number
  reasons: string[]
  hiddenAt: string | null
  hiddenReason: string | null
  createdAt: string
  lastReportAt: string | null
}

export const adminApi = {
  stores(days: number): Promise<StoresReport> {
    return apiFetch(`/admin/stores?days=${days}`)
  },
  reviewQueue(): Promise<ModeratedReview[]> {
    return apiFetch('/admin/reviews')
  },
  hideReview(id: string): Promise<{ hidden: boolean }> {
    return apiFetch(`/admin/reviews/${id}/hide`, { method: 'POST' })
  },
  unhideReview(id: string): Promise<{ hidden: boolean }> {
    return apiFetch(`/admin/reviews/${id}/unhide`, { method: 'POST' })
  },
  deleteReview(id: string): Promise<{ deleted: boolean }> {
    return apiFetch(`/admin/reviews/${id}`, { method: 'DELETE' })
  },
  banReviewAuthor(id: string, banned: boolean): Promise<{ banned: boolean }> {
    return apiFetch(`/admin/reviews/${id}/ban`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ banned }) })
  },
  cardPromotions(): Promise<CardPromotion[]> {
    return apiFetch('/admin/card-promotions')
  },
  createCardPromotion(form: CardPromotionForm): Promise<CardPromotion> {
    return apiFetch('/admin/card-promotions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
  },
  deleteCardPromotion(id: string): Promise<{ ok: true }> {
    return apiFetch(`/admin/card-promotions/${id}`, { method: 'DELETE' })
  },
  igFacebook(): Promise<FacebookCrossPost> {
    return apiFetch('/admin/instagram/facebook')
  },
  igSetFacebook(enabled: boolean): Promise<FacebookCrossPost> {
    return apiFetch('/admin/instagram/facebook', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled }) })
  },
  igAutopilot(): Promise<InstagramAutopilot> {
    return apiFetch('/admin/instagram/autopilot')
  },
  igSetAutopilot(enabled: boolean): Promise<InstagramAutopilot> {
    return apiFetch('/admin/instagram/autopilot', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled }) })
  },
  igScheduled(): Promise<InstagramScheduled[]> {
    return apiFetch('/admin/instagram/scheduled')
  },
  igCancelScheduled(id: string): Promise<{ ok: boolean }> {
    return apiFetch(`/admin/instagram/scheduled/${id}/cancel`, { method: 'POST' })
  },
  campaigns(days: number): Promise<CampaignReport> {
    return apiFetch(`/admin/campaigns?days=${days}`)
  },
  igInsights(): Promise<InstagramInsights> {
    return apiFetch('/admin/instagram/insights')
  },
  igStatus(): Promise<InstagramStatus> {
    return apiFetch('/admin/instagram/status')
  },
  igHistory(): Promise<InstagramPost[]> {
    return apiFetch('/admin/instagram/posts')
  },
  igPublish(input: { productId: string; kind: 'comparison' | 'drop'; target: 'feed' | 'story'; caption: string; imageBase64: string; force?: boolean }): Promise<{ id: string; status: string; permalink: string | null }> {
    return apiFetch('/admin/instagram/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  },
  // Own images (campaigns): published in the background; follow it in igHistory().
  igPublishCustom(input: { target: 'feed' | 'story'; caption: string; imagesBase64: string[] }): Promise<{ status: string }> {
    return apiFetch('/admin/instagram/custom', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  },
  me(): Promise<{ admin: boolean }> {
    return apiFetch('/admin/me')
  },
  mfaSetup(): Promise<{ secret: string; otpauthUrl: string }> {
    return apiFetch('/admin/mfa/setup', { method: 'POST' })
  },
  mfaEnable(code: string): Promise<{ token: string }> {
    return apiFetch('/admin/mfa/enable', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
  },
  mfaVerify(code: string): Promise<{ token: string }> {
    return apiFetch('/admin/mfa/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
  },
  logoutAll(): Promise<{ token: string }> {
    return apiFetch('/admin/mfa/logout-all', { method: 'POST' })
  },
  overview(days: number): Promise<AdminOverview> {
    return apiFetch(`/admin/overview?days=${days}`)
  },
  pushDevices(): Promise<PushDevices> {
    return apiFetch('/admin/push/devices')
  },
  broadcastPush(title: string, body: string): Promise<PushBroadcastResult> {
    return apiFetch('/admin/push/broadcast', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, body }) })
  },
  appLaunchStatus(): Promise<AnnouncementStatus> {
    return apiFetch('/admin/announcements/app-launch')
  },
  appLaunchPreview(): Promise<{ subject: string; html: string }> {
    return apiFetch('/admin/announcements/app-launch/preview')
  },
  appLaunchTest(to: string): Promise<{ sentTo: string }> {
    return apiFetch('/admin/announcements/app-launch/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to }) })
  },
  appLaunchSend(): Promise<AnnouncementRun> {
    return apiFetch('/admin/announcements/app-launch/send', { method: 'POST' })
  },
  storeLeads(): Promise<{ leads: StoreLead[] }> {
    return apiFetch('/admin/store-leads')
  },
  setStoreLeadStatus(id: string, status: StoreLeadStatus): Promise<StoreLead> {
    return apiFetch(`/admin/store-leads/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
  },
  report(slug: string, days: number): Promise<RetailerReport> {
    return apiFetch(`/admin/retailers/${encodeURIComponent(slug)}/report?days=${days}`)
  },
}
