import {
  AdminPopup,
  AppRoute,
  CityHub,
  MapConfig,
  MapServiceProvider,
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

export interface MapProviderMeta {
  id: MapServiceProvider;
  label: string;
  engine: 'leaflet' | 'google' | 'svg';
  requiresKey: boolean;
  pricingTier: 'Free / Open' | 'Freemium Key' | 'Custom Endpoint' | 'Built-In Offline';
  description: string;
  supportsDark: boolean;
}

export const MAP_PROVIDER_CATALOG: MapProviderMeta[] = [
  {
    id: 'carto_voyager',
    label: 'CARTO Voyager (Modern Streets)',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'Clean, modern street styling with clear transit & cafe labels. Zero API key needed.',
    supportsDark: false,
  },
  {
    id: 'carto_dark_matter',
    label: 'CARTO Dark Matter (Obsidian Night)',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'High-contrast dark cartography matched to SathiSarthi Warm Obsidian theme.',
    supportsDark: true,
  },
  {
    id: 'carto_positron',
    label: 'CARTO Positron (Minimal Editorial)',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'Soft muted monochrome streets so companion & venue pins pop effortlessly.',
    supportsDark: false,
  },
  {
    id: 'osm_standard',
    label: 'OpenStreetMap Standard',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'Classic detailed community map of Indian streets, metro gates, malls & parks.',
    supportsDark: false,
  },
  {
    id: 'esri_world_street',
    label: 'Esri ArcGIS World StreetMap',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'Detailed urban street atlas & transit corridor labels with no key required.',
    supportsDark: false,
  },
  {
    id: 'esri_satellite',
    label: 'Esri World Imagery (Satellite)',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'High-resolution aerial & satellite imagery to inspect public courtyards & landmarks.',
    supportsDark: true,
  },
  {
    id: 'opentopomap',
    label: 'OpenTopoMap (Terrain & Parks)',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Free / Open',
    description: 'Topographic contours, heritage gardens & walking trails.',
    supportsDark: false,
  },
  {
    id: 'mapbox',
    label: 'Mapbox Styles API (Custom Style / Streets)',
    engine: 'leaflet',
    requiresKey: true,
    pricingTier: 'Freemium Key',
    description: '512px Retina vector-raster Mapbox tiles using your pk.* access token & style ID.',
    supportsDark: true,
  },
  {
    id: 'maptiler',
    label: 'MapTiler Cloud (High-DPI Streets)',
    engine: 'leaflet',
    requiresKey: true,
    pricingTier: 'Freemium Key',
    description: 'Fast 512px crisp MapTiler Cloud tiles with custom style support.',
    supportsDark: true,
  },
  {
    id: 'stadia_maps',
    label: 'Stadia Maps / Alidade Smooth',
    engine: 'leaflet',
    requiresKey: true,
    pricingTier: 'Freemium Key',
    description: 'Retina Alidade Smooth & Dark tiles powered by your Stadia API key.',
    supportsDark: true,
  },
  {
    id: 'google_maps',
    label: 'Google Maps (JS API / Live Embed)',
    engine: 'google',
    requiresKey: true,
    pricingTier: 'Freemium Key',
    description: 'Interactive Google Maps engine (JS API v3 with key or zero-key centered embed fallback).',
    supportsDark: true,
  },
  {
    id: 'custom_xyz',
    label: 'Custom Tile Server ({z}/{x}/{y})',
    engine: 'leaflet',
    requiresKey: false,
    pricingTier: 'Custom Endpoint',
    description: 'Connect Ola Maps, MapmyIndia, Geoapify, Jawg, Thunderforest or self-hosted XYZ tiles.',
    supportsDark: true,
  },
  {
    id: 'svg_offline',
    label: 'Offline Privacy Vector Schematic',
    engine: 'svg',
    requiresKey: false,
    pricingTier: 'Built-In Offline',
    description: 'Zero-external-request interactive vector map when network tiles are disabled.',
    supportsDark: true,
  },
];

export const DEFAULT_MAP_CONFIG: MapConfig = {
  enabled: true,
  provider: 'carto_voyager',
  darkProvider: 'carto_dark_matter',
  autoMatchTheme: true,
  defaultZoom: 13,
  minZoom: 4,
  maxZoom: 19,
  privacyRadiusMeters: 550,
  showCompanionsLayer: true,
  showSafeVenuesLayer: true,
  showGeofenceRings: true,
  showDistanceEstimator: true,
  enableUserLocation: true,
  enableExternalDirections: true,
  allowUserLayerSwitch: true,
  googleMapsApiKey: '',
  googleMapsMapId: '',
  mapboxAccessToken: '',
  mapboxStyle: 'mapbox/streets-v12',
  maptilerApiKey: '',
  maptilerStyle: 'streets-v2',
  stadiaApiKey: '',
  customTileUrlTemplate: '',
  customDarkTileUrlTemplate: '',
  customAttribution: '',
  privacyBannerText:
    'Coarse neighborhood zones & verified public venues only — private residential addresses are never exposed.',
};

export interface ResolvedTileLayerSpec {
  engine: 'leaflet' | 'google' | 'svg';
  provider: MapServiceProvider;
  tileUrl: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string;
  tileSize?: number;
  zoomOffset?: number;
  notice?: string;
}

export function resolveMapTileSpec(
  config: MapConfig,
  isDark: boolean,
  overrideProvider?: MapServiceProvider
): ResolvedTileLayerSpec {
  const chosenProvider =
    overrideProvider ||
    (config.autoMatchTheme && isDark ? config.darkProvider || 'carto_dark_matter' : config.provider);

  switch (chosenProvider) {
    case 'carto_voyager':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: Math.min(config.maxZoom || 19, 20),
        subdomains: 'abcd',
      };
    case 'carto_positron':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: Math.min(config.maxZoom || 19, 20),
        subdomains: 'abcd',
      };
    case 'carto_dark_matter':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: Math.min(config.maxZoom || 19, 20),
        subdomains: 'abcd',
      };
    case 'osm_standard':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: Math.min(config.maxZoom || 19, 19),
      };
    case 'esri_world_street':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl:
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri &mdash; DeLorme, NAVTEQ, TomTom, Intermap',
        maxZoom: Math.min(config.maxZoom || 19, 19),
      };
    case 'esri_satellite':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl:
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
        maxZoom: Math.min(config.maxZoom || 19, 19),
      };
    case 'opentopomap':
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap',
        maxZoom: Math.min(config.maxZoom || 17, 17),
        subdomains: 'abc',
      };
    case 'mapbox': {
      const token = (config.mapboxAccessToken || '').trim();
      if (!token) {
        return {
          ...resolveMapTileSpec(config, isDark, isDark ? 'carto_dark_matter' : 'carto_voyager'),
          notice: 'Mapbox selected without access token — showing CARTO fallback.',
        };
      }
      const styleId =
        (isDark && !overrideProvider && config.autoMatchTheme
          ? 'mapbox/dark-v11'
          : config.mapboxStyle?.trim()) || 'mapbox/streets-v12';
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: `https://api.mapbox.com/styles/v1/${styleId}/tiles/512/{z}/{x}/{y}@2x?access_token=${encodeURIComponent(token)}`,
        attribution: '&copy; Mapbox &copy; OpenStreetMap',
        maxZoom: Math.min(config.maxZoom || 19, 20),
        tileSize: 512,
        zoomOffset: -1,
      };
    }
    case 'maptiler': {
      const key = (config.maptilerApiKey || '').trim();
      if (!key) {
        return {
          ...resolveMapTileSpec(config, isDark, isDark ? 'carto_dark_matter' : 'carto_voyager'),
          notice: 'MapTiler selected without API key — showing CARTO fallback.',
        };
      }
      const style =
        (isDark && !overrideProvider && config.autoMatchTheme
          ? 'streets-v2-dark'
          : config.maptilerStyle?.trim()) || 'streets-v2';
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: `https://api.maptiler.com/maps/${style}/256/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(key)}`,
        attribution: '&copy; MapTiler &copy; OpenStreetMap contributors',
        maxZoom: Math.min(config.maxZoom || 19, 20),
      };
    }
    case 'stadia_maps': {
      const key = (config.stadiaApiKey || '').trim();
      const variant = isDark && !overrideProvider && config.autoMatchTheme ? 'alidade_smooth_dark' : 'alidade_smooth';
      const suffix = key ? `?api_key=${encodeURIComponent(key)}` : '';
      return {
        engine: 'leaflet',
        provider: chosenProvider,
        tileUrl: `https://tiles.stadiamaps.com/tiles/${variant}/{z}/{x}/{y}{r}.png${suffix}`,
        attribution: '&copy; Stadia Maps &copy; OpenMapTiles &copy; OpenStreetMap',
        maxZoom: Math.min(config.maxZoom || 19, 20),
      };
    }
    case 'google_maps':
      return {
        engine: 'google',
        provider: 'google_maps',
        tileUrl: '',
        attribution: 'Google Maps',
        maxZoom: Math.min(config.maxZoom || 19, 21),
      };
    case 'custom_xyz': {
      const template =
        (isDark && !overrideProvider && config.autoMatchTheme && config.customDarkTileUrlTemplate?.trim()) ||
        config.customTileUrlTemplate?.trim() ||
        '';
      const validTemplate = /^https?:\/\/.+\{z\}.+\{x\}.+\{y\}/i.test(template) ? template : '';
      if (!validTemplate) {
        return {
          ...resolveMapTileSpec(config, isDark, isDark ? 'carto_dark_matter' : 'carto_voyager'),
          notice: 'Custom XYZ URL template missing valid {z}/{x}/{y} placeholders — using CARTO fallback.',
        };
      }
      return {
        engine: 'leaflet',
        provider: 'custom_xyz',
        tileUrl: validTemplate,
        attribution: config.customAttribution?.trim() || 'Custom Map Service',
        maxZoom: Math.min(config.maxZoom || 19, 20),
      };
    }
    case 'svg_offline':
    default:
      return {
        engine: 'svg',
        provider: 'svg_offline',
        tileUrl: '',
        attribution: 'SathiSarthi Privacy Vector Overlay',
        maxZoom: 18,
      };
  }
}

export function sanitizePublicMapConfig(config: MapConfig): MapConfig {
  return {
    ...DEFAULT_MAP_CONFIG,
    ...config,
    // Expose only the key/token needed by the active client map engine
    googleMapsApiKey: config.provider === 'google_maps' ? config.googleMapsApiKey : '',
    mapboxAccessToken: config.provider === 'mapbox' ? config.mapboxAccessToken : '',
    maptilerApiKey: config.provider === 'maptiler' ? config.maptilerApiKey : '',
    stadiaApiKey: config.provider === 'stadia_maps' ? config.stadiaApiKey : '',
  };
}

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
