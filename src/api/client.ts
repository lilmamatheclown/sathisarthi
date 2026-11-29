import {
  BookingRecord,
  BookingStatus,
  ChatMessage,
  Companion,
  IncomingCompanionRequest,
  SubscriptionPlan,
  SupportTicketRecord,
  UserSession,
} from '../types/sathi';

let memoryBearerToken: string | undefined;

export function setAuthToken(token?: string) {
  memoryBearerToken = token;
}

export function getAuthToken(): string | undefined {
  return memoryBearerToken;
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
    apiFetch<{ adminConfigured: boolean; source: 'env' | 'claimed' | 'unclaimed' }>(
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
};
