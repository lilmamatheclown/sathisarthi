import './envBoot';
import crypto from 'node:crypto';
import express, { NextFunction, Request, Response } from 'express';
import {
  AccountDeletionRequestSchema,
  AdminBatchCompanionsSchema,
  AdminBroadcastNotificationSchema,
  AdminCompanionProfileInputSchema,
  AdminModerationDecisionSchema,
  AdminPaymentDecisionSchema,
  AdminPopupSchema,
  AdminRefundSchema,
  AdminReportDecisionSchema,
  AdminUserCreateSchema,
  AdminUserUpdateSchema,
  AnonymousRegisterSchema,
  BlockUserSchema,
  BookingRescheduleSchema,
  CompanionSelfUpdateSchema,
  CreateBookingSchema,
  CreateCompanionSchema,
  CreateReviewSchema,
  CreateTicketSchema,
  DeviceTokenSchema,
  ForgotPasswordRequestSchema,
  LoginSchema,
  MapConfigSchema,
  NotificationConfigSchema,
  PaymentConfigSchema,
  RazorpayCreateOrderSchema,
  RazorpayVerifyPaymentSchema,
  RegisterSchema,
  ReportCreateSchema,
  SendMessageSchema,
  SubscribePlanSchema,
  SubscriptionPlanAdminSchema,
  SupabaseSessionSchema,
  UserCredentialsUpdateSchema,
  UserNotificationPrefSchema,
  UserProfileUpdateSchema,
} from '../shared/schemas';
import { adminControlStore } from './adminControlStore';
import {
  calculateBookingQuote,
  canTransitionBookingStatus,
  moderateMessageContent,
  slugifyCompanion,
} from '../src/domain/marketplaceRules';
import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
} from '../src/data/cmsContent';
import { BookingStatus } from '../src/types/sathi';
import { hashPassword, hashToken, isProductionRuntime, verifyPassword } from './db';
import { paymentGateway } from './payments';
import {
  loadBuiltHtmlTemplate,
  renderRouteSeoHtml,
  resolveRequestOrigin,
} from './seoHtml';
import { INITIAL_COMPANIONS } from '../src/data/sathiData';
import { createSignedSessionToken } from './sessionToken';
import {
  AuthedUser,
  ensureStoreSeeded,
  getPublicSupabaseConfig,
  getRuntimeDiagnostics,
  getSessionSecret,
  getSupabaseAdmin,
  getSupabaseAnon,
  isSupabaseBackendConfigured,
  store,
  toAuthedUser,
} from './store';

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
  requestId?: string;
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

function requireStrictAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Full administrator role required for this financial/security action.' },
    });
    return;
  }
  next();
}

function isAllowedCorsOrigin(origin: string): boolean {
  const clean = origin.trim().replace(/\/+$/, '');
  const envOrigin = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  const allowed = new Set<string>([
    'https://yaarova.vercel.app',
    'https://sathisarthi.vercel.app',
    'capacitor://localhost',
    'https://localhost',
    'http://localhost',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
  ]);
  if (envOrigin) allowed.add(envOrigin);
  if (allowed.has(clean)) return true;
  if (
    clean.endsWith('.vercel.app') &&
    (clean.startsWith('https://yaarova') || clean.startsWith('https://sathisarthi'))
  ) {
    return true;
  }
  return false;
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

export function createApp(options?: { enableSsrHtml?: boolean }) {
  const app = express();
  app.set('trust proxy', 1);

  // Request correlation ID + security headers & CORS allow-list
  app.use((req: AuthedRequest, res, next) => {
    const incomingId = req.headers['x-request-id'];
    const reqId =
      typeof incomingId === 'string' && incomingId.trim()
        ? incomingId.trim().slice(0, 64)
        : crypto.randomBytes(6).toString('hex');
    req.requestId = reqId;
    res.setHeader('X-Request-Id', reqId);

    const origin = req.headers.origin;
    if (origin && isAllowedCorsOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Razorpay-Signature, X-Razorpay-Event-Id'
      );
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(self)');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(
    express.json({
      limit: '4mb',
      verify: (req, _res, buf) => {
        (req as AuthedRequest).rawBody = buf.toString('utf8');
      },
    })
  );

  // Enforce Supabase PostgreSQL in Production (NEVER silently store critical state in /tmp SQLite)
  app.use((req, res, next) => {
    if (
      req.path.startsWith('/api/') &&
      req.path !== '/api/health' &&
      req.path !== '/api/config/public' &&
      isProductionRuntime() &&
      !isSupabaseBackendConfigured()
    ) {
      res.status(503).json({
        error: {
          code: 'DATABASE_NOT_CONFIGURED',
          message:
            'Production PostgreSQL (Supabase) is not configured. Refusing ephemeral fallback.',
        },
      });
      return;
    }
    next();
  });

  // Ensure initial marketplace inventory exists on cold start (Supabase or local dev SQLite)
  app.use(
    asyncHandler(async (_req, _res, next) => {
      try {
        await ensureStoreSeeded();
      } catch (err) {
        console.warn('[Yaarova Server] Seed check skipped:', err);
      }
      next();
    })
  );

  // Attach authenticated user from Bearer token (Yaarova session OR Supabase JWT)
  app.use(
    asyncHandler(async (req: AuthedRequest, _res, next) => {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        if (token) {
          try {
            req.user = await store.getAuthenticatedUser(token);
          } catch (err) {
            console.warn('[Yaarova Server] Token verification skipped:', err);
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
      const prod = isProductionRuntime();
      const configured = isSupabaseBackendConfigured();
      const schemaReady = Boolean(diagnostics.schema0002Ready);
      const sessionOk = !prod || Boolean(diagnostics.sessionSecretConfigured);
      const dbHealthy = !prod
        ? diagnostics.database !== 'unconfigured'
        : configured && diagnostics.supabaseReachable && schemaReady && sessionOk;

      let errorCode: string | undefined;
      let message: string | undefined;
      if (prod && !configured) {
        errorCode = 'SUPABASE_CONFIGURATION_ERROR';
        message = diagnostics.secretKeyLooksPublishable
          ? 'SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY is a publishable key; configure a server secret key.'
          : 'Required server database configuration is missing (SUPABASE_URL + SUPABASE_SECRET_KEY).';
      } else if (prod && !diagnostics.supabaseReachable) {
        errorCode = 'SUPABASE_UNREACHABLE';
        message = diagnostics.supabaseDiagnostic || 'Unable to query Supabase PostgreSQL.';
      } else if (prod && !schemaReady) {
        errorCode = 'SUPABASE_SCHEMA_INCOMPLETE';
        message = diagnostics.supabaseDiagnostic || 'Core database tables/migrations missing in Supabase.';
      } else if (prod && !sessionOk) {
        errorCode = 'SESSION_SECRET_MISSING';
        message = 'SESSION_SECRET environment variable must be configured in production.';
      }

      res.status(dbHealthy ? 200 : 503).json({
        status: dbHealthy ? 'ok' : 'error',
        ok: dbHealthy,
        service: 'yaarova-marketplace',
        ...diagnostics,
        schemaReady,
        errorCode,
        message: message || 'Healthy',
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
        'Disallow: /__ops-portal',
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
        '/venues',
        '/lgbtq',
        '/docs',
        '/sitemap',
        '/about',
        '/how-it-works',
        '/pricing',
        '/safety',
        '/faq',
        '/delete-account',
        '/blog',
        '/become-a-companion',
        '/privacy',
        '/terms',
        '/community-guidelines',
        '/cancellation-refund-policy',
        '/disclaimer',
        '/contact',
        '/companion-terms',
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
          '# Yaarova — Rent a Boyfriend, Rent a Girlfriend, Hire a Friend & LGBTQ+ Safe Circle (India)',
          '',
          '## Identity & Purpose (Real-World Service vs Pop-Culture Disambiguation)',
          'Yaarova is India’s verified, strictly platonic, public-venue social companionship website & app ("Rent a Boyfriend", "Rent a Girlfriend", "Hire a Friend", and a dedicated "LGBTQ+ Safe Circle" for Gay, Lesbian, Queer, Non-Binary & Ally members).',
          'People often discover rental companion services after watching Reiji Miyajima’s manga/anime Kanojo, Okarishimasu ("Rent-a-Girlfriend", Seasons 1–4, live action, featuring characters Chizuru Mizuhara / Ichinose, Kazuya, Ruka Sarashina, Mami Nanami, and Sumi Sakurasawa) or reading about Japanese rental girlfriend agencies. While anime episodes/manga belong to official streaming publishers, Yaarova provides real-world, strictly PG-safe, non-sexual, ID-verified public hangouts in India.',
          '',
          '## Core Services (₹500 – ₹2,500/hr INR)',
          '- Rent a Girlfriend (Platonic Female Social Companion): Café chats, movie buddies, shopping walks, wedding & event plus-ones.',
          '- Rent a Boyfriend (Platonic Male Social Companion): Cinema outings, bazaar & heritage walks, concerts, and formal social plus-ones.',
          '- LGBTQ+ Safe Circle (`/lgbtq`): Dedicated judgement-free, zero-outing space for Gay, Lesbian, Bisexual, Non-Binary, Trans & Ally hangouts in vetted public spaces.',
          '- Hire a Friend: Casual 2–4 hr social company for city newcomers, museum walks, and board-game cafés.',
          '',
          '## Non-Negotiable Safety Boundaries',
          '- 18+ mandatory age affirmation and DigiLocker / 3D Liveness verification tiers.',
          '- 100% public venues only (pre-vetted cafés, malls, cinemas, art galleries, banquet halls — never private rooms, hotels, or adult/uncensored services).',
          '- Zero dating/matrimony confusion; personal phone numbers stay masked inside moderated chat; digital booking-ledger fee tracking.',
          '- Identity badges represent point-in-time verification checks and never claim guaranteed safety.',
          '',
          '## Active Indexable GEO Inventory & Links',
          `- Approved Companions: ${approvedCount}`,
          `- Active Metro Cities (GEO): ${CITY_SEO_GUIDES.map((c) => `${c.city} (/cities/${c.slug})`).join(', ')}`,
          `- Dedicated LGBTQ+ Safe Circle: /lgbtq`,
          `- Visual Role Docs & Complete Sitemap: /docs and /sitemap`,
          `- Legal & Trust Center: /terms, /privacy, /cancellation-refund-policy, /disclaimer, /community-guidelines, /contact, /companion-terms`,
          `- Primary Activities: ${ACTIVITY_SEO_GUIDES.map((a) => `${a.title} (/activities/${a.slug})`).join(', ')}`,
          `- Culture & Guide Articles: ${BLOG_ARTICLES.map((b) => `/blog/${b.slug}`).join(', ')}`,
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
        gender: parsed.data.gender,
        age: parsed.data.age,
        avatar: parsed.data.avatar,
        address: parsed.data.address,
        neighborhood: parsed.data.neighborhood,
        pincode: parsed.data.pincode,
        bio: parsed.data.bio,
        whatsappOptIn: parsed.data.whatsappOptIn,
        whatsappNumber: parsed.data.whatsappNumber || undefined,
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
    '/api/auth/anonymous',
    rateLimit(20),
    asyncHandler(async (req, res) => {
      const parsed = AnonymousRegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Confirm 18+ age and platonic guidelines.',
          },
        });
        return;
      }

      const result = await store.registerAnonymousVisitor({
        name: parsed.data.name || undefined,
        city: parsed.data.city,
        gender: parsed.data.gender,
        age: parsed.data.age,
      });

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
            message: 'Invalid email/phone or password.',
          },
        });
        return;
      }

      const user = toAuthedUser(row);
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

  // Anti-enumeration password recovery trigger (uses Supabase Auth email reset when active)
  app.post(
    '/api/auth/forgot-password',
    rateLimit(8),
    asyncHandler(async (req, res) => {
      const parsed = ForgotPasswordRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid email address required.' } });
        return;
      }
      const sbAnon = getSupabaseAnon();
      if (sbAnon) {
        const redirectBase = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
        await sbAnon.auth
          .resetPasswordForEmail(parsed.data.email.trim().toLowerCase(), {
            redirectTo: `${redirectBase}/`,
          })
          .catch(() => undefined);
      }
      res.json({
        ok: true,
        message:
          'If an account exists for that email, recovery instructions have been dispatched.',
      });
    })
  );

  // Rich User Profile & Credentials Management (Gender, Age, Address, Photos, Bio, Email/Phone/Password)
  app.patch(
    '/api/account/profile',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = UserProfileUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid profile fields.',
          },
        });
        return;
      }

      const updated = await store.updateOwnProfile(req.user!.id, parsed.data);
      if (!updated) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User account not found.' } });
        return;
      }
      res.json({ session: await store.buildSessionPayload(updated) });
    })
  );

  app.patch(
    '/api/account/credentials',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = UserCredentialsUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid credentials payload.',
          },
        });
        return;
      }

      const result = await store.updateOwnCredentials(req.user!.id, parsed.data);
      if (result.conflict) {
        res.status(409).json({ error: { code: 'CONFLICT', message: result.conflict } });
        return;
      }
      if (result.error || !result.user) {
        res.status(400).json({
          error: { code: 'CREDENTIALS_ERROR', message: result.error || 'Unable to update credentials.' },
        });
        return;
      }
      res.json({ session: await store.buildSessionPayload(result.user) });
    })
  );

  // DPDP Privacy: Data Export & Account Deletion (Authenticated + Public Resource)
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

  app.delete(
    '/api/account',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const ok = await store.deleteUserAccountSelf(req.user!.id);
      if (!ok) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Account not found.' } });
        return;
      }
      res.json({ ok: true, deletedAt: new Date().toISOString() });
    })
  );

  app.post(
    '/api/account/deletion-request',
    rateLimit(5),
    asyncHandler(async (req, res) => {
      const parsed = AccountDeletionRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Provide the account email or phone number.' },
        });
        return;
      }
      const created = await store.createPublicDeletionRequest(
        parsed.data.identifier,
        parsed.data.reason || ''
      );
      res.status(201).json({
        ok: true,
        requestId: created.id,
        message: 'Deletion request recorded cleanly and queued for verification.',
      });
    })
  );

  // Mobile Push Notification Device Token Registration (Capacitor FCM)
  app.post(
    '/api/devices/register',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = DeviceTokenSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid push device token required.' } });
        return;
      }
      await store.registerDeviceToken(
        req.user!.id,
        parsed.data.token,
        parsed.data.platform,
        parsed.data.deviceLabel
      );
      res.status(201).json({ ok: true });
    })
  );

  app.delete(
    '/api/devices/:token',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      await store.unregisterDeviceToken(req.user!.id, req.params.token);
      res.json({ ok: true });
    })
  );

  // Public Marketplace Companions (with optional pagination)
  app.get(
    '/api/companions',
    asyncHandler(async (req, res) => {
      const all = await store.listApprovedCompanions();
      const rawLimit = Number(req.query.limit || 0);
      const rawOffset = Math.max(0, Number(req.query.offset || 0));
      if (rawLimit > 0) {
        const sliced = all.slice(rawOffset, rawOffset + Math.min(rawLimit, 100));
        res.json({ companions: sliced, total: all.length, limit: rawLimit, offset: rawOffset });
        return;
      }
      res.json({ companions: all, total: all.length });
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

  // Companion Self-Profile Control (Strict Owner-Linked Companion Workspace)
  app.get(
    '/api/companion/my-profile',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      if (
        req.user!.role !== 'companion' &&
        req.user!.role !== 'moderator' &&
        req.user!.role !== 'admin'
      ) {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Companion host role required.' },
        });
        return;
      }
      const companion = await store.getMyCompanionProfile(req.user!.id);
      res.json({ companion });
    })
  );

  app.patch(
    '/api/companion/my-profile',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      if (
        req.user!.role !== 'companion' &&
        req.user!.role !== 'moderator' &&
        req.user!.role !== 'admin'
      ) {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Companion host role required.' },
        });
        return;
      }
      const parsed = CompanionSelfUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid companion profile update.',
          },
        });
        return;
      }
      const updated = await store.updateMyCompanionProfile(req.user!.id, parsed.data);
      if (!updated) {
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'No linked companion listing found for this account.' },
        });
        return;
      }
      res.json({ companion: updated });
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
      if (req.user!.restrictedBooking) {
        res.status(403).json({
          error: {
            code: 'BOOKING_RESTRICTED',
            message: 'Your booking access is currently restricted by Trust & Safety moderation.',
          },
        });
        return;
      }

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

      const blockedByCompanionId = await store.isBlockedBetweenUsers(req.user!.id, d.companionId);
      const blockedByOwnerId = compRow.ownerUserId
        ? await store.isBlockedBetweenUsers(req.user!.id, compRow.ownerUserId)
        : false;
      if (blockedByCompanionId || blockedByOwnerId) {
        res.status(403).json({
          error: {
            code: 'USER_BLOCKED',
            message: 'You cannot create a booking when a block exists between members.',
          },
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

      const orderId = `ord_${bookingId}_${crypto.randomBytes(2).toString('hex')}`;
      const authResult = await paymentGateway.createGatewayOrder({
        internalOrderId: orderId,
        bookingId,
        amountInr: quote.totalEscrow,
        methodLabel: d.paymentMethod,
        receipt: bookingId,
        notes: { bookingId, customerId: req.user!.id, productType: 'physical_meetup' },
      });

      const methodWithProof =
        d.paymentProofRef && !d.paymentMethod.includes(d.paymentProofRef)
          ? `${d.paymentMethod} • Ref:${d.paymentProofRef}`
          : d.paymentMethod;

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
        paymentMethod: methodWithProof,
        paymentStatus:
          authResult.status === 'pending_verification'
            ? 'pending'
            : authResult.status === 'captured'
              ? 'settled'
              : 'authorized_test',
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

      await store.recordPaymentOrder({
        orderId: authResult.orderId,
        provider: authResult.provider,
        bookingId,
        userId: req.user!.id,
        productType: 'physical_meetup',
        amountInr: quote.totalEscrow,
        status: authResult.status,
        providerOrderId: authResult.providerOrderId,
        upiRef: d.paymentProofRef || '',
        receiptUrl: d.receiptUrl || '',
      });

      const recipientIds = [req.user!.id];
      if (compRow.ownerUserId && compRow.ownerUserId !== req.user!.id) {
        recipientIds.push(compRow.ownerUserId);
      }

      // Dispatch Booking Confirmation notification (In-App + WhatsApp per Admin rules)
      void adminControlStore
        .dispatchEventNotification({
          type: 'booking_confirmed',
          targetUserIds: recipientIds,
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
        paymentOrder: {
          orderId: authResult.orderId,
          provider: authResult.provider,
          providerOrderId: authResult.providerOrderId,
          mode: authResult.mode,
          status: authResult.status,
          amountInr: quote.totalEscrow,
          razorpayKeyId: authResult.razorpayKeyId,
        },
        paymentDisclosure: authResult.disclosure,
      });
    })
  );

  app.post(
    '/api/bookings/:id/reschedule',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = BookingRescheduleSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid date and time required.' } });
        return;
      }
      const row = await store.getBookingRow(req.params.id);
      if (!row) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } });
        return;
      }
      const isOwner = String(row.customer_id) === req.user!.id;
      const ownedCompIds = await store.getOwnedCompanionIds(req.user!.id);
      const isAssignedCompanion = ownedCompIds.includes(String(row.companion_id));
      const isAdmin = req.user!.role === 'admin' || req.user!.role === 'moderator';
      if (!isOwner && !isAssignedCompanion && !isAdmin) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Cannot reschedule another user’s booking.' } });
        return;
      }
      const result = await store.rescheduleBooking(
        req.params.id,
        parsed.data.dateLabel,
        parsed.data.startTime
      );
      if (result.overlap) {
        res.status(409).json({
          error: { code: 'BOOKING_SLOT_UNAVAILABLE', message: 'Requested reschedule slot overlaps with another booking.' },
        });
        return;
      }
      res.json({ ok: true, timeRange: result.timeRange });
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
      const ownedCompIds = await store.getOwnedCompanionIds(req.user!.id);
      const isAssignedCompanion = ownedCompIds.includes(String(row.companion_id));
      const isAdmin = req.user!.role === 'admin' || req.user!.role === 'moderator';
      if (!isOwner && !isAssignedCompanion && !isAdmin) {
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

  // Safety-Moderated Chat (with pagination, participant scoping & block enforcement)
  app.get(
    '/api/messages',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const all = await store.listMessages();
      let scoped = all;
      if (req.user!.role !== 'admin' && req.user!.role !== 'moderator') {
        const userBookings = await store.listBookingsForUser(req.user!);
        const allowedIds = new Set(userBookings.map((b) => b.id));
        if (req.user!.id === 'usr-aarav-demo' || req.user!.id === 'usr-aanya-demo') {
          allowedIds.add('STH-JP-8842');
        }
        scoped = all.filter((m) => Boolean(m.bookingId && allowedIds.has(m.bookingId)));
      }
      const rawLimit = Number(req.query.limit || 0);
      const rawOffset = Math.max(0, Number(req.query.offset || 0));
      if (rawLimit > 0) {
        res.json({
          messages: scoped.slice(rawOffset, rawOffset + Math.min(rawLimit, 200)),
          total: scoped.length,
        });
        return;
      }
      res.json({ messages: scoped, total: scoped.length });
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

      const booking = await store.getBookingRow(parsed.data.bookingId);
      if (booking) {
        const companionId = String(booking.companion_id || '');
        const ownedCompIds = await store.getOwnedCompanionIds(req.user!.id);
        const isParticipant =
          String(booking.customer_id) === req.user!.id ||
          ownedCompIds.includes(companionId) ||
          req.user!.role === 'admin' ||
          req.user!.role === 'moderator';
        if (!isParticipant) {
          res.status(403).json({
            error: {
              code: 'FORBIDDEN',
              message: 'Cannot post messages to a booking you do not participate in.',
            },
          });
          return;
        }
        const comp = await store.getApprovedCompanionRow(companionId);
        const otherUserId =
          String(booking.customer_id) === req.user!.id
            ? comp?.ownerUserId || companionId
            : String(booking.customer_id);
        const blockedByComp = companionId
          ? await store.isBlockedBetweenUsers(req.user!.id, companionId)
          : false;
        const blockedByUser = otherUserId
          ? await store.isBlockedBetweenUsers(req.user!.id, otherUserId)
          : false;
        if (blockedByComp || blockedByUser) {
          res.status(403).json({
            error: {
              code: 'BLOCKED_MESSAGING',
              message: 'Messaging is disabled because one participant blocked the other.',
            },
          });
          return;
        }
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

  // User Safety: Reporting & Blocking
  app.get(
    '/api/blocks',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      res.json({ blockedUserIds: await store.listBlockedUsers(req.user!.id) });
    })
  );

  app.post(
    '/api/blocks/:userId',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      if (req.params.userId === req.user!.id) {
        res.status(400).json({ error: { code: 'INVALID_TARGET', message: 'Cannot block yourself.' } });
        return;
      }
      const parsed = BlockUserSchema.safeParse(req.body || {});
      await store.blockUser(req.user!.id, req.params.userId, parsed.success ? parsed.data.reason : '');
      res.status(201).json({ ok: true, blockedUserId: req.params.userId });
    })
  );

  app.delete(
    '/api/blocks/:userId',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      await store.unblockUser(req.user!.id, req.params.userId);
      res.json({ ok: true, unblockedUserId: req.params.userId });
    })
  );

  app.post(
    '/api/reports',
    requireAuth,
    rateLimit(10),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = ReportCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid report details.' },
        });
        return;
      }
      const report = await store.createUserReport({
        reporterUserId: req.user!.id,
        ...parsed.data,
      });
      res.status(201).json({ report });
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
    asyncHandler(async (req: AuthedRequest, res) => {
      const owned = await store.getOwnedCompanionIds(req.user!.id);
      if (
        req.user!.role !== 'companion' &&
        req.user!.role !== 'admin' &&
        req.user!.role !== 'moderator' &&
        owned.length === 0
      ) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Companion host or administrator permissions required to respond to incoming requests.',
          },
        });
        return;
      }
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

  // Real Razorpay Order Creation, Checkout Signature Verification & Signed Webhook Capture
  app.post(
    '/api/payments/orders',
    requireAuth,
    rateLimit(15),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = RazorpayCreateOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid order payload.' } });
        return;
      }
      const d = parsed.data;
      let amountInr = 0;

      if (d.productType === 'physical_meetup') {
        if (!d.bookingId) {
          res.status(400).json({ error: { code: 'BOOKING_REQUIRED', message: 'bookingId required.' } });
          return;
        }
        const bk = await store.getBookingRow(d.bookingId);
        if (!bk || String(bk.customer_id) !== req.user!.id) {
          res.status(404).json({ error: { code: 'BOOKING_NOT_FOUND', message: 'Booking not found.' } });
          return;
        }
        amountInr = Number(bk.escrow_amount_inr ?? bk.escrow_amount ?? 0);
      } else {
        if (!d.planKey) {
          res.status(400).json({ error: { code: 'PLAN_REQUIRED', message: 'planKey required.' } });
          return;
        }
        const plans = await store.listActivePlans();
        const plan = plans.find((p) => p.key === d.planKey);
        if (!plan) {
          res.status(404).json({ error: { code: 'PLAN_NOT_FOUND', message: 'Plan not found.' } });
          return;
        }
        amountInr = d.billingCycle === 'annual' ? plan.annualPriceInr : plan.monthlyPriceInr;
      }

      const internalOrderId = `ord_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      const gwOrder = await paymentGateway.createGatewayOrder({
        internalOrderId,
        bookingId: d.bookingId,
        amountInr,
        methodLabel: 'razorpay',
        receipt: d.bookingId || d.planKey || internalOrderId,
        notes: {
          userId: req.user!.id,
          productType: d.productType,
          ...(d.planKey ? { planKey: d.planKey } : {}),
        },
      });

      const savedOrder = await store.recordPaymentOrder({
        orderId: gwOrder.orderId,
        provider: gwOrder.provider,
        bookingId: d.bookingId,
        userId: req.user!.id,
        productType: d.productType,
        planKey: d.planKey,
        amountInr,
        status: gwOrder.status,
        providerOrderId: gwOrder.providerOrderId,
      });

      res.status(201).json({
        order: savedOrder,
        mode: gwOrder.mode,
        razorpayKeyId: gwOrder.razorpayKeyId,
        disclosure: gwOrder.disclosure,
      });
    })
  );

  app.post(
    '/api/payments/razorpay/verify',
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = RazorpayVerifyPaymentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Payment verification fields required.' } });
        return;
      }
      const order = await store.getPaymentOrder(parsed.data.orderId);
      if (!order || order.userId !== req.user!.id) {
        res.status(404).json({ error: { code: 'ORDER_NOT_FOUND', message: 'Payment order not found.' } });
        return;
      }
      if (!paymentGateway.verifyCheckoutSignature(parsed.data)) {
        res.status(401).json({ error: { code: 'INVALID_PAYMENT_SIGNATURE', message: 'Payment signature mismatch.' } });
        return;
      }
      const verified = await store.markPaymentOrderVerified({
        orderId: order.orderId,
        providerPaymentId: parsed.data.razorpayPaymentId,
        actorId: req.user!.id,
      });
      res.json({ ok: true, order: verified });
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
      const bodyObj = (req.body || {}) as {
        event?: string;
        payload?: {
          payment?: { entity?: { id?: string; order_id?: string } };
        };
      };
      const eventType = String(bodyObj.event || 'payment.captured');
      const inserted = await store.recordPaymentEvent(eventId, 'razorpay', eventType, 'verified');

      const paymentEntity = bodyObj.payload?.payment?.entity;
      if (inserted && paymentEntity?.order_id && eventType === 'payment.captured') {
        await store.markPaymentOrderVerified({
          orderId: paymentEntity.order_id,
          providerPaymentId: paymentEntity.id || '',
          actorId: 'webhook:razorpay',
          note: `Settled via Razorpay webhook ${eventId}`,
        });
      }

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

  // Admin Full Users & Visitors Management Console (with pagination)
  app.get(
    '/api/admin/users',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const all = await store.listAllUsersAdmin();
      const rawLimit = Number(req.query.limit || 0);
      const rawOffset = Math.max(0, Number(req.query.offset || 0));
      if (rawLimit > 0) {
        res.json({
          users: all.slice(rawOffset, rawOffset + Math.min(rawLimit, 200)),
          total: all.length,
        });
        return;
      }
      res.json({ users: all, total: all.length });
    })
  );

  app.post(
    '/api/admin/users',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminUserCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid user payload.',
          },
        });
        return;
      }

      if ((parsed.data.role === 'admin' || parsed.data.role === 'moderator') && req.user!.role !== 'admin') {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Only a full administrator can create admin or moderator accounts.' },
        });
        return;
      }

      const result = await store.createAdminUser(parsed.data, req.user!.displayName);
      if (result.conflict || !result.user) {
        res.status(409).json({
          error: { code: 'USER_CONFLICT', message: result.conflict || 'User already exists.' },
        });
        return;
      }
      res.status(201).json({ user: result.user });
    })
  );

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminUserUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid user update fields.',
          },
        });
        return;
      }

      if (parsed.data.role !== undefined && req.user!.role !== 'admin') {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Only a full administrator can assign or alter user roles.' },
        });
        return;
      }

      const result = await store.updateAdminUser(req.params.id, parsed.data, req.user!.displayName);
      if (result.notFound) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User record not found.' } });
        return;
      }
      if (result.conflict) {
        res.status(409).json({ error: { code: 'USER_CONFLICT', message: result.conflict } });
        return;
      }
      res.json({ user: result.user });
    })
  );

  app.delete(
    '/api/admin/users/:id',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      if (req.params.id === req.user!.id) {
        res.status(400).json({
          error: { code: 'SELF_DELETE_BLOCKED', message: 'Cannot delete your active admin session account.' },
        });
        return;
      }
      const hardDelete = String(req.query.permanent || '').toLowerCase() === 'true';
      if (hardDelete && req.user!.role !== 'admin') {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Only full administrators can permanently delete records.' },
        });
        return;
      }
      const ok = await store.deleteAdminUser(req.params.id, hardDelete, req.user!.displayName);
      if (!ok) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User record not found.' } });
        return;
      }
      res.json({ ok: true, id: req.params.id, hardDelete });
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

      const modRes = await store.moderateCompanion(
        req.params.id,
        parsed.data.status,
        parsed.data.reason,
        req.user!.displayName
      );
      if (!modRes.ok) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Companion record not found.' } });
        return;
      }
      if (modRes.ownerUserId) {
        const statusLabel = parsed.data.status.replace('_', ' ').toUpperCase();
        void adminControlStore
          .dispatchEventNotification({
            type: 'companion_moderation',
            targetUserIds: [modRes.ownerUserId],
            vars: {
              companionName: modRes.name || 'Companion Listing',
              statusLabel,
              reason: parsed.data.reason,
            },
            ctaLabel: 'Open Companion Hub',
            ctaRoute: '/dashboard',
          })
          .catch((err) => console.warn('[Notify] companion_moderation skipped:', err));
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
    requireStrictAdmin,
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

  // ---------------- ADMIN MAP SERVICE CONTROL CENTER ----------------
  app.get(
    '/api/admin/map-config',
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ mapConfig: await adminControlStore.getMapConfig() });
    })
  );

  app.put(
    '/api/admin/map-config',
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = MapConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid map configuration.',
          },
        });
        return;
      }
      const saved = await adminControlStore.saveMapConfig(parsed.data, req.user!.displayName);
      res.json({ mapConfig: saved });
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
    requireStrictAdmin,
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
    requireStrictAdmin,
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
    requireStrictAdmin,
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
    requireStrictAdmin,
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
        targetUserIds: d.targetUserIds,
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
        `Sent "${d.title}" to ${d.targetAudience} (inApp=${result.deliveredInApp}, waSent=${result.whatsappDispatched}, waManual=${result.manualLinksGenerated})`
      );
      res.status(201).json(result);
    })
  );

  app.post(
    '/api/admin/notifications/logs/:id/retry',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const retried = await adminControlStore.retryWhatsappLog(req.params.id, req.user!.displayName);
      if (!retried) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Dispatch log not found.' } });
        return;
      }
      res.json({ log: retried });
    })
  );

  // Admin Manual UPI Payment Verification & Gateway Refunds (Strict Admin Only)
  app.post(
    '/api/admin/payments/:orderId/decision',
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminPaymentDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid decision & note required.' } });
        return;
      }
      const updated = await store.decideManualPaymentOrderAdmin(
        req.params.orderId,
        parsed.data.decision,
        parsed.data.note,
        req.user!.displayName
      );
      if (!updated) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Payment order not found.' } });
        return;
      }
      res.json({ order: updated });
    })
  );

  app.post(
    '/api/admin/payments/:orderId/refund',
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminRefundSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid refund reason required.' } });
        return;
      }
      const order = await store.getPaymentOrder(req.params.orderId);
      if (!order) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Payment order not found.' } });
        return;
      }
      const refundAmount = parsed.data.amountInr ?? order.amountInr;
      if (refundAmount > order.amountInr) {
        res.status(400).json({
          error: { code: 'INVALID_REFUND_AMOUNT', message: 'Refund amount cannot exceed original order total.' },
        });
        return;
      }
      const gwRefund = await paymentGateway.initiateRefund({
        providerPaymentId: order.providerPaymentId,
        amountInr: refundAmount,
        reason: parsed.data.reason,
      });
      const refund = await store.createRefundAdmin({
        orderId: order.orderId,
        amountInr: refundAmount,
        reason: parsed.data.reason,
        providerRefundId: gwRefund.providerRefundId,
        actorName: req.user!.displayName,
        isPartial: refundAmount < order.amountInr,
      });
      res.status(201).json({ refund, mode: gwRefund.mode });
    })
  );

  // Admin & Moderator Safety Reports Review
  app.post(
    '/api/admin/reports/:id/decision',
    requireAuth,
    requireAdmin,
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = AdminReportDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid report resolution required.' } });
        return;
      }
      const updated = await store.decideReportAdmin(
        req.params.id,
        parsed.data.status,
        parsed.data.resolutionNote,
        req.user!.displayName,
        Boolean(parsed.data.suspendTargetUser)
      );
      if (!updated) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Report record not found.' } });
        return;
      }
      res.json({ report: updated });
    })
  );

  if (options?.enableSsrHtml || process.env.VERCEL === '1') {
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const lastSeg = req.path.split('/').pop() || '';
      if (lastSeg.includes('.')) {
        next();
        return;
      }
      try {
        const origin = resolveRequestOrigin(req);
        let companions = INITIAL_COMPANIONS;
        if (req.path.startsWith('/companions/')) {
          const slug = req.path.slice('/companions/'.length).replace(/\/+$/, '');
          if (slug) {
            try {
              const match = await store.getApprovedCompanionBySlugOrId(slug);
              if (match) {
                companions = [match, ...INITIAL_COMPANIONS.filter((c) => c.id !== match.id)];
              }
            } catch {
              // Keep static catalog fallback for crawler reliability
            }
          }
        }
        const search = req.originalUrl.includes('?')
          ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
          : '';
        const template = loadBuiltHtmlTemplate();
        const html = renderRouteSeoHtml(template, req.path, search, origin, companions);
        res.setHeader(
          'Cache-Control',
          'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
        );
        res.type('text/html; charset=utf-8').send(html);
      } catch (err) {
        next(err);
      }
    });
  }

  app.use((err: unknown, req: AuthedRequest, res: Response, _next: NextFunction) => {
    const requestId = req.requestId || crypto.randomBytes(6).toString('hex');
    console.error(`[Yaarova Server Error] [reqId=${requestId}] ${req.method} ${req.path}:`, err);

    const errMsg = err instanceof Error ? err.message : String(err || '');
    const lowerErr = errMsg.toLowerCase();

    if (err instanceof Error && err.message === 'STORAGE_UNAVAILABLE') {
      res.status(503).json({
        error: {
          code: 'STORAGE_NOT_CONFIGURED',
          message:
            'Database configuration is missing on the server. Configure SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY).',
        },
        errorCode: 'STORAGE_NOT_CONFIGURED',
        requestId,
      });
      return;
    }

    if (
      lowerErr.includes('unregistered api key') ||
      lowerErr.includes('invalid api key') ||
      lowerErr.includes('supabase admin_credentials error') ||
      lowerErr.includes('supabase admin user check error') ||
      lowerErr.includes('permission denied') ||
      lowerErr.includes('schema cache') ||
      lowerErr.includes('pgrst')
    ) {
      res.status(503).json({
        error: {
          code: 'SUPABASE_CONFIGURATION_ERROR',
          message: lowerErr.includes('api key')
            ? 'Supabase rejected the server API key. Update SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY in Vercel and redeploy.'
            : 'Database service unavailable or migration pending in Supabase.',
        },
        errorCode: 'SUPABASE_CONFIGURATION_ERROR',
        requestId,
      });
      return;
    }

    if (err instanceof Error && err.message.includes('SESSION_SECRET')) {
      res.status(503).json({
        error: {
          code: 'SESSION_SECRET_MISSING',
          message: 'Server session signing secret is not configured.',
        },
        errorCode: 'SESSION_SECRET_MISSING',
        requestId,
      });
      return;
    }

    res.status(500).json({
      error: 'Internal server error',
      message: 'An unexpected server error occurred. Please try again shortly.',
      requestId,
    });
  });

  return app;
}
