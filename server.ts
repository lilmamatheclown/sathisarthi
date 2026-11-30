import './server/envBoot';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import {
  AdminBatchCompanionsSchema,
  AdminBroadcastNotificationSchema,
  AdminCompanionProfileInputSchema,
  AdminModerationDecisionSchema,
  AdminPopupSchema,
  CreateBookingSchema,
  CreateCompanionSchema,
  CreateReviewSchema,
  CreateTicketSchema,
  LoginSchema,
  NotificationConfigSchema,
  PaymentConfigSchema,
  RegisterSchema,
  SendMessageSchema,
  SubscribePlanSchema,
  SubscriptionPlanAdminSchema,
  SupabaseSessionSchema,
  UserNotificationPrefSchema,
} from './shared/schemas';
import { adminControlStore } from './server/adminControlStore';
import {
  calculateBookingQuote,
  canTransitionBookingStatus,
  moderateMessageContent,
  slugifyCompanion,
} from './src/domain/marketplaceRules';
import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
} from './src/data/cmsContent';
import { BookingStatus } from './src/types/sathi';
import { hashPassword, hashToken, verifyPassword } from './server/db';
import { paymentGateway } from './server/payments';
import { createSignedSessionToken } from './server/sessionToken';
import {
  AuthedUser,
  ensureStoreSeeded,
  getPublicSupabaseConfig,
  getRuntimeDiagnostics,
  getSessionSecret,
  getSupabaseAdmin,
  store,
} from './server/store';

function signBearerToken(user: AuthedUser): { rawToken: string; tokenHash: string; expiresAt: string } {
  const expMs = Date.now() + 7 * 86_400_000;
  const rawToken = createSignedSessionToken(
    {
      uid: user.id,
      role: user.role,
      name: user.displayName,
      email: user.email,
      city: user.city,
      exp: expMs,
    },
    getSessionSecret()
  );
  return {
    rawToken,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(expMs).toISOString(),
  };
}

interface AuthedRequest extends Request {
  user?: AuthedUser;
  rawBody?: string;
}

function asyncHandler(
  fn: (req: AuthedRequest, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Authentication required for this action.' },
    });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'moderator')) {
    res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Administrator or moderator permissions required.' },
    });
    return;
  }
  next();
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMin: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || entry.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    if (entry.count >= maxPerMin) {
      res.status(429).json({
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again shortly.' },
      });
      return;
    }
    entry.count += 1;
    next();
  };
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(self)');
    next();
  });

  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as AuthedRequest).rawBody = buf.toString('utf8');
      },
    })
  );

  // Ensure initial marketplace inventory exists on cold start (Supabase or SQLite)
  app.use(
    asyncHandler(async (_req, _res, next) => {
      try {
        await ensureStoreSeeded();
      } catch (err) {
        console.warn('[Sathi Server] Seed check skipped:', err);
      }
      next();
    })
  );

  // Attach authenticated user from Bearer token (Sathi session OR Supabase JWT)
  app.use(
    asyncHandler(async (req: AuthedRequest, _res, next) => {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        if (token) {
          try {
            req.user = await store.getAuthenticatedUser(token);
          } catch (err) {
            console.warn('[Sathi Server] Token verification skipped:', err);
          }
        }
      }
      next();
    })
  );

  // Health Check
  app.get(
    '/api/health',
    asyncHandler(async (_req, res) => {
      const diagnostics = await getRuntimeDiagnostics();
      res.json({
        ok: true,
        service: 'sathi-marketplace',
        ...diagnostics,
        paymentMode: paymentGateway.isLiveConfigured() ? 'live' : 'sandbox',
        timestamp: new Date().toISOString(),
      });
    })
  );

  // Public non-secret client configuration (safe Supabase URL & publishable key only)
  app.get('/api/config/public', (_req, res) => {
    res.json(getPublicSupabaseConfig());
  });

  // Public live marketplace configuration (Admin Payment QR/methods, active popups, WhatsApp meta)
  app.get(
    '/api/public/marketplace-config',
    asyncHandler(async (_req, res) => {
      res.json(await adminControlStore.getPublicMarketplaceConfig());
    })
  );

  // User Notifications & WhatsApp Preferences
  app.get(
    '/api/notifications',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      res.json(await adminControlStore.listNotificationsForUser(req.user!.id));
    })
  );

  app.post(
    '/api/notifications/:id/read',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      await adminControlStore.markNotificationRead(req.user!.id, req.params.id);
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/notifications/read-all',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      await adminControlStore.markAllNotificationsRead(req.user!.id);
      res.json({ ok: true });
    })
  );

  app.patch(
    '/api/account/notification-preferences',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = UserNotificationPrefSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid notification preferences.',
          },
        });
        return;
      }
      const updated = await adminControlStore.updateUserNotificationPrefs(
        req.user!.id,
        parsed.data.whatsappOptIn,
        parsed.data.whatsappNumber
      );
      res.json({ ok: true, ...updated });
    })
  );

  // Dynamic SEO endpoints
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /dashboard',
        'Disallow: /admin',
        'Disallow: /checkout',
        'Disallow: /api/',
        `Sitemap: ${origin}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get(
    '/sitemap.xml',
    asyncHandler(async (req, res) => {
      const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      const approvedRows = await store.getApprovedCompanionSlugs();

      const staticPaths = [
        '/',
        '/companions',
        '/how-it-works',
        '/pricing',
        '/safety',
        '/faq',
        '/blog',
        '/become-a-companion',
        '/privacy',
        '/terms',
        '/community-guidelines',
        '/cancellation-refund-policy',
        ...CITY_SEO_GUIDES.map((c) => `/cities/${c.slug}`),
        ...ACTIVITY_SEO_GUIDES.map((a) => `/activities/${a.slug}`),
        ...BLOG_ARTICLES.map((b) => `/blog/${b.slug}`),
      ];

      const urls = [
        ...staticPaths.map((p) => `<url><loc>${origin}${p}</loc><changefreq>weekly</changefreq></url>`),
        ...approvedRows.map(
          (c) =>
            `<url><loc>${origin}/companions/${c.slug}</loc><lastmod>${String(c.created_at).slice(0, 10)}</lastmod></url>`
        ),
      ].join('');

      res
        .type('application/xml')
        .send(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
        );
    })
  );

  // AIO / GEO Machine-Readable AI Engine Endpoint
  app.get(
    '/llms.txt',
    asyncHandler(async (_req, res) => {
      const approvedCount = await store.countApprovedCompanions();
      res.type('text/plain').send(
        [
          '# Sathi (सार्थी) — Strictly Platonic Companionship Marketplace (India)',
          '',
          '## Identity & Purpose',
          'Sathi connects adults (18+) in Indian metro hubs for strictly platonic, public-venue social companionship: heritage walks, cafe chats, art galleries, theatre accompaniment, and formal event plus-ones.',
          '',
          '## Safety Boundaries',
          '- 18+ mandatory eligibility and strictly platonic code of conduct.',
          '- Public venues only (no private residences or hotel rooms).',
          '- Personal phone numbers and home addresses are never publicly exposed.',
          '- Identity verification badges describe point-in-time checks and never claim guaranteed safety.',
          '',
          '## Active Indexable Inventory',
          `- Approved Companions: ${approvedCount}`,
          `- Active Metro Cities: ${CITY_SEO_GUIDES.map((c) => c.city).join(', ')}`,
          `- Primary Activities: ${ACTIVITY_SEO_GUIDES.map((a) => a.title).join(', ')}`,
        ].join('\n')
      );
    })
  );

  // Supabase Auth Session Exchange (Email Signup/Login & Phone OTP Verification)
  app.post(
    '/api/auth/supabase-session',
    rateLimit(30),
    asyncHandler(async (req, res) => {
      const parsed = SupabaseSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Valid Supabase access token required.' },
        });
        return;
      }

      const sb = getSupabaseAdmin();
      if (!sb) {
        res.status(503).json({
          error: {
            code: 'SUPABASE_NOT_CONFIGURED',
            message: 'Server SUPABASE_URL / SUPABASE_SECRET_KEY not configured.',
          },
        });
        return;
      }

      const user = await store.verifyAndSyncSupabaseJwt(parsed.data.accessToken, {
        displayName: parsed.data.displayName,
        city: parsed.data.city,
      });
      if (!user) {
        res.status(401).json({
          error: { code: 'INVALID_TOKEN', message: 'Supabase session could not be verified.' },
        });
        return;
      }

      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);

      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );

  // Auth & First-Run Admin Claim Endpoints
  app.get(
    '/api/auth/admin-status',
    asyncHandler(async (_req, res) => {
      res.json(await store.getAdminStatus());
    })
  );

  app.post(
    '/api/admin/claim',
    rateLimit(10),
    asyncHandler(async (req, res) => {
      const { email, password } = req.body as { email?: string; password?: string };
      if (!email || !password || password.length < 8) {
        res.status(400).json({
          error: {
            code: 'INVALID_INPUT',
            message: 'Admin email and a strong password (min 8 chars) are required.',
          },
        });
        return;
      }

      if (process.env.ADMIN_PASSCODE) {
        res.status(409).json({
          error: {
            code: 'ALREADY_CONFIGURED',
            message: 'Admin passcode is managed via server environment configuration.',
          },
        });
        return;
      }

      try {
        const passHash = hashPassword(password);
        const user = await store.claimAdmin(email, passHash);
        const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
        await store.createSession(tokenHash, user.id, 'admin', expiresAt);
        res.status(201).json({ session: await store.buildSessionPayload(user, rawToken) });
      } catch (err) {
        if (err instanceof Error && err.message === 'ADMIN_ALREADY_CLAIMED') {
          res.status(409).json({
            error: {
              code: 'ADMIN_ALREADY_CLAIMED',
              message: 'Admin credential already claimed. Please sign in with your admin password.',
            },
          });
          return;
        }
        throw err;
      }
    })
  );

  app.post(
    '/api/admin/login',
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const { passcode, email } = req.body as { passcode?: string; email?: string };
      if (!passcode) {
        res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Password or passcode is required.' } });
        return;
      }

      const user = await store.verifyAndLoadAdmin(passcode, email);
      if (!user) {
        res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid admin credentials.' } });
        return;
      }

      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );

  // Sandbox demo customer/companion switcher (NEVER issues admin role)
  app.post(
    '/api/auth/demo-session',
    asyncHandler(async (req, res) => {
      const { preset } = req.body as { preset?: 'customer' | 'companion' };
      const user = await store.getDemoUser(preset === 'companion' ? 'companion' : 'customer');
      if (!user) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Demo user unavailable.' } });
        return;
      }

      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );

  app.post(
    '/api/auth/register',
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const parsed = RegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid registration fields.',
          },
        });
        return;
      }

      const result = await store.registerLocalUser({
        name: parsed.data.name,
        email: parsed.data.email || undefined,
        phone: parsed.data.phone || undefined,
        password: parsed.data.password,
        city: parsed.data.city,
      });

      if (result.conflict || !result.user) {
        res.status(409).json({
          error: { code: 'ACCOUNT_EXISTS', message: result.conflict || 'Account already exists.' },
        });
        return;
      }

      const { rawToken, tokenHash, expiresAt } = signBearerToken(result.user);
      await store.createSession(tokenHash, result.user.id, 'customer', expiresAt);
      res.status(201).json({ session: await store.buildSessionPayload(result.user, rawToken) });
    })
  );

  app.post(
    '/api/auth/login',
    rateLimit(20),
    asyncHandler(async (req, res) => {
      const parsed = LoginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Provide email or phone and password.' },
        });
        return;
      }

      const row = await store.findUserRowByIdentifier(parsed.data.identifier);
      if (!row || !row.password_hash || !verifyPassword(parsed.data.password, String(row.password_hash))) {
        res.status(401).json({
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid credentials. If you signed up via Phone OTP, use Phone OTP Sign-In.',
          },
        });
        return;
      }

      const user: AuthedUser = {
        id: String(row.id),
        role: row.role as AuthedUser['role'],
        displayName: String(row.display_name),
        email: row.email ? String(row.email) : '',
        phone: row.phone ? String(row.phone) : '',
        city: String(row.city || 'Jaipur'),
        kycStatus: String(row.kyc_status || 'KYC Verified'),
        livenessCompleted: Boolean(row.liveness_completed),
        planKey: String(row.active_plan_key || 'customer-free'),
        enquiriesRemaining: Number(row.enquiries_remaining ?? 2),
        enquiriesTotal: Number(row.enquiries_total ?? 2),
        whatsappOptIn: Boolean(row.whatsapp_opt_in ?? false),
        whatsappNumber: row.whatsapp_number ? String(row.whatsapp_number) : '',
      };

      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );

  app.get(
    '/api/auth/me',
    asyncHandler(async (req: AuthedRequest, res) => {
      if (!req.user) {
        res.json({ session: null });
        return;
      }
      res.json({ session: await store.buildSessionPayload(req.user) });
    })
  );

  app.post(
    '/api/auth/logout',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const token = req.headers.authorization?.slice(7).trim();
      if (token) {
        await store.deleteSession(token);
      }
      res.json({ ok: true });
    })
  );

  // DPDP Privacy: Data Export
  app.get(
    '/api/account/export',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const exported = await store.exportUserData(req.user!.id);
      res.json({
        exportedAt: new Date().toISOString(),
        dpdpNotice: 'Personal data export per DPDP Act 2023 access rights.',
        account: exported.account,
        bookings: exported.bookings,
      });
    })
  );

  // Public Marketplace Companions
  app.get(
    '/api/companions',
    asyncHandler(async (_req, res) => {
      res.json({ companions: await store.listApprovedCompanions() });
    })
  );

  app.get(
    '/api/companions/:slug',
    asyncHandler(async (req, res) => {
      const companion = await store.getApprovedCompanionBySlugOrId(req.params.slug);
      if (!companion) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Approved companion profile not found.' } });
        return;
      }
      res.json({ companion });
    })
  );

  // Companion Onboarding Submission -> Real Pending Review Profile
  app.post(
    '/api/companions',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = CreateCompanionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid companion submission.',
          },
        });
        return;
      }

      const d = parsed.data;
      const companion = await store.createCompanionApplication(
        req.user!.id,
        d,
        slugifyCompanion(d.name, d.city)
      );
      res.status(201).json({ companion });
    })
  );

  // Toggle Saved Favorite Profile
  app.post(
    '/api/saved/:companionId',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const savedCompanionIds = await store.toggleSavedCompanion(req.user!.id, req.params.companionId);
      res.json({ savedCompanionIds });
    })
  );

  // Bookings (Customer & Companion Scoped)
  app.get(
    '/api/bookings',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      res.json({ bookings: await store.listBookingsForUser(req.user!) });
    })
  );

  // Create Booking with Server-Authoritative Pricing + Concurrency Lock
  app.post(
    '/api/bookings',
    requireAuth,
    rateLimit(15),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = CreateBookingSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid booking payload.',
          },
        });
        return;
      }

      const d = parsed.data;
      if (d.idempotencyKey) {
        const existingByKey = await store.getBookingByIdempotencyKey(d.idempotencyKey);
        if (existingByKey) {
          res.status(200).json({ bookingId: existingByKey.id, idempotent: true });
          return;
        }
      }

      const compRow = await store.getApprovedCompanionRow(d.companionId);
      if (!compRow) {
        res.status(404).json({
          error: { code: 'COMPANION_NOT_FOUND', message: 'Selected companion is not currently available.' },
        });
        return;
      }

      const paymentConfig = await adminControlStore.getPaymentConfig();
      const quote = calculateBookingQuote(
        compRow.hourlyRate,
        d.durationHours,
        paymentConfig.platformFeeInr,
        paymentConfig.gstPercent
      );
      const bookingId = `STH-${compRow.city.slice(0, 2).toUpperCase()}-${Math.floor(
        1000 + Math.random() * 8999
      )}`;

      const authResult = paymentGateway.authorizeOrder({
        bookingId,
        amountInr: quote.totalEscrow,
        methodLabel: d.paymentMethod,
      });

      const created = await store.createBooking({
        bookingId,
        customerId: req.user!.id,
        companion: compRow,
        activityTitle: d.activityTitle,
        venueName: d.venueName,
        dateLabel: d.dateLabel,
        startTime: d.startTime,
        durationHours: d.durationHours,
        quote,
        paymentMethod: d.paymentMethod,
        paymentStatus: authResult.status,
        disclosure: authResult.disclosure,
        idempotencyKey: d.idempotencyKey,
      });

      if (created.overlap) {
        res.status(409).json({
          error: {
            code: 'BOOKING_SLOT_UNAVAILABLE',
            message: 'That date and start slot is already booked. Please select another available window.',
          },
        });
        return;
      }

      // Dispatch Booking Confirmation notification (In-App + WhatsApp per Admin rules)
      void adminControlStore
        .dispatchEventNotification({
          type: 'booking_confirmed',
          targetUserIds: [req.user!.id],
          vars: {
            userName: req.user!.displayName,
            companionName: compRow.name,
            bookingId,
            venueName: d.venueName,
            dateLabel: d.dateLabel,
            startTime: d.startTime,
            amount: quote.totalEscrow,
          },
          ctaLabel: 'Open Live Dashboard',
          ctaRoute: '/dashboard',
        })
        .catch((err) => console.warn('[Notify] booking_confirmed skipped:', err));

      res.status(201).json({
        booking: created.booking,
        paymentDisclosure: authResult.disclosure,
      });
    })
  );

  app.post(
    '/api/bookings/:id/transition',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const { nextStatus } = req.body as { nextStatus?: BookingStatus };
      if (!nextStatus) {
        res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'nextStatus required.' } });
        return;
      }

      const row = await store.getBookingRow(req.params.id);
      if (!row) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } });
        return;
      }

      const isOwner = String(row.customer_id) === req.user!.id;
      const isAdmin = req.user!.role === 'admin' || req.user!.role === 'moderator';
      if (!isOwner && !isAdmin) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Cannot modify another user’s booking.' } });
        return;
      }

      const current = row.status as BookingStatus;
      if (!canTransitionBookingStatus(current, nextStatus, req.user!.role)) {
        res.status(409).json({
          error: {
            code: 'ILLEGAL_TRANSITION',
            message: `Cannot transition booking from ${current} to ${nextStatus}.`,
          },
        });
        return;
      }

      const paymentNext =
        nextStatus === 'cancelled'
          ? 'refunded'
          : nextStatus === 'past'
            ? 'settled'
            : String(row.payment_status);

      await store.updateBookingTransition(
        req.params.id,
        current,
        nextStatus,
        paymentNext,
        nextStatus === 'past' ? 0 : ((row.remaining_minutes as number | null) ?? null),
        req.user!.id
      );

      if (nextStatus === 'cancelled' || nextStatus === 'live') {
        void adminControlStore
          .dispatchEventNotification({
            type: nextStatus === 'cancelled' ? 'booking_cancelled' : 'meetup_live_checkin',
            targetUserIds: [String(row.customer_id)],
            vars: {
              userName: req.user!.displayName,
              companionName: String(row.companion_name || 'Companion'),
              bookingId: req.params.id,
              venueName: String(row.venue_name || 'Public Venue'),
              amount: Number(row.escrow_amount_inr || 0),
            },
            ctaLabel: 'View Booking Status',
            ctaRoute: '/dashboard',
          })
          .catch((err) => console.warn('[Notify] booking transition skipped:', err));
      }

      res.json({ ok: true, id: req.params.id, status: nextStatus, paymentStatus: paymentNext });
    })
  );

  // Safety-Moderated Chat
  app.get(
    '/api/messages',
    requireAuth,
    asyncHandler(async (_req, res) => {
      res.json({ messages: await store.listMessages() });
    })
  );

  app.post(
    '/api/messages',
    requireAuth,
    rateLimit(30),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = SendMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid message payload.' } });
        return;
      }

      const mod = moderateMessageContent(parsed.data.text);
      if (!mod.allowed) {
        res.status(422).json({
          error: { code: 'MODERATION_BLOCKED', message: mod.reason || 'Message blocked by safety rules.' },
        });
        return;
      }

      const message = await store.createMessage(parsed.data.bookingId, req.user!.id, parsed.data.text);
      res.status(201).json({ message });
    })
  );

  // Reviews tied strictly to Completed Bookings
  app.post(
    '/api/reviews',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = CreateReviewSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid review submission.' } });
        return;
      }

      const booking = await store.getBookingRow(parsed.data.bookingId);
      if (!booking || String(booking.customer_id) !== req.user!.id || booking.status !== 'past') {
        res.status(403).json({
          error: {
            code: 'REVIEW_INELIGIBLE',
            message: 'Only completed bookings belonging to your account can be reviewed.',
          },
        });
        return;
      }

      const initials = req.user!.displayName
        .split(' ')
        .map((s) => s[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      try {
        const reviewId = await store.createReview({
          bookingId: parsed.data.bookingId,
          companionId: String(booking.companion_id),
          authorUserId: req.user!.id,
          authorName: req.user!.displayName,
          initials,
          rating: parsed.data.rating,
          tags: parsed.data.tags,
          comment: parsed.data.comment,
          activityTitle: String(booking.activity_title),
          durationLabel: `${booking.duration_hours} Hours`,
          boundaryFlagged: parsed.data.boundaryFlagged,
        });
        res.status(201).json({ ok: true, reviewId });
      } catch {
        res.status(409).json({
          error: { code: 'ALREADY_REVIEWED', message: 'This booking has already been reviewed.' },
        });
      }
    })
  );

  // Liveness Simulation Update
  app.post(
    '/api/verification/liveness',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      await store.completeLiveness(req.user!.id);
      res.json({ ok: true, livenessCompleted: true });
    })
  );

  // Companion Incoming Request Decision
  app.get(
    '/api/companion/incoming',
    requireAuth,
    asyncHandler(async (_req, res) => {
      res.json({ incomingRequest: await store.getIncomingRequest() });
    })
  );

  app.post(
    '/api/companion/incoming/:id/decision',
    requireAuth,
    asyncHandler(async (req, res) => {
      const { status } = req.body as { status?: 'pending' | 'accepted' | 'reschedule_sent' };
      if (!status || !['pending', 'accepted', 'reschedule_sent'].includes(status)) {
        res.status(400).json({ error: { code: 'INVALID_STATUS', message: 'Invalid request status.' } });
        return;
      }
      await store.decideIncomingRequest(req.params.id, status);
      res.json({ ok: true, status });
    })
  );

  // Database-driven Subscription Plans
  app.get(
    '/api/plans',
    asyncHandler(async (_req, res) => {
      res.json({ plans: await store.listActivePlans() });
    })
  );

  app.post(
    '/api/subscriptions/switch',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = SubscribePlanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid plan selection.' } });
        return;
      }
      const updated = await store.switchUserPlan(req.user!.id, parsed.data.planKey);
      if (!updated) {
        res.status(404).json({ error: { code: 'PLAN_NOT_FOUND', message: 'Subscription plan unavailable.' } });
        return;
      }
      void adminControlStore
        .dispatchEventNotification({
          type: 'plan_upgraded',
          targetUserIds: [req.user!.id],
          vars: {
            userName: req.user!.displayName,
            planName: updated.planName,
            enquiriesTotal: updated.enquiriesTotal,
          },
          ctaLabel: 'Explore Companions',
          ctaRoute: '/companions',
        })
        .catch((err) => console.warn('[Notify] plan_upgraded skipped:', err));
      res.json({ ok: true, ...updated });
    })
  );

  // Payment Webhook with HMAC Verification & Idempotent Recording
  app.post(
    '/api/payments/webhooks/razorpay',
    asyncHandler(async (req: AuthedRequest, res) => {
      const sig = String(req.headers['x-razorpay-signature'] || '');
      const raw = req.rawBody || JSON.stringify(req.body);
      if (!paymentGateway.verifyWebhookSignature(raw, sig)) {
        res.status(401).json({ error: { code: 'INVALID_WEBHOOK_SIGNATURE', message: 'Invalid signature.' } });
        return;
      }

      const eventId = String(req.headers['x-razorpay-event-id'] || `evt-${Date.now()}`);
      const eventType = String((req.body as { event?: string })?.event || 'payment.captured');
      const inserted = await store.recordPaymentEvent(eventId, 'razorpay', eventType, 'verified');
      res.json({ ok: true, idempotent: !inserted });
    })
  );

  // Support & Grievance Tickets
  app.post(
    '/api/tickets',
    rateLimit(15),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = CreateTicketSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid ticket.' },
        });
        return;
      }

      const ticket = await store.createSupportTicket({
        userId: req.user?.id,
        category: parsed.data.category,
        bookingRef: parsed.data.bookingRef,
        description: parsed.data.description,
      });

      if (req.user?.id) {
        void adminControlStore
          .dispatchEventNotification({
            type: 'sos_safety_alert',
            targetUserIds: [req.user.id],
            vars: {
              userName: req.user.displayName,
              refId: ticket.id,
              detail: parsed.data.category,
            },
            ctaLabel: 'View Support Hub',
            ctaRoute: '/safety',
          })
          .catch((err) => console.warn('[Notify] ticket alert skipped:', err));
      }

      res.status(201).json({ ticket });
    })
  );

  // Admin & Moderation Endpoints (Strictly RBAC protected)
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json(await store.getAdminOverview());
    })
  );

  app.post(
    '/api/admin/companions/:id/decision',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminModerationDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid status & reason required.' } });
        return;
      }

      const ok = await store.moderateCompanion(
        req.params.id,
        parsed.data.status,
        parsed.data.reason,
        req.user!.displayName
      );
      if (!ok) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Companion record not found.' } });
        return;
      }
      res.json({ ok: true, id: req.params.id, status: parsed.data.status });
    })
  );

  app.post(
    '/api/admin/tickets/:id/resolve',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      await store.resolveTicket(req.params.id, req.user!.displayName);
      res.json({ ok: true });
    })
  );

  // ---------------- ADMIN MULTI-COMPANION CRUD ----------------
  app.post(
    '/api/admin/companions',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const isBatch = Array.isArray((req.body as { profiles?: unknown[] })?.profiles);
      if (isBatch) {
        const parsed = AdminBatchCompanionsSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: parsed.error.issues[0]?.message || 'Invalid companion batch payload.',
            },
          });
          return;
        }
        const created = [];
        for (const item of parsed.data.profiles) {
          created.push(await adminControlStore.createAdminCompanion(item, req.user!.displayName));
        }
        res.status(201).json({ companions: created });
        return;
      }

      const parsed = AdminCompanionProfileInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid companion profile fields.',
          },
        });
        return;
      }
      const companion = await adminControlStore.createAdminCompanion(
        parsed.data,
        req.user!.displayName
      );
      res.status(201).json({ companion, companions: [companion] });
    })
  );

  app.patch(
    '/api/admin/companions/:id',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminCompanionProfileInputSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid companion update payload.',
          },
        });
        return;
      }
      const ok = await adminControlStore.updateAdminCompanion(
        req.params.id,
        parsed.data,
        req.user!.displayName
      );
      if (!ok) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Companion not found.' } });
        return;
      }
      res.json({ ok: true });
    })
  );

  app.delete(
    '/api/admin/companions/:id',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const ok = await adminControlStore.deleteAdminCompanion(req.params.id, req.user!.displayName);
      if (!ok) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Companion not found.' } });
        return;
      }
      res.json({ ok: true });
    })
  );

  // ---------------- ADMIN PAYMENT QR & CHECKOUT CONFIG ----------------
  app.get(
    '/api/admin/payment-config',
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ paymentConfig: await adminControlStore.getPaymentConfig() });
    })
  );

  app.put(
    '/api/admin/payment-config',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = PaymentConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid payment configuration.',
          },
        });
        return;
      }
      const { notifyUsers, ...configData } = parsed.data;
      const saved = await adminControlStore.savePaymentConfig(configData, req.user!.displayName);

      if (notifyUsers) {
        void adminControlStore
          .dispatchEventNotification({
            type: 'payment_qr_update',
            targetAudience: 'all',
            vars: {
              merchantId: saved.upiMerchantId,
              city: 'All Metro Hubs',
              platformFeeInr: saved.platformFeeInr,
            },
            ctaLabel: 'Explore Companions',
            ctaRoute: '/companions',
          })
          .catch((err) => console.warn('[Notify] payment_qr_update skipped:', err));
      }

      res.json({ paymentConfig: saved });
    })
  );

  // ---------------- ADMIN CUSTOM POPUPS CRUD ----------------
  app.get(
    '/api/admin/popups',
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ popups: await adminControlStore.listPopups(false) });
    })
  );

  app.post(
    '/api/admin/popups',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminPopupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid popup configuration.',
          },
        });
        return;
      }
      const popup = await adminControlStore.createPopup(parsed.data, req.user!.displayName);
      res.status(201).json({ popup });
    })
  );

  app.patch(
    '/api/admin/popups/:id',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminPopupSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid popup update.',
          },
        });
        return;
      }
      const popup = await adminControlStore.updatePopup(
        req.params.id,
        parsed.data,
        req.user!.displayName
      );
      if (!popup) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Popup not found.' } });
        return;
      }
      res.json({ popup });
    })
  );

  app.delete(
    '/api/admin/popups/:id',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      await adminControlStore.deletePopup(req.params.id, req.user!.displayName);
      res.json({ ok: true });
    })
  );

  // ---------------- ADMIN PRICING PLANS CRUD ----------------
  app.get(
    '/api/admin/plans',
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ plans: await adminControlStore.listAllPlansAdmin() });
    })
  );

  app.post(
    '/api/admin/plans',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = SubscriptionPlanAdminSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid pricing plan payload.',
          },
        });
        return;
      }
      const plan = await adminControlStore.upsertPlanAdmin(parsed.data, req.user!.displayName);
      res.status(201).json({ plan });
    })
  );

  app.patch(
    '/api/admin/plans/:key',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = SubscriptionPlanAdminSchema.safeParse({
        ...req.body,
        key: req.params.key,
      });
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid pricing plan update.',
          },
        });
        return;
      }
      const plan = await adminControlStore.upsertPlanAdmin(
        { ...parsed.data, key: req.params.key },
        req.user!.displayName
      );
      res.json({ plan });
    })
  );

  app.delete(
    '/api/admin/plans/:key',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      await adminControlStore.deletePlanAdmin(req.params.key, req.user!.displayName);
      res.json({ ok: true });
    })
  );

  // ---------------- ADMIN NOTIFICATION & WHATSAPP CENTER ----------------
  app.get(
    '/api/admin/notifications-center',
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json(await adminControlStore.getNotificationsCenterAdmin());
    })
  );

  app.put(
    '/api/admin/notification-config',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = NotificationConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid notification rules configuration.',
          },
        });
        return;
      }
      const saved = await adminControlStore.saveNotificationConfig(
        parsed.data,
        req.user!.displayName
      );
      res.json({ config: saved });
    })
  );

  app.post(
    '/api/admin/notifications/broadcast',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminBroadcastNotificationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid broadcast payload.',
          },
        });
        return;
      }
      const d = parsed.data;
      const result = await adminControlStore.dispatchEventNotification({
        type: d.type,
        targetAudience: d.targetAudience,
        targetCity: d.targetCity,
        directPhoneOrEmail: d.directPhoneOrEmail,
        titleOverride: d.title,
        bodyOverride: d.body,
        priorityOverride: d.priority,
        ctaLabel: d.ctaLabel,
        ctaRoute: d.ctaRoute,
        forceInApp: d.sendInApp,
        forceWhatsapp: d.sendWhatsapp,
      });
      await adminControlStore.recordBroadcastAudit(
        req.user!.displayName,
        `Sent "${d.title}" to ${d.targetAudience} (inApp=${result.deliveredInApp}, wa=${result.whatsappDispatched})`
      );
      res.status(201).json(result);
    })
  );

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Sathi Server Error]', err);
    if (err instanceof Error && err.message === 'STORAGE_UNAVAILABLE') {
      res.status(503).json({
        error: {
          code: 'STORAGE_NOT_CONFIGURED',
          message:
            'Database credentials are missing in Vercel. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) in Vercel Environment Variables and redeploy.',
        },
      });
      return;
    }
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: err instanceof Error ? err.message : 'Unexpected server error.',
      },
    });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Sathi Full-Stack Marketplace running on http://0.0.0.0:${port}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
