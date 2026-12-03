import {
  AdminPopup,
  AdminUserRecord,
  BookingRecord,
  BookingStatus,
  ChatMessage,
  CityHub,
  Companion,
  IncomingCompanionRequest,
  MapConfig,
  MarketplacePublicConfig,
  NotificationConfig,
  NotificationPriority,
  NotificationTypeKey,
  PaymentConfig,
  PaymentOrderRecord,
  RefundRecord,
  RuntimeHealthDiagnostics,
  SubscriptionPlan,
  SupportTicketRecord,
  KycStatus,
  UserNotificationRecord,
  UserGender,
  UserReportRecord,
  UserRole,
  UserSession,
  WhatsAppDispatchLog,
} from '../types/sathi';

const AUTH_TOKEN_STORAGE_KEY = 'sathi_auth_token_v1';
const SIGNED_OUT_STORAGE_KEY = 'sathi_signed_out_v1';
const SESSION_CACHE_STORAGE_KEY = 'sathi_session_cache_v1';

function readStorage(key: string): string | undefined {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return undefined;
    return window.localStorage.getItem(key) || undefined;
  } catch {
    return undefined;
  }
}

function writeStorage(key: string, val?: string) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (val === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, val);
    }
  } catch {
    // ignore storage quota / privacy mode
  }
}

let memoryBearerToken: string | undefined = readStorage(AUTH_TOKEN_STORAGE_KEY);
let explicitlySignedOut = readStorage(SIGNED_OUT_STORAGE_KEY) === '1';

export function setCachedUserSession(session?: UserSession) {
  if (!session || !session.signedIn || !session.id) {
    writeStorage(SESSION_CACHE_STORAGE_KEY, undefined);
    return;
  }
  const { token: _omitToken, ...safeSnapshot } = session;
  writeStorage(SESSION_CACHE_STORAGE_KEY, JSON.stringify(safeSnapshot));
}

export function getCachedUserSession(): UserSession | undefined {
  if (explicitlySignedOut || !getAuthToken()) return undefined;
  const raw = readStorage(SESSION_CACHE_STORAGE_KEY);
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw) as UserSession;
    if (parsed && parsed.signedIn && typeof parsed.id === 'string' && parsed.id) {
      return parsed;
    }
  } catch {
    writeStorage(SESSION_CACHE_STORAGE_KEY, undefined);
  }
  return undefined;
}

export function setAuthToken(token?: string) {
  memoryBearerToken = token;
  writeStorage(AUTH_TOKEN_STORAGE_KEY, token);
  if (token) {
    explicitlySignedOut = false;
    writeStorage(SIGNED_OUT_STORAGE_KEY, undefined);
  } else {
    writeStorage(SESSION_CACHE_STORAGE_KEY, undefined);
  }
}

export function getAuthToken(): string | undefined {
  return memoryBearerToken || readStorage(AUTH_TOKEN_STORAGE_KEY);
}

export function markSignedOut() {
  memoryBearerToken = undefined;
  explicitlySignedOut = true;
  writeStorage(AUTH_TOKEN_STORAGE_KEY, undefined);
  writeStorage(SESSION_CACHE_STORAGE_KEY, undefined);
  writeStorage(SIGNED_OUT_STORAGE_KEY, '1');
}

export function wasExplicitlySignedOut(): boolean {
  return explicitlySignedOut;
}

export function getApiBaseUrl(): string {
  const configured =
    (typeof import.meta !== 'undefined' &&
      (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL) ||
    '';
  if (configured.trim()) return configured.trim().replace(/\/+$/, '');
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'capacitor:' ||
      (window.location.hostname === 'localhost' && window.location.port === ''))
  ) {
    return 'https://sathisarthi.vercel.app';
  }
  return '';
}

function resolveApiUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const base = getApiBaseUrl();
  return base ? `${base}${url.startsWith('/') ? url : `/${url}`}` : url;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveApiUrl(url), { ...options, headers });
  const rawText = await res.text().catch(() => '');
  let data: Record<string, any> = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText) as Record<string, any>;
    } catch {
      data = {};
    }
  }
  if (!res.ok) {
    const statusDefaults: Record<number, string> = {
      401: 'Authentication required. Please sign in again.',
      403: 'You do not have permission for this action.',
      404: 'Requested API endpoint or resource was not found.',
      422: 'The submitted input failed validation.',
      429: 'Too many requests. Please wait a moment and try again.',
      500: 'Server error while processing the request. Please try again shortly.',
      503: 'Database or server configuration is currently unavailable.',
    };
    const msg =
      (typeof data?.error?.message === 'string' && data.error.message) ||
      (typeof data?.message === 'string' && data.message) ||
      (typeof data?.error === 'string' && data.error) ||
      statusDefaults[res.status] ||
      `Service responded with status ${res.status}`;
    const reqSuffix = typeof data?.requestId === 'string' ? ` [Ref: ${data.requestId}]` : '';
    throw new Error(`${msg}${reqSuffix}`);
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

  getHealthDiagnostics: () => apiFetch<RuntimeHealthDiagnostics>('/api/health'),

  register: (payload: {
    name: string;
    email?: string;
    phone?: string;
    password: string;
    city: string;
    gender?: UserGender;
    age?: number;
    avatar?: string;
    address?: string;
    neighborhood?: string;
    pincode?: string;
    bio?: string;
    whatsappOptIn?: boolean;
    whatsappNumber?: string;
    ageConfirmed: true;
    platonicConfirmed: true;
  }) =>
    apiFetch<{ session: UserSession }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  registerAnonymous: (payload: {
    name?: string;
    city: string;
    gender?: UserGender;
    age?: number;
    ageConfirmed: true;
    platonicConfirmed: true;
  }) =>
    apiFetch<{ session: UserSession }>('/api/auth/anonymous', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateMyProfile: (payload: {
    displayName: string;
    legalName?: string;
    pronouns?: string;
    dob?: string;
    city: CityHub;
    state?: string;
    country?: string;
    gender: UserGender;
    age?: number | null;
    avatar: string;
    photos: string[];
    address: string;
    neighborhood: string;
    pincode: string;
    bio: string;
    profession: string;
    interests: string[];
    languages: string[];
    lookingFor: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    whatsappOptIn: boolean;
    whatsappNumber: string;
  }) =>
    apiFetch<{ session: UserSession }>('/api/account/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateMyCredentials: (payload: {
    email?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  }) =>
    apiFetch<{ session: UserSession }>('/api/account/credentials', {
      method: 'PATCH',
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
    paymentProofRef?: string;
    receiptUrl?: string;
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

  getMyCompanionProfile: () =>
    apiFetch<{ companion: Companion | null }>('/api/companion/my-profile'),

  updateMyCompanionProfile: (payload: {
    acceptingBookings?: boolean;
    availableToday?: boolean;
    weekendOnly?: boolean;
    hourlyRate?: number;
    tagline?: string;
    bio?: string;
    extendedBio?: string;
    city?: CityHub;
  }) =>
    apiFetch<{ companion: Companion }>('/api/companion/my-profile', {
      method: 'PATCH',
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

  switchPlan: (
    planKey: string,
    billingCycle: 'monthly' | 'annual',
    paymentMethod?: string,
    paymentProofRef?: string
  ) =>
    apiFetch<{ ok: boolean; planName: string; enquiriesRemaining: number; enquiriesTotal: number }>(
      '/api/subscriptions/switch',
      {
        method: 'POST',
        body: JSON.stringify({ planKey, billingCycle, paymentMethod, paymentProofRef }),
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

  forgotPassword: (email: string) =>
    apiFetch<{ ok: boolean; message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  deleteMyAccount: () => apiFetch<{ ok: boolean }>('/api/account', { method: 'DELETE' }),

  requestAccountDeletion: (identifier: string, reason = '') =>
    apiFetch<{ ok: boolean; requestId: string; message: string }>('/api/account/deletion-request', {
      method: 'POST',
      body: JSON.stringify({ identifier, reason }),
    }),

  submitPublicDeletionRequest: (payload: { email?: string; phone?: string; reason?: string }) =>
    apiFetch<{ ok: boolean; requestId: string; message: string }>('/api/account/deletion-request', {
      method: 'POST',
      body: JSON.stringify({
        identifier: (payload.email || payload.phone || '').trim(),
        reason: payload.reason || '',
      }),
    }),

  registerDeviceToken: (token: string, platform: 'android' | 'ios' | 'web' = 'android', deviceLabel = '') =>
    apiFetch<{ ok: boolean }>('/api/devices/register', {
      method: 'POST',
      body: JSON.stringify({ token, platform, deviceLabel }),
    }),

  unregisterDeviceToken: (token: string) =>
    apiFetch<{ ok: boolean }>(`/api/devices/${encodeURIComponent(token)}`, {
      method: 'DELETE',
    }),

  rescheduleBooking: (bookingId: string, dateLabel: string, startTime: string) =>
    apiFetch<{ ok: boolean; timeRange: string }>(`/api/bookings/${encodeURIComponent(bookingId)}/reschedule`, {
      method: 'POST',
      body: JSON.stringify({ dateLabel, startTime }),
    }),

  getBlocks: () => apiFetch<{ blockedUserIds: string[] }>('/api/blocks'),

  blockUser: (userId: string, reason = '') =>
    apiFetch<{ ok: boolean }>(`/api/blocks/${encodeURIComponent(userId)}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  unblockUser: (userId: string) =>
    apiFetch<{ ok: boolean }>(`/api/blocks/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    }),

  submitReport: (payload: {
    targetType: 'user' | 'companion' | 'message' | 'booking';
    targetUserId?: string;
    targetCompanionId?: string;
    targetMessageId?: string;
    reason: string;
    details?: string;
  }) =>
    apiFetch<{ report: UserReportRecord }>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createGatewayOrder: (payload: {
    productType: 'physical_meetup' | 'digital_subscription';
    bookingId?: string;
    planKey?: string;
    billingCycle?: 'monthly' | 'annual';
  }) =>
    apiFetch<{
      order: PaymentOrderRecord;
      mode: 'live' | 'sandbox';
      razorpayKeyId?: string;
      disclosure: string;
    }>('/api/payments/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyRazorpayPayment: (payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) =>
    apiFetch<{ ok: boolean; order: PaymentOrderRecord }>('/api/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminOverview: () =>
    apiFetch<{
      metrics: {
        totalUsers: number;
        totalCustomers?: number;
        suspendedUsers?: number;
        approvedCompanions: number;
        pendingCompanions: number;
        totalBookings: number;
        activeBookings?: number;
        completedBookings?: number;
        cancelledBookings?: number;
        pendingPayments?: number;
        capturedRevenueInr?: number;
        totalRefunds?: number;
        openTickets: number;
        openReports?: number;
      };
      users: AdminUserRecord[];
      companions: Companion[];
      bookings: Record<string, unknown>[];
      paymentOrders?: PaymentOrderRecord[];
      refunds?: RefundRecord[];
      reports?: UserReportRecord[];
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

  decideAdminPayment: (orderId: string, decision: 'captured' | 'failed' | 'cancelled', note: string) =>
    apiFetch<{ order: PaymentOrderRecord }>(
      `/api/admin/payments/${encodeURIComponent(orderId)}/decision`,
      {
        method: 'POST',
        body: JSON.stringify({ decision, note }),
      }
    ),

  refundAdminPayment: (orderId: string, reason: string, amountInr?: number) =>
    apiFetch<{ refund: RefundRecord; mode: string }>(
      `/api/admin/payments/${encodeURIComponent(orderId)}/refund`,
      {
        method: 'POST',
        body: JSON.stringify({ reason, amountInr }),
      }
    ),

  decideAdminReport: (
    reportId: string,
    status: 'under_review' | 'resolved' | 'dismissed',
    resolutionNote: string,
    suspendTargetUser = false
  ) =>
    apiFetch<{ report: UserReportRecord }>(
      `/api/admin/reports/${encodeURIComponent(reportId)}/decision`,
      {
        method: 'POST',
        body: JSON.stringify({ status, resolutionNote, suspendTargetUser }),
      }
    ),

  retryWhatsappLog: (logId: string) =>
    apiFetch<{ log: WhatsAppDispatchLog }>(
      `/api/admin/notifications/logs/${encodeURIComponent(logId)}/retry`,
      { method: 'POST' }
    ),

  getAdminUsers: () => apiFetch<{ users: AdminUserRecord[] }>('/api/admin/users'),

  createAdminUser: (payload: {
    displayName: string;
    email?: string;
    phone?: string;
    password?: string;
    role: UserRole;
    city: CityHub;
    gender?: UserGender;
    age?: number | null;
    avatar?: string;
    photos?: string[];
    address?: string;
    neighborhood?: string;
    pincode?: string;
    bio?: string;
    profession?: string;
    interests?: string[];
    languages?: string[];
    lookingFor?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    legalName?: string;
    pronouns?: string;
    dob?: string;
    state?: string;
    country?: string;
    kycStatus: KycStatus;
    livenessCompleted: boolean;
    planKey: string;
    enquiriesRemaining: number;
    enquiriesTotal: number;
    whatsappOptIn: boolean;
    whatsappNumber?: string;
    isAnonymous?: boolean;
  }) =>
    apiFetch<{ user: AdminUserRecord }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdminUser: (
    id: string,
    patch: {
      displayName?: string;
      email?: string;
      phone?: string;
      role?: UserRole;
      city?: CityHub;
      gender?: UserGender;
      age?: number | null;
      avatar?: string;
      photos?: string[];
      address?: string;
      neighborhood?: string;
      pincode?: string;
      bio?: string;
      profession?: string;
      interests?: string[];
      languages?: string[];
      lookingFor?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
      legalName?: string;
      pronouns?: string;
      dob?: string;
      state?: string;
      country?: string;
      restrictedBooking?: boolean;
      moderationNote?: string;
      kycStatus?: KycStatus;
      livenessCompleted?: boolean;
      planKey?: string;
      enquiriesRemaining?: number;
      enquiriesTotal?: number;
      whatsappOptIn?: boolean;
      whatsappNumber?: string;
      isDeleted?: boolean;
      newPassword?: string;
    }
  ) =>
    apiFetch<{ user: AdminUserRecord }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteAdminUser: (id: string, permanent = false) =>
    apiFetch<{ ok: boolean }>(
      `/api/admin/users/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`,
      { method: 'DELETE' }
    ),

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
      extendedBio?: string;
      activities: string[];
      interests?: string[];
      languages: string[];
      preferredVenues?: string[];
      avatar?: string;
      memberSince?: string;
      completionRate?: string;
      avgResponse?: string;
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
      extendedBio: string;
      activities: string[];
      interests: string[];
      languages: string[];
      preferredVenues: string[];
      avatar: string;
      memberSince: string;
      completionRate: string;
      avgResponse: string;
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

  // Admin Map Service Provider & Layer Controls
  getAdminMapConfig: () =>
    apiFetch<{ mapConfig: MapConfig }>('/api/admin/map-config'),

  saveAdminMapConfig: (config: Omit<MapConfig, 'updatedAt'>) =>
    apiFetch<{ mapConfig: MapConfig }>('/api/admin/map-config', {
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
    targetAudience: 'all' | 'customers' | 'companions' | 'city' | 'direct' | 'selected';
    targetCity?: CityHub;
    targetUserIds?: string[];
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
