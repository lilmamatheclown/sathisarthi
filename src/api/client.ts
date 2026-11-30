import {
  AdminPopup,
  BookingRecord,
  BookingStatus,
  ChatMessage,
  CityHub,
  Companion,
  IncomingCompanionRequest,
  MarketplacePublicConfig,
  NotificationConfig,
  NotificationPriority,
  NotificationTypeKey,
  PaymentConfig,
  SubscriptionPlan,
  SupportTicketRecord,
  UserNotificationRecord,
  UserSession,
  WhatsAppDispatchLog,
} from '../types/sathi';

let memoryBearerToken: string | undefined;
let explicitlySignedOut = false;

export function setAuthToken(token?: string) {
  memoryBearerToken = token;
  if (token) {
    explicitlySignedOut = false;
  }
}

export function getAuthToken(): string | undefined {
  return memoryBearerToken;
}

export function markSignedOut() {
  memoryBearerToken = undefined;
  explicitlySignedOut = true;
}

export function wasExplicitlySignedOut(): boolean {
  return explicitlySignedOut;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (memoryBearerToken) {
    headers.Authorization = `Bearer ${memoryBearerToken}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const sathiApi = {
  getCompanions: () => apiFetch<{ companions: Companion[] }>('/api/companions'),
  getPlans: () => apiFetch<{ plans: SubscriptionPlan[] }>('/api/plans'),
  getPublicMarketplaceConfig: () =>
    apiFetch<MarketplacePublicConfig>('/api/public/marketplace-config'),
  getMe: () => apiFetch<{ session: UserSession | null }>('/api/auth/me'),

  getNotifications: () =>
    apiFetch<{
      notifications: UserNotificationRecord[];
      unreadCount: number;
      whatsappOptIn: boolean;
      whatsappNumber: string;
    }>('/api/notifications'),

  markNotificationRead: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: 'POST',
    }),

  markAllNotificationsRead: () =>
    apiFetch<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' }),

  updateNotificationPreferences: (whatsappOptIn: boolean, whatsappNumber?: string) =>
    apiFetch<{ ok: boolean; whatsappOptIn: boolean; whatsappNumber: string }>(
      '/api/account/notification-preferences',
      {
        method: 'PATCH',
        body: JSON.stringify({ whatsappOptIn, whatsappNumber }),
      }
    ),

  switchDemoSession: (preset: 'customer' | 'companion') =>
    apiFetch<{ session: UserSession }>('/api/auth/demo-session', {
      method: 'POST',
      body: JSON.stringify({ preset }),
    }),

  register: (payload: {
    name: string;
    email?: string;
    phone?: string;
    password: string;
    city: string;
    ageConfirmed: true;
    platonicConfirmed: true;
  }) =>
    apiFetch<{ session: UserSession }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  exchangeSupabaseSession: (payload: {
    accessToken: string;
    displayName?: string;
    city?: string;
  }) =>
    apiFetch<{ session: UserSession }>('/api/auth/supabase-session', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (identifier: string, password: string) =>
    apiFetch<{ session: UserSession }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),

  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getAdminStatus: () =>
    apiFetch<{ adminConfigured: boolean; source: 'env' | 'claimed' | 'unclaimed'; storageReady?: boolean }>(
      '/api/auth/admin-status'
    ),

  claimAdmin: (email: string, password: string) =>
    apiFetch<{ session: UserSession }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  loginAdmin: (passcode: string, email?: string) =>
    apiFetch<{ session: UserSession }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode, email }),
    }),

  getBookings: () => apiFetch<{ bookings: BookingRecord[] }>('/api/bookings'),

  createBooking: (payload: {
    companionId: string;
    activityTitle: string;
    dateLabel: string;
    startTime: string;
    durationHours: number;
    venueName: string;
    paymentMethod: string;
    platonicConsent: true;
    publicVenueConsent: true;
    idempotencyKey?: string;
  }) =>
    apiFetch<{ booking: BookingRecord; paymentDisclosure: string }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  transitionBooking: (bookingId: string, nextStatus: BookingStatus) =>
    apiFetch<{ ok: boolean; status: BookingStatus }>(
      `/api/bookings/${encodeURIComponent(bookingId)}/transition`,
      {
        method: 'POST',
        body: JSON.stringify({ nextStatus }),
      }
    ),

  toggleSaveCompanion: (companionId: string) =>
    apiFetch<{ savedCompanionIds: string[] }>(
      `/api/saved/${encodeURIComponent(companionId)}`,
      { method: 'POST' }
    ),

  submitCompanionApplication: (payload: {
    name: string;
    age: number;
    tagline: string;
    city: string;
    neighborhood: string;
    hourlyRate: number;
    bio: string;
    activities: string[];
    languages: string[];
    availableToday: boolean;
    zeroRomanceOath: true;
    publicVenuesOath: true;
  }) =>
    apiFetch<{ companion: Companion }>('/api/companions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMessages: () => apiFetch<{ messages: ChatMessage[] }>('/api/messages'),

  sendMessage: (bookingId: string, text: string) =>
    apiFetch<{ message: ChatMessage }>('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ bookingId, text }),
    }),

  submitReview: (payload: {
    bookingId: string;
    rating: number;
    tags: string[];
    comment: string;
    boundaryFlagged: boolean;
  }) =>
    apiFetch<{ ok: boolean; reviewId: string }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  completeLiveness: () =>
    apiFetch<{ ok: boolean }>('/api/verification/liveness', { method: 'POST' }),

  getIncomingRequest: () =>
    apiFetch<{ incomingRequest: IncomingCompanionRequest | null }>('/api/companion/incoming'),

  decideIncomingRequest: (id: string, status: IncomingCompanionRequest['status']) =>
    apiFetch<{ ok: boolean }>(`/api/companion/incoming/${encodeURIComponent(id)}/decision`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  switchPlan: (planKey: string, billingCycle: 'monthly' | 'annual') =>
    apiFetch<{ ok: boolean; planName: string; enquiriesRemaining: number; enquiriesTotal: number }>(
      '/api/subscriptions/switch',
      {
        method: 'POST',
        body: JSON.stringify({ planKey, billingCycle }),
      }
    ),

  createTicket: (payload: {
    category: string;
    bookingRef?: string;
    description: string;
  }) =>
    apiFetch<{ ticket: SupportTicketRecord }>('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  exportMyData: () => apiFetch<Record<string, unknown>>('/api/account/export'),

  getAdminOverview: () =>
    apiFetch<{
      metrics: {
        totalUsers: number;
        approvedCompanions: number;
        pendingCompanions: number;
        totalBookings: number;
        openTickets: number;
      };
      companions: Companion[];
      bookings: Record<string, unknown>[];
      tickets: SupportTicketRecord[];
      auditLogs: {
        id: string;
        actorName: string;
        action: string;
        targetType: string;
        targetId: string;
        reason: string;
        createdAt: string;
      }[];
    }>('/api/admin/overview'),

  moderateCompanion: (
    id: string,
    status: 'approved' | 'changes_requested' | 'suspended',
    reason: string
  ) =>
    apiFetch<{ ok: boolean }>(`/api/admin/companions/${encodeURIComponent(id)}/decision`, {
      method: 'POST',
      body: JSON.stringify({ status, reason }),
    }),

  resolveTicket: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/admin/tickets/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
    }),

  // Admin Multi-Companion Profiles CRUD
  createAdminCompanions: (
    profiles: {
      name: string;
      age: number;
      tagline: string;
      city: CityHub;
      neighborhood: string;
      hourlyRate: number;
      minHours: number;
      vettingTier: number;
      verificationLabel?: string;
      bio: string;
      activities: string[];
      languages: string[];
      avatar?: string;
      status: Companion['status'];
      isSponsored: boolean;
      acceptingBookings: boolean;
      availableToday: boolean;
      weekendOnly: boolean;
    }[]
  ) =>
    apiFetch<{ companions: Companion[] }>('/api/admin/companions', {
      method: 'POST',
      body: JSON.stringify({ profiles }),
    }),

  updateAdminCompanion: (
    id: string,
    patch: Partial<{
      name: string;
      age: number;
      tagline: string;
      city: CityHub;
      neighborhood: string;
      hourlyRate: number;
      minHours: number;
      vettingTier: number;
      verificationLabel: string;
      bio: string;
      activities: string[];
      languages: string[];
      avatar: string;
      status: Companion['status'];
      isSponsored: boolean;
      acceptingBookings: boolean;
      availableToday: boolean;
      weekendOnly: boolean;
    }>
  ) =>
    apiFetch<{ ok: boolean }>(`/api/admin/companions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteAdminCompanion: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/admin/companions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Admin Payment QR & Checkout Options
  getAdminPaymentConfig: () =>
    apiFetch<{ paymentConfig: PaymentConfig }>('/api/admin/payment-config'),

  saveAdminPaymentConfig: (
    config: Omit<PaymentConfig, 'updatedAt'> & { notifyUsers?: boolean }
  ) =>
    apiFetch<{ paymentConfig: PaymentConfig }>('/api/admin/payment-config', {
      method: 'PUT',
      body: JSON.stringify(config),
    }),

  // Admin Custom Popups Studio
  getAdminPopups: () => apiFetch<{ popups: AdminPopup[] }>('/api/admin/popups'),

  createAdminPopup: (
    popup: Omit<AdminPopup, 'id' | 'createdAt' | 'updatedAt'>
  ) =>
    apiFetch<{ popup: AdminPopup }>('/api/admin/popups', {
      method: 'POST',
      body: JSON.stringify(popup),
    }),

  updateAdminPopup: (
    id: string,
    patch: Partial<Omit<AdminPopup, 'id' | 'createdAt' | 'updatedAt'>>
  ) =>
    apiFetch<{ popup: AdminPopup }>(`/api/admin/popups/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteAdminPopup: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/admin/popups/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Admin Package Pricing Plans CRUD
  getAdminPlans: () => apiFetch<{ plans: SubscriptionPlan[] }>('/api/admin/plans'),

  upsertAdminPlan: (plan: Omit<SubscriptionPlan, 'key'> & { key?: string }) =>
    apiFetch<{ plan: SubscriptionPlan }>(
      plan.key ? `/api/admin/plans/${encodeURIComponent(plan.key)}` : '/api/admin/plans',
      {
        method: plan.key ? 'PATCH' : 'POST',
        body: JSON.stringify(plan),
      }
    ),

  deleteAdminPlan: (key: string) =>
    apiFetch<{ ok: boolean }>(`/api/admin/plans/${encodeURIComponent(key)}`, {
      method: 'DELETE',
    }),

  // Admin Notification & WhatsApp Control Center
  getAdminNotificationsCenter: () =>
    apiFetch<{
      config: NotificationConfig;
      dispatchLogs: WhatsAppDispatchLog[];
      whatsappCloudConfigured: boolean;
    }>('/api/admin/notifications-center'),

  saveAdminNotificationConfig: (config: Omit<NotificationConfig, 'updatedAt'>) =>
    apiFetch<{ config: NotificationConfig }>('/api/admin/notification-config', {
      method: 'PUT',
      body: JSON.stringify(config),
    }),

  broadcastAdminNotification: (payload: {
    type: NotificationTypeKey;
    title: string;
    body: string;
    priority: NotificationPriority;
    targetAudience: 'all' | 'customers' | 'companions' | 'city' | 'direct';
    targetCity?: CityHub;
    directPhoneOrEmail?: string;
    ctaLabel?: string;
    ctaRoute?: string;
    sendInApp: boolean;
    sendWhatsapp: boolean;
  }) =>
    apiFetch<{
      deliveredInApp: number;
      whatsappDispatched: number;
      logs: WhatsAppDispatchLog[];
    }>('/api/admin/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
