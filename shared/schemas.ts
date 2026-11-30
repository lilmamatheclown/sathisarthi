import { z } from 'zod';

export const CityHubEnum = z.enum([
  'Jaipur',
  'Delhi NCR',
  'Bengaluru',
  'Mumbai',
  'Pune',
  'Ahmedabad',
]);

export const RegisterSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().email().max(120).optional().or(z.literal('')),
    phone: z.string().trim().min(8).max(20).optional().or(z.literal('')),
    password: z.string().min(6).max(100),
    city: CityHubEnum.default('Jaipur'),
    ageConfirmed: z.literal(true),
    platonicConfirmed: z.literal(true),
  })
  .refine((data) => Boolean((data.email && data.email.length > 0) || (data.phone && data.phone.length >= 8)), {
    message: 'Please provide an email address or a valid mobile number.',
    path: ['email'],
  });

export const LoginSchema = z.object({
  identifier: z.string().trim().min(3).max(120),
  password: z.string().min(4).max(100),
});

export const SupabaseSessionSchema = z.object({
  accessToken: z.string().trim().min(10),
  displayName: z.string().trim().min(2).max(60).optional(),
  city: CityHubEnum.optional(),
  ageConfirmed: z.literal(true).optional(),
  platonicConfirmed: z.literal(true).optional(),
});

export const CreateBookingSchema = z.object({
  companionId: z.string().trim().min(1).max(80),
  activityTitle: z.string().trim().min(2).max(120),
  dateLabel: z.string().trim().min(3).max(60),
  startTime: z.string().trim().min(3).max(30),
  durationHours: z.number().min(1).max(12),
  venueName: z.string().trim().min(2).max(140),
  paymentMethod: z.string().trim().min(2).max(120),
  paymentProofRef: z.string().trim().max(80).optional(),
  platonicConsent: z.literal(true),
  publicVenueConsent: z.literal(true),
  idempotencyKey: z.string().trim().min(4).max(100).optional(),
});

export const CreateCompanionSchema = z.object({
  name: z.string().trim().min(2).max(60),
  age: z.number().int().min(18).max(80),
  tagline: z.string().trim().min(4).max(120),
  city: CityHubEnum,
  neighborhood: z.string().trim().min(2).max(100),
  hourlyRate: z.number().int().min(500).max(5000),
  bio: z.string().trim().min(15).max(1000),
  activities: z.array(z.string().trim().min(2).max(60)).min(1).max(8),
  languages: z.array(z.string().trim().min(2).max(30)).min(1).max(6).default(['English', 'Hindi']),
  availableToday: z.boolean().default(true),
  zeroRomanceOath: z.literal(true),
  publicVenuesOath: z.literal(true),
});

export const SendMessageSchema = z.object({
  bookingId: z.string().trim().min(2).max(60).default('STH-JP-8842'),
  text: z.string().trim().min(1).max(600),
});

export const CreateReviewSchema = z.object({
  bookingId: z.string().trim().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.string().trim().max(40)).max(8).default([]),
  comment: z.string().trim().min(3).max(300),
  boundaryFlagged: z.boolean().default(false),
});

export const CreateTicketSchema = z.object({
  category: z.string().trim().min(3).max(80),
  bookingRef: z.string().trim().max(60).optional(),
  description: z.string().trim().min(5).max(1000),
});

export const AdminModerationDecisionSchema = z.object({
  status: z.enum(['approved', 'changes_requested', 'suspended']),
  reason: z.string().trim().min(3).max(300),
});

export const SubscribePlanSchema = z.object({
  planKey: z.string().trim().min(2).max(60),
  billingCycle: z.enum(['monthly', 'annual']).default('monthly'),
  paymentMethod: z.string().trim().max(120).optional(),
  paymentProofRef: z.string().trim().max(80).optional(),
});

export const AdminCompanionProfileInputSchema = z.object({
  name: z.string().trim().min(2).max(60),
  age: z.number().int().min(18).max(80),
  tagline: z.string().trim().min(4).max(120),
  city: CityHubEnum,
  neighborhood: z.string().trim().min(2).max(100),
  hourlyRate: z.number().int().min(500).max(5000),
  minHours: z.number().int().min(1).max(8).default(2),
  vettingTier: z.number().int().min(1).max(4).default(3),
  verificationLabel: z.string().trim().min(3).max(80).optional(),
  bio: z.string().trim().min(15).max(2000),
  extendedBio: z.string().trim().max(3000).optional(),
  activities: z.array(z.string().trim().min(2).max(60)).min(1).max(10),
  interests: z.array(z.string().trim().min(2).max(80)).max(12).optional(),
  languages: z.array(z.string().trim().min(2).max(30)).min(1).max(8).default(['English', 'Hindi']),
  preferredVenues: z.array(z.string().trim().min(2).max(100)).max(8).optional(),
  avatar: z.string().trim().max(250000).optional(),
  memberSince: z.string().trim().max(40).optional(),
  completionRate: z.string().trim().max(40).optional(),
  avgResponse: z.string().trim().max(40).optional(),
  status: z.enum(['draft', 'pending_review', 'approved', 'changes_requested', 'suspended']).default('approved'),
  isSponsored: z.boolean().default(false),
  acceptingBookings: z.boolean().default(true),
  availableToday: z.boolean().default(true),
  weekendOnly: z.boolean().default(false),
});

export const AdminBatchCompanionsSchema = z.object({
  profiles: z.array(AdminCompanionProfileInputSchema).min(1).max(50),
});

export const PaymentConfigSchema = z
  .object({
    upiEnabled: z.boolean(),
    qrEnabled: z.boolean(),
    cardEnabled: z.boolean(),
    netbankingEnabled: z.boolean(),
    bankTransferEnabled: z.boolean().default(false),
    payAtVenueEnabled: z.boolean().default(false),
    planPaymentsEnabled: z.boolean().default(true),
    upiMerchantId: z.string().trim().min(3).max(100),
    upiMerchantName: z.string().trim().min(2).max(100),
    qrImageUrl: z.string().trim().max(250000).default(''),
    qrCaption: z.string().trim().max(200).default('Scan with any UPI app'),
    bankAccountDetails: z.string().trim().max(500).default(''),
    paymentInstructions: z.string().trim().max(600).default(''),
    escrowBannerText: z.string().trim().max(500).default(''),
    platformFeeInr: z.number().int().min(0).max(2000),
    gstPercent: z.number().min(0).max(28),
    minBookingHours: z.number().int().min(1).max(6),
    requirePaymentProofRef: z.boolean().default(false),
    notifyUsers: z.boolean().optional(),
  })
  .refine(
    (d) =>
      d.upiEnabled ||
      d.qrEnabled ||
      d.cardEnabled ||
      d.netbankingEnabled ||
      d.bankTransferEnabled ||
      d.payAtVenueEnabled,
    {
      message: 'Enable at least one payment option so users can complete checkout.',
      path: ['qrEnabled'],
    }
  );

export const AdminPopupSchema = z.object({
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(180).default(''),
  body: z.string().trim().min(4).max(1000),
  badgeText: z.string().trim().max(40).default('Update'),
  popupType: z.enum(['announcement', 'promo', 'safety_alert', 'event', 'payment_notice']).default('announcement'),
  themeTone: z.enum(['terracotta', 'teal', 'obsidian', 'amber', 'glass']).default('terracotta'),
  layout: z.enum(['center_modal', 'bottom_sheet', 'top_banner', 'corner_toast']).default('center_modal'),
  imageUrl: z.string().trim().max(250000).default(''),
  promoCode: z.string().trim().max(40).optional().default(''),
  accentColor: z.string().trim().max(24).optional().default(''),
  maxWidth: z.enum(['sm', 'md', 'lg']).optional().default('md'),
  showBackdrop: z.boolean().optional().default(true),
  ctaLabel: z.string().trim().max(60).default('Explore Now'),
  ctaActionType: z.enum(['route', 'external_url', 'open_auth', 'whatsapp', 'dismiss']).default('route'),
  ctaTarget: z.string().trim().max(500).default('/companions'),
  secondaryCtaLabel: z.string().trim().max(60).default('Dismiss'),
  targetRoutes: z.array(z.string().trim().max(40)).min(1).default(['all']),
  targetCity: z.enum(['All', 'Jaipur', 'Delhi NCR', 'Bengaluru', 'Mumbai', 'Pune', 'Ahmedabad']).default('All'),
  targetAudience: z.enum(['all', 'guests', 'signed_in', 'customers', 'companions']).default('all'),
  triggerMode: z.enum(['immediate', 'delay', 'exit_intent', 'scroll_50']).default('immediate'),
  delaySeconds: z.number().int().min(0).max(60).default(0),
  frequency: z.enum(['every_visit', 'once_per_session', 'once_per_day', 'once_ever']).default('once_per_session'),
  dismissible: z.boolean().default(true),
  priority: z.number().int().min(0).max(100).default(10),
  startsAt: z.string().trim().max(60).default(''),
  endsAt: z.string().trim().max(60).default(''),
  isActive: z.boolean().default(true),
});

export const SubscriptionPlanAdminSchema = z.object({
  key: z.string().trim().min(2).max(60).optional(),
  name: z.string().trim().min(2).max(80),
  audience: z.enum(['customer', 'companion']),
  monthlyPriceInr: z.number().int().min(0).max(50000),
  annualPriceInr: z.number().int().min(0).max(500000),
  badge: z.string().trim().min(1).max(40).default('Standard'),
  highlighted: z.boolean().default(false),
  enquiriesLimit: z.number().int().min(1).max(10000),
  features: z.array(z.string().trim().min(2).max(160)).min(1).max(12),
  active: z.boolean().default(true),
  description: z.string().trim().max(240).optional(),
  commissionNote: z.string().trim().max(120).optional(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

export const NotificationTypeEnum = z
  .string()
  .trim()
  .min(2)
  .max(60)
  .regex(/^[a-z0-9_]+$/, 'Notification type key must contain lowercase letters, numbers, or underscores.');

export const NotificationRuleSchema = z.object({
  type: NotificationTypeEnum,
  label: z.string().trim().min(2).max(100),
  description: z.string().trim().max(240).default(''),
  enabled: z.boolean(),
  inAppEnabled: z.boolean(),
  whatsappEnabled: z.boolean(),
  priority: z.enum(['normal', 'important', 'urgent']).default('normal'),
  titleTemplate: z.string().trim().min(2).max(160),
  bodyTemplate: z.string().trim().min(4).max(600),
  ctaLabel: z.string().trim().max(50).optional(),
  ctaRoute: z.string().trim().max(120).optional(),
  isCustom: z.boolean().optional(),
});

export const NotificationConfigSchema = z.object({
  whatsappEnabled: z.boolean(),
  whatsappProvider: z.enum(['click_to_whatsapp', 'webhook', 'cloud_api']),
  whatsappBusinessNumber: z.string().trim().min(6).max(25),
  whatsappWebhookUrl: z.string().trim().max(500).default(''),
  whatsappWebhookAuth: z.string().trim().max(300).optional().default(''),
  whatsappDefaultCountryCode: z.string().trim().min(1).max(6).default('+91'),
  rules: z.array(NotificationRuleSchema).min(1),
});

export const AdminBroadcastNotificationSchema = z.object({
  type: NotificationTypeEnum.default('admin_broadcast'),
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(4).max(600),
  priority: z.enum(['normal', 'important', 'urgent']).default('important'),
  targetAudience: z.enum(['all', 'customers', 'companions', 'city', 'direct', 'selected']).default('all'),
  targetCity: CityHubEnum.optional(),
  targetUserIds: z.array(z.string().trim().min(1).max(80)).max(200).optional(),
  directPhoneOrEmail: z.string().trim().max(120).optional(),
  ctaLabel: z.string().trim().max(50).optional(),
  ctaRoute: z.string().trim().max(120).optional(),
  sendInApp: z.boolean().default(true),
  sendWhatsapp: z.boolean().default(true),
});

export const UserNotificationPrefSchema = z.object({
  whatsappOptIn: z.boolean(),
  whatsappNumber: z.string().trim().min(8).max(25).optional(),
});

