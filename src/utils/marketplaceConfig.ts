import {
  AdminPopup,
  AppRoute,
  CityHub,
  NotificationConfig,
  NotificationRule,
  PaymentConfig,
  UserSession,
} from '../types/sathi';

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  upiEnabled: true,
  qrEnabled: true,
  cardEnabled: true,
  netbankingEnabled: true,
  bankTransferEnabled: false,
  payAtVenueEnabled: false,
  planPaymentsEnabled: true,
  upiMerchantId: 'sathi.escrow@icici',
  upiMerchantName: 'Sathi Technologies Pvt Ltd',
  qrImageUrl: '',
  qrCaption: 'Scan with Google Pay, PhonePe, Paytm, or BHIM UPI',
  bankAccountDetails: 'A/C Name: Sathi Technologies Pvt Ltd • Bank: ICICI Bank • A/C: 010405009912 • IFSC: ICIC0000104',
  paymentInstructions:
    'Verify the payee name before authorizing. Funds stay protected in Sathi nodal escrow until both parties verify meetup departure.',
  escrowBannerText:
    'Booking totals are calculated authoritatively on the server. Authorized escrow releases only after mutual public-venue verification.',
  platformFeeInr: 150,
  gstPercent: 18,
  minBookingHours: 2,
  requirePaymentProofRef: false,
};

export const DEFAULT_NOTIFICATION_RULES: NotificationRule[] = [
  {
    type: 'booking_confirmed',
    label: 'Booking Confirmed & Escrow Locked',
    description: 'Sent when a user authorizes a platonic meetup booking.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'important',
    titleTemplate: 'Booking {{bookingId}} Confirmed',
    bodyTemplate:
      'Namaste {{userName}}, your platonic meetup with {{companionName}} at {{venueName}} ({{dateLabel}} {{startTime}}) is confirmed for ₹{{amount}}.',
  },
  {
    type: 'booking_cancelled',
    label: 'Booking Cancelled & Refund Initiated',
    description: 'Sent when a scheduled booking is cancelled cleanly.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'normal',
    titleTemplate: 'Booking {{bookingId}} Cancelled',
    bodyTemplate:
      'Booking {{bookingId}} has been cancelled. Escrow refund of ₹{{amount}} has been initiated to your original payment mode.',
  },
  {
    type: 'meetup_live_checkin',
    label: 'Meetup Check-In & Departure Verified',
    description: 'Sent on live geofence check-in or mutual departure completion.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'important',
    titleTemplate: 'Meetup Departure Verified ({{bookingId}})',
    bodyTemplate:
      'Your public-venue departure with {{companionName}} is verified. Share your post-meetup rating inside Sathi.',
  },
  {
    type: 'sos_safety_alert',
    label: 'SOS & Trust Desk Escalation',
    description: 'Urgent safety escalation or grievance ticket status update.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'urgent',
    titleTemplate: 'Sathi Safety & Trust Update ({{refId}})',
    bodyTemplate:
      'Trust Desk update for {{userName}}: {{detail}}. Emergency line +91 (080) 4122-7788 remains active 24/7.',
  },
  {
    type: 'payment_qr_update',
    label: 'Payment & Escrow Notice',
    description: 'Sent when admin updates payment options or sends billing alerts.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'normal',
    titleTemplate: 'Payment & UPI QR Updated',
    bodyTemplate:
      'Verified UPI merchant {{merchantId}} and checkout options are active for {{city}} bookings.',
  },
  {
    type: 'plan_upgraded',
    label: 'Membership Package Updated',
    description: 'Sent when a user activates or switches membership plan.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'normal',
    titleTemplate: 'Membership Active: {{planName}}',
    bodyTemplate:
      'Welcome to {{planName}}! Your monthly verified enquiry quota is now {{enquiriesTotal}}.',
  },
  {
    type: 'companion_moderation',
    label: 'Companion Profile Review Decision',
    description: 'Sent to companion applicant when admin approves, requests changes, or pauses listing.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'important',
    titleTemplate: 'Profile Status Updated: {{statusLabel}}',
    bodyTemplate:
      'Namaste {{userName}}, your companion profile "{{companionName}}" status is now {{statusLabel}}. Note: {{reason}}',
  },
  {
    type: 'admin_broadcast',
    label: 'Admin Custom Broadcast',
    description: 'Manual announcements, curated events, or city updates pushed from Admin.',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'important',
    titleTemplate: '{{title}}',
    bodyTemplate: '{{body}}',
  },
];

export const DEFAULT_NOTIFICATION_CONFIG: NotificationConfig = {
  whatsappEnabled: true,
  whatsappProvider: 'click_to_whatsapp',
  whatsappBusinessNumber: '+918041227788',
  whatsappWebhookUrl: '',
  whatsappWebhookAuth: '',
  whatsappDefaultCountryCode: '+91',
  rules: DEFAULT_NOTIFICATION_RULES,
};

export function safeHttpOrRelativeUrl(rawUrl: string | undefined, allowSafeImageData = false): string {
  const val = String(rawUrl || '').trim();
  if (!val) return '';
  if (val.startsWith('/') && !val.startsWith('//')) {
    return val;
  }
  if (
    allowSafeImageData &&
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(val)
  ) {
    return val;
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function buildUpiPaymentUri(params: {
  vpa: string;
  merchantName: string;
  amountInr: number;
  note?: string;
}): string {
  const vpa = params.vpa.trim() || DEFAULT_PAYMENT_CONFIG.upiMerchantId;
  const pn = params.merchantName.trim() || DEFAULT_PAYMENT_CONFIG.upiMerchantName;
  const amount = Math.max(1, Number(params.amountInr) || 1).toFixed(2);
  const tn = (params.note || 'Sathi Platonic Booking Escrow').slice(0, 60);
  const query = new URLSearchParams({
    pa: vpa,
    pn,
    am: amount,
    cu: 'INR',
    tn,
  });
  return `upi://pay?${query.toString()}`;
}

export function renderNotificationTemplate(
  template: string,
  vars: Record<string, string | number | undefined>
): string {
  return String(template || '').replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_m, key) => {
    const val = vars[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function normalizeDigitsForWhatsApp(phone: string, defaultCountryCode = '+91'): string {
  const raw = String(phone || '').trim();
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    const cc = defaultCountryCode.replace(/\D/g, '') || '91';
    return `${cc}${digits}`;
  }
  return digits;
}

export function buildWhatsAppShareUrl(
  phone: string,
  text: string,
  defaultCountryCode = '+91'
): string {
  const digits = normalizeDigitsForWhatsApp(phone, defaultCountryCode);
  const encodedText = encodeURIComponent(text);
  if (digits) {
    return `https://wa.me/${digits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function evaluateActivePopups(params: {
  popups: AdminPopup[];
  route: AppRoute;
  city: CityHub;
  session: Pick<UserSession, 'signedIn' | 'role'>;
  nowMs?: number;
  dismissedMap?: Record<string, number>;
  sessionDismissedIds?: string[];
}): AdminPopup[] {
  const now = params.nowMs ?? Date.now();
  const dismissedMap = params.dismissedMap || {};
  const sessionDismissed = new Set(params.sessionDismissedIds || []);

  return params.popups
    .filter((p) => {
      if (!p.isActive) return false;
      if (p.startsAt) {
        const startMs = Date.parse(p.startsAt);
        if (!Number.isNaN(startMs) && now < startMs) return false;
      }
      if (p.endsAt) {
        const endMs = Date.parse(p.endsAt);
        if (!Number.isNaN(endMs) && now > endMs) return false;
      }
      if (
        p.targetRoutes.length > 0 &&
        !p.targetRoutes.includes('all') &&
        !p.targetRoutes.includes(params.route)
      ) {
        return false;
      }
      if (p.targetCity !== 'All' && p.targetCity !== params.city) {
        return false;
      }
      if (p.targetAudience === 'guests' && params.session.signedIn) return false;
      if (p.targetAudience === 'signed_in' && !params.session.signedIn) return false;
      if (
        p.targetAudience === 'customers' &&
        (!params.session.signedIn || params.session.role !== 'customer')
      ) {
        return false;
      }
      if (
        p.targetAudience === 'companions' &&
        (!params.session.signedIn || params.session.role !== 'companion')
      ) {
        return false;
      }

      const dismissedAt = dismissedMap[p.id];
      if (p.frequency === 'once_per_session' && sessionDismissed.has(p.id)) {
        return false;
      }
      if (p.frequency === 'once_per_day' && dismissedAt && now - dismissedAt < 86_400_000) {
        return false;
      }
      if (p.frequency === 'once_ever' && dismissedAt) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.priority - a.priority || b.updatedAt.localeCompare(a.updatedAt));
}

export async function fileToCompressedDataUrl(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (result.length <= 180_000) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result.slice(0, 220_000));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
