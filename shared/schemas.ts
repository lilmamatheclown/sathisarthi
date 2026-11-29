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
  paymentMethod: z.string().trim().min(2).max(80),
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
});
