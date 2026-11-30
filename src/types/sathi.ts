export type AppRoute =
  | 'home'
  | 'explore'
  | 'city'
  | 'activity'
  | 'profile'
  | 'checkout'
  | 'operations'
  | 'onboarding'
  | 'pricing'
  | 'how-it-works'
  | 'safety-support'
  | 'faq'
  | 'blog'
  | 'legal'
  | 'admin'
  | 'review';

export type LegalDocKey =
  | 'privacy'
  | 'terms'
  | 'community-guidelines'
  | 'cancellation-refund-policy';

export type OperationsSubTab =
  | 'live-meetups'
  | 'saved-profiles'
  | 'companion-dashboard'
  | 'safety-chat'
  | 'verification'
  | 'notifications';

export type AdminSubTab =
  | 'moderation'
  | 'companions'
  | 'payments'
  | 'popups'
  | 'plans'
  | 'notifications'
  | 'reports'
  | 'audit';

export type UserRole = 'customer' | 'companion' | 'moderator' | 'admin';

export type CompanionListingStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'changes_requested'
  | 'suspended';

export type BookingStatus =
  | 'requested'
  | 'live'
  | 'upcoming'
  | 'past'
  | 'cancelled'
  | 'declined';

export type CityHub =
  | 'Jaipur'
  | 'Delhi NCR'
  | 'Bengaluru'
  | 'Mumbai'
  | 'Pune'
  | 'Ahmedabad';

export interface PublicVenue {
  id: string;
  name: string;
  area: string;
  city: CityHub;
  description: string;
  image: string;
  imageAlt: string;
  safetyNote: string;
  coordinates: string;
}

export interface CompanionActivity {
  id: string;
  title: string;
  category: string;
  icon: string;
  badge?: string;
  description: string;
  duration: string;
  pace: string;
}

export interface CompanionReview {
  id: string;
  author: string;
  initials: string;
  rating: number;
  date: string;
  comment: string;
  activity: string;
  duration: string;
}

export interface AvailabilitySlot {
  slotLabel: string;
  days: {
    day: string;
    dateLabel: string;
    status: 'available' | 'booked' | 'off';
    startTime: string;
  }[];
}

export interface Companion {
  id: string;
  slug: string;
  ownerUserId?: string;
  status: CompanionListingStatus;
  isDemo: boolean;
  isSponsored?: boolean;
  acceptingBookings?: boolean;
  name: string;
  age: number;
  tagline: string;
  city: CityHub;
  neighborhood: string;
  neighborhoodKey: string;
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  minHours: number;
  vettingTier: 1 | 2 | 3 | 4;
  verificationLabel: string;
  languages: string[];
  bio: string;
  extendedBio: string;
  interests: string[];
  activities: string[];
  activityCategories: string[];
  preferredVenues: string[];
  avatar: string;
  avatarAlt: string;
  availableToday: boolean;
  weekendOnly: boolean;
  memberSince: string;
  completionRate: string;
  avgResponse: string;
  publicSpots: PublicVenue[];
  permittedActivities: CompanionActivity[];
  reviews: CompanionReview[];
  availabilityMatrix: AvailabilitySlot[];
}

export interface BookingDraft {
  companion: Companion;
  activityTitle: string;
  date: string;
  durationHours: number;
  startTime: string;
  venueName: string;
  baseFee: number;
  platformFee: number;
  gstFee: number;
  totalEscrow: number;
}

export interface BookingRecord {
  id: string;
  customerId?: string;
  companionId: string;
  companionName: string;
  companionRole: string;
  companionAvatar: string;
  companionRating: number;
  companionWalks: number;
  activityTitle: string;
  venueName: string;
  venueArea: string;
  dateLabel: string;
  timeRange: string;
  durationHours: number;
  escrowAmount: number;
  paymentMethod?: string;
  paymentStatus?: 'pending' | 'authorized_test' | 'settled' | 'refunded';
  status: BookingStatus;
  remainingMinutes?: number;
  coordinates?: string;
  reviewed?: boolean;
}

export interface ChatMessage {
  id: string;
  bookingId?: string;
  sender: 'companion' | 'user' | 'system';
  text: string;
  time: string;
  status?: 'sent' | 'read';
  landmarkImage?: string;
  landmarkLabel?: string;
  systemTitle?: string;
}

export interface IncomingCompanionRequest {
  id: string;
  clientName: string;
  clientAvatar: string;
  verificationNote: string;
  escrowAmount: number;
  activityTitle: string;
  dateTimeLabel: string;
  durationLabel: string;
  venueName: string;
  clientNote: string;
  status: 'pending' | 'accepted' | 'reschedule_sent';
}

export interface SubscriptionPlan {
  key: string;
  name: string;
  audience: 'customer' | 'companion';
  monthlyPriceInr: number;
  annualPriceInr: number;
  badge: string;
  highlighted: boolean;
  enquiriesLimit: number;
  features: string[];
  active: boolean;
  description?: string;
  commissionNote?: string;
  sortOrder?: number;
}

export interface SupportTicketRecord {
  id: string;
  category: string;
  bookingRef?: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved';
  createdAt: string;
}

export interface AdminAuditLog {
  id: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string;
  createdAt: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedAt: string;
  summary: string;
  body: string[];
}

export interface PaymentConfig {
  upiEnabled: boolean;
  qrEnabled: boolean;
  cardEnabled: boolean;
  netbankingEnabled: boolean;
  bankTransferEnabled: boolean;
  payAtVenueEnabled: boolean;
  planPaymentsEnabled: boolean;
  upiMerchantId: string;
  upiMerchantName: string;
  qrImageUrl: string;
  qrCaption: string;
  bankAccountDetails: string;
  paymentInstructions: string;
  escrowBannerText: string;
  platformFeeInr: number;
  gstPercent: number;
  minBookingHours: number;
  requirePaymentProofRef: boolean;
  updatedAt?: string;
}

export type PopupType = 'announcement' | 'promo' | 'safety_alert' | 'event' | 'payment_notice';
export type PopupThemeTone = 'terracotta' | 'teal' | 'obsidian' | 'amber' | 'glass';
export type PopupLayout = 'center_modal' | 'bottom_sheet' | 'top_banner' | 'corner_toast';
export type PopupAudience = 'all' | 'guests' | 'signed_in' | 'customers' | 'companions';
export type PopupTriggerMode = 'immediate' | 'delay' | 'exit_intent' | 'scroll_50';
export type PopupFrequency = 'every_visit' | 'once_per_session' | 'once_per_day' | 'once_ever';
export type PopupCtaAction = 'route' | 'external_url' | 'open_auth' | 'whatsapp' | 'dismiss';

export interface AdminPopup {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  badgeText: string;
  popupType: PopupType;
  themeTone: PopupThemeTone;
  layout: PopupLayout;
  imageUrl: string;
  promoCode?: string;
  accentColor?: string;
  maxWidth?: 'sm' | 'md' | 'lg';
  showBackdrop?: boolean;
  ctaLabel: string;
  ctaActionType: PopupCtaAction;
  ctaTarget: string;
  secondaryCtaLabel: string;
  targetRoutes: string[];
  targetCity: CityHub | 'All';
  targetAudience: PopupAudience;
  triggerMode: PopupTriggerMode;
  delaySeconds: number;
  frequency: PopupFrequency;
  dismissible: boolean;
  priority: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BuiltinNotificationTypeKey =
  | 'booking_confirmed'
  | 'booking_cancelled'
  | 'meetup_live_checkin'
  | 'sos_safety_alert'
  | 'companion_moderation'
  | 'admin_broadcast'
  | 'payment_qr_update'
  | 'plan_upgraded';

export type NotificationTypeKey = BuiltinNotificationTypeKey | (string & {});

export type NotificationPriority = 'normal' | 'important' | 'urgent';

export interface NotificationRule {
  type: NotificationTypeKey;
  label: string;
  description: string;
  enabled: boolean;
  inAppEnabled: boolean;
  whatsappEnabled: boolean;
  priority: NotificationPriority;
  titleTemplate: string;
  bodyTemplate: string;
  ctaLabel?: string;
  ctaRoute?: string;
  isCustom?: boolean;
}

export interface NotificationConfig {
  whatsappEnabled: boolean;
  whatsappProvider: 'click_to_whatsapp' | 'webhook' | 'cloud_api';
  whatsappBusinessNumber: string;
  whatsappWebhookUrl: string;
  whatsappWebhookAuth?: string;
  whatsappDefaultCountryCode: string;
  rules: NotificationRule[];
  updatedAt?: string;
}

export interface UserNotificationRecord {
  id: string;
  userId: string;
  type: NotificationTypeKey;
  title: string;
  body: string;
  priority: NotificationPriority;
  ctaLabel?: string;
  ctaRoute?: string;
  read: boolean;
  whatsappStatus: 'sent_cloud_api' | 'sent_webhook' | 'queued_wa_link' | 'disabled' | 'skipped_opt_out';
  whatsappLink?: string;
  createdAt: string;
}

export interface WhatsAppDispatchLog {
  id: string;
  notificationId?: string;
  recipientPhone: string;
  recipientName: string;
  type: NotificationTypeKey;
  messageText: string;
  status: string;
  provider: string;
  detail: string;
  whatsappLink?: string;
  createdAt: string;
}

export interface MarketplacePublicConfig {
  version: string;
  paymentConfig: PaymentConfig;
  activePopups: AdminPopup[];
  whatsappBusinessNumber: string;
  whatsappAlertsEnabled: boolean;
}

export interface UserSession {
  id: string;
  signedIn: boolean;
  role: UserRole;
  name: string;
  phone: string;
  email: string;
  city: CityHub;
  kycStatus: 'KYC Verified' | 'Liveness Pending';
  planName: string;
  enquiriesRemaining: number;
  enquiriesTotal: number;
  livenessCompleted: boolean;
  savedCompanionIds: string[];
  whatsappOptIn?: boolean;
  whatsappNumber?: string;
  token?: string;
}
