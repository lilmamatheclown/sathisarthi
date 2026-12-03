import type { LegalIdentityConfig } from '../../shared/legalConfig';
import type { LegalDocKey, PaymentConfig } from '../types/sathi';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocumentDefinition {
  key: LegalDocKey;
  shortLabel: string;
  path: string;
  title: string;
  subtitle: string;
  summaryPoints: string[];
  sections: LegalSection[];
}

export function formatIdentityField(value: string | undefined, fallbackLabel = 'Pending Operator Configuration'): string {
  return value && value.trim().length > 0 ? value.trim() : `[${fallbackLabel}]`;
}

export function buildAllLegalDocuments(params: {
  identity: LegalIdentityConfig;
  paymentConfig: PaymentConfig;
  paymentMode?: 'live' | 'sandbox';
}): Record<LegalDocKey, LegalDocumentDefinition> {
  const { identity, paymentConfig, paymentMode = 'sandbox' } = params;
  const entityDisplay = identity.legalEntityName
    ? `${identity.legalEntityName}${identity.legalEntityType ? ` (${identity.legalEntityType})` : ''}`
    : `${identity.brandName} Platform Operator [Business Entity Configuration Pending]`;
  const jurisdictionDisplay = identity.governingJurisdiction || '[Governing Indian State/City Jurisdiction Pending Configuration]';
  const supportEmailDisplay = formatIdentityField(identity.supportEmail, 'Support Email Pending Configuration');
  const refundEmailDisplay = formatIdentityField(identity.refundEmail, 'Refund Email Pending Configuration');
  const privacyEmailDisplay = formatIdentityField(identity.privacyEmail, 'Privacy Email Pending Configuration');
  const grievanceOfficerDisplay = identity.grievanceOfficerName
    ? `${identity.grievanceOfficerName} (${identity.grievanceOfficerDesignation})`
    : '[Grievance Officer Details Pending Configuration]';
  const paymentModeLabel =
    paymentMode === 'live'
      ? 'Live Razorpay Checkout / Manual UPI Verification (per method selected)'
      : 'Sandbox / Test Mode + Manual UPI Verification Pending Mode (no live gateway charge occurs in sandbox mode)';

  return {
    terms: {
      key: 'terms',
      shortLabel: 'Terms & Conditions',
      path: '/terms',
      title: 'Terms & Conditions of Use',
      subtitle:
        'Contractual marketplace terms governing customer bookings, verified companion listings, payments, safety rules, and dispute resolution on SathiSarthi.',
      summaryPoints: [
        '18+ adults only; strictly platonic social hangouts in open public venues.',
        'SathiSarthi operates as a marketplace intermediary connecting customers with independent companions.',
        'All prices, platform service fees, and GST are itemized transparently prior to payment authorization.',
      ],
      sections: [
        {
          id: 'introduction',
          heading: '1. Introduction & Acceptance',
          paragraphs: [
            `Welcome to ${identity.brandName} (${identity.tagline}), accessible at ${identity.websiteUrl}. These Terms & Conditions govern your access to and use of our website, web application, booking tools, moderated messaging, and related services.`,
            `Operator Identity: ${entityDisplay}. By creating an account, browsing companion listings, submitting an onboarding application, or initiating a booking, you agree to be bound by these Terms, our Privacy Policy (/privacy), Cancellation & Refund Policy (/cancellation-refund-policy), Disclaimer (/disclaimer), and Community Guidelines (/community-guidelines).`,
          ],
        },
        {
          id: 'eligibility',
          heading: '2. Eligibility (18+ Adults Only)',
          paragraphs: [
            'Access to SathiSarthi accounts, bookings, and companion hosting is strictly limited to individuals who are at least 18 years of age and legally competent to enter into a binding contract under the Indian Contract Act, 1872.',
          ],
          bullets: [
            'Minors (persons under 18 years) are strictly prohibited from creating accounts, booking companions, or accompanying meetups.',
            'You must provide accurate registration information and complete applicable identity/liveness verification steps.',
            'Impersonation, forged identity credentials, and misleading profile representations result in immediate termination.',
          ],
        },
        {
          id: 'nature-of-platform',
          heading: '3. Nature of the Marketplace & Strictly Platonic Boundaries',
          paragraphs: [
            'SathiSarthi acts as an online marketplace intermediary that connects registered customers with independent companion hosts for respectful, non-romantic, strictly platonic social company in public places (such as open cafés, cinemas, bookstores, heritage walks, art galleries, shopping malls, and formal social events).',
            'SathiSarthi is not a dating platform, matrimonial bureau, adult entertainment site, or escort agency. At the same time, paid bookings are genuine commercial service transactions subject to transparent pricing, tax invoicing rules where applicable, and consumer protection disclosures.',
          ],
          bullets: [
            'Strictly prohibited: sexual services, paid intimacy, erotic content, escort arrangements, exploitation, coercion, harassment, or any unlawful act.',
            'Every session must take place solely in open, accessible public venues — private apartments, residences, closed rooms, and hotel rooms are forbidden.',
          ],
        },
        {
          id: 'user-accounts',
          heading: '4. User Accounts, Security & Deletion',
          paragraphs: [
            'You may register using Email + Password, Mobile (+91) + Password / OTP, or an Anonymous 18+ Visitor session with limited features. You are solely responsible for maintaining confidentiality of your credentials and all activities occurring under your session.',
          ],
          bullets: [
            'Do not create duplicate accounts to bypass a suspension, block, or booking restriction.',
            'SathiSarthi reserves the right to restrict booking access, suspend, or permanently terminate accounts exhibiting policy violations, chargeback abuse, or safety risks.',
            'You may export your personal data in JSON format from Dashboard → Trust & KYC Tiers or request permanent account erasure at /delete-account.',
          ],
        },
        {
          id: 'companion-responsibilities',
          heading: '5. Companion Host Responsibilities (Summary)',
          paragraphs: [
            'Companions operate as independent service providers rather than employees or agents of SathiSarthi. Additional detailed terms apply under /companion-terms.',
          ],
          bullets: [
            'Maintain accurate photographs, biographical details, city hub, languages, hourly rates, and real-time booking availability.',
            'Abide strictly by public-venue rules, polite platonic etiquette, and platform moderation checks.',
            'Never solicit cash-at-table payments, private phone numbers, off-platform chat handles, or private locations.',
          ],
        },
        {
          id: 'booking-conditions',
          heading: '6. Booking Lifecycle, Rescheduling & Verification',
          paragraphs: [
            'Bookings follow a defined server-validated state lifecycle: Requested → Upcoming → Live (verified public venue arrival) → Past (completed), or Cancelled / Declined.',
          ],
          bullets: [
            `Minimum session duration (${paymentConfig.minBookingHours} hours default) and hourly rate (₹${paymentConfig.platformFeeInr ? 'transparent INR rate' : 'per host listing'}) are shown before confirmation.`,
            'Overlap protection prevents double-booking an identical companion date and start-time slot.',
            'Rescheduling is available through Dashboard while a booking remains Upcoming, subject to companion availability and absence of slot conflicts.',
            'If a participant fails to appear at the agreed public venue without prior cancellation notice, moderation review applies per the Cancellation & Refund Policy.',
          ],
        },
        {
          id: 'pricing-and-payments',
          heading: '7. Pricing, Taxes, Memberships & Active Payment Modes',
          paragraphs: [
            `Total checkout amounts are computed server-side from the companion's hourly rate multiplied by booked hours, plus the configured platform service fee (currently ₹${paymentConfig.platformFeeInr}) and applicable GST on the platform fee (currently ${paymentConfig.gstPercent}%). Zero undisclosed fees are added after confirmation.`,
            `Current Deployment Payment Mode: ${paymentModeLabel}. Manual UPI / bank reference submissions remain marked "pending_verification" until independently verified by an administrator.`,
            'Customer and Companion membership plans (Monthly or Annual cycles) operate on explicit term activation / one-time checkout orders without forced recurring auto-debit traps. Active memberships can be cancelled or downgraded cleanly in one click.',
            'For failed transactions, duplicate debits, or settlement discrepancies, contact us immediately at ' + refundEmailDisplay + ' or via /contact with your order ID and UTR.',
          ],
        },
        {
          id: 'refunds-cross-ref',
          heading: '8. Cancellations & Refunds',
          paragraphs: [
            'All booking cancellations, companion declines, membership cancellations, duplicate payment reversals, and refund timelines are governed exclusively by our Cancellation & Refund Policy (/cancellation-refund-policy). Nothing in these Terms overrides your statutory rights under that policy or Indian consumer law.',
          ],
        },
        {
          id: 'reviews-ugc',
          heading: '9. Reviews & User-Generated Content',
          paragraphs: [
            'Completed meetup reviews (/review) may only be submitted by genuine participants for real bookings. Fake, coerced, defamatory, or sexually explicit reviews are prohibited and subject to moderation removal. Users grant SathiSarthi a limited license to display uploaded profile images and permitted descriptions strictly to operate and moderate the marketplace, and warrant they hold legal rights to any media uploaded.',
          ],
        },
        {
          id: 'safety-conduct',
          heading: '10. Prohibited Conduct & Safety Enforcement',
          paragraphs: [
            'Harassment, stalking, doxxing, non-consensual photography, threats, extortion, impersonation, fraudulent UTR submissions, private hotel/home requests, or bypassing moderated chat via personal numbers will result in immediate account suspension and potential reporting to appropriate legal authorities.',
          ],
        },
        {
          id: 'disputes-and-law',
          heading: '11. Restrictions, Appeals, Liability & Governing Law',
          paragraphs: [
            'Members restricted or suspended by moderation may submit a written appeal within 15 days through our Grievance Redressal Desk (/contact).',
            'To the maximum extent permitted under applicable law, SathiSarthi does not waive mandatory statutory consumer rights, liability for intentional misconduct, or statutory obligations that cannot legally be excluded. Subject to mandatory consumer protections, SathiSarthi’s aggregate contractual liability arising from any single booking shall not exceed the total fees actually paid through the platform for that booking.',
            `These Terms are governed by the laws of India, with exclusive jurisdiction vested in competent courts at ${jurisdictionDisplay}.`,
          ],
        },
      ],
    },

    privacy: {
      key: 'privacy',
      shortLabel: 'Privacy Policy',
      path: '/privacy',
      title: 'Privacy Policy & DPDP Act 2023 Compliance Notice',
      subtitle:
        'Exact transparency on what personal data SathiSarthi collects in code, why we collect it, our audited service providers, location behavior, and your DPDP rights.',
      summaryPoints: [
        'We do not publish personal phone numbers, legal names, Aadhaar numbers, or home addresses on public companion pages.',
        'GPS location is requested ONLY when you tap "Locate Me" or "Venue Check-In" — zero continuous background GPS tracking.',
        'No Google Analytics, Facebook/Meta ad pixels, or third-party behavioral advertising trackers are active.',
      ],
      sections: [
        {
          id: 'data-collected',
          heading: '1. Exact Information Collected in Our Systems',
          paragraphs: [
            `Data Fiduciary Notice: ${entityDisplay}. Privacy Inquiries: ${privacyEmailDisplay}. Based on a direct audit of SathiSarthi’s database schema and APIs, we process only the following categories:`,
          ],
          bullets: [
            'Account Information: Display alias, optional legal name (private), email address, mobile number (+91), hashed password (scrypt salted digest), age affirmation, platonic consent flag, account role, and session token hashes.',
            'Profile Information: Gender, age (18+), pronouns, date of birth (if provided), city hub, broad neighborhood area, pincode, bio, profession, interests, languages, looking-for note, uploaded avatar/gallery images, and companion activity schedules.',
            'Identity & Verification Records: Verification tier, KYC status (Pending / Under Review / KYC Verified / Suspended), facial liveness completion boolean, and moderation notes. Raw government ID scans are not exposed on public companion directories.',
            'Location Information: Broad metro hub & selected public venue coordinates are used for discovery and maps. Browser GPS geolocation (navigator.geolocation.getCurrentPosition) is invoked strictly on explicit user action when checking proximity or logging a venue check-in. Continuous background GPS tracking is not performed.',
            'Transaction Records: Booking IDs, duration, itemized INR fee & GST breakdown, Razorpay order/payment IDs (when live Razorpay is active), submitted manual UPI UTR numbers, optional uploaded payment receipts, refund records, and membership plan history.',
            'Communications & Safety Records: Moderated in-app chat messages (automatically filtered for phone numbers and off-app phrases), WhatsApp alert opt-in preference & mobile number, user safety reports, submitted evidence images, block lists, emergency contact name/number (optional), support tickets, and admin audit logs.',
          ],
        },
        {
          id: 'data-usage',
          heading: '2. How Your Personal Data Is Used',
          paragraphs: [
            'We process personal data strictly under consent and legitimate marketplace necessity under India’s Digital Personal Data Protection (DPDP) Act, 2023:',
          ],
          bullets: [
            'Account creation, cryptographic authentication, and session security.',
            'Rendering public companion discovery profiles (display alias, city, broad neighborhood, rates — excluding private contact details).',
            'Enforcing slot conflict checks, computing itemized pricing, verifying manual/gateway payments, and issuing refunds.',
            'Running deterministic safety moderation on chat messages and maintaining safety block/report workflows.',
            'Sending transactional booking or safety updates in-app or via user-approved WhatsApp preferences.',
            'Fulfilling statutory tax, accounting, fraud-prevention, and lawful compliance obligations.',
          ],
        },
        {
          id: 'third-parties',
          heading: '3. Audited Third-Party Service Providers & Data Sharing',
          paragraphs: [
            'We never sell your personal data to brokers or marketers. Only the following technical service providers receive limited data strictly necessary to operate SathiSarthi (and only when configured):',
          ],
          bullets: [
            'Supabase (PostgreSQL Database, Authentication & Storage): Stores application records, auth accounts (when Email/Phone OTP or Supabase Auth is used), and uploaded media under Row-Level Security.',
            'Vercel Inc. (Cloud Hosting & Serverless Edge): Serves the web interface and serverless Express API runtime and standard HTTP security logs.',
            'Razorpay Software Pvt. Ltd. (Payment Processing — when Live Keys Configured): Receives order amount (INR), receipt reference, and user ID metadata solely to process authorized checkout payments or refunds.',
            'Map & Tile Providers (Carto / OpenStreetMap / Esri / OpenTopoMap, or Google Maps / Mapbox / MapTiler / Stadia Maps if selected by Admin): Receive tile viewport coordinates and map display requests; your private identity is not transmitted to map tile servers.',
            'WhatsApp Delivery (User-initiated wa.me links by default; Meta WhatsApp Cloud API or configured HTTPS webhook only if enabled by Operator): Delivers booking/safety alerts to opted-in phone numbers.',
            'Google Fonts CDN: Serves interface typography fonts; no personal account profile fields are shared.',
            'No Ad Pixels or Behavioral Analytics: SathiSarthi does not embed Google Analytics, Meta Pixel, or third-party ad-retargeting trackers. Local browser storage (localStorage / PWA cache) stores theme preference and session auth tokens while explicitly excluding private API responses.',
          ],
        },
        {
          id: 'security-retention',
          heading: '4. Data Security & Retention Periods',
          paragraphs: [
            'Passwords are salted and hashed using Node.js scrypt; session tokens are HMAC-SHA256 signed and stored as SHA-256 hashes; database tables enforce Supabase Row-Level Security. Account & profile data are retained while your account remains active. Financial order, refund, and safety audit ledgers required under statutory Indian tax and dispute rules may be retained in anonymized or restricted archival form even after profile deletion.',
          ],
        },
        {
          id: 'dpdp-rights',
          heading: '5. Your Rights Under India DPDP Act 2023',
          paragraphs: [
            'Every registered member holds clear self-service rights:',
          ],
          bullets: [
            'Right to Access & Portability: Download a complete JSON copy of your profile, bookings, reports, and messages anytime inside Dashboard → Trust & KYC Tiers.',
            'Right to Correction & Withdrawal: Update or remove profile fields, photos, and WhatsApp preferences anytime inside Dashboard → Profile Studio.',
            'Right to Erasure: Permanently delete your account & profile credentials in 1 click inside Dashboard or submit a public erasure request at /delete-account.',
            `Right to Grievance Redressal: Escalate any privacy concern directly to ${grievanceOfficerDisplay} at ${privacyEmailDisplay}.`,
          ],
        },
      ],
    },

    'cancellation-refund-policy': {
      key: 'cancellation-refund-policy',
      shortLabel: 'Cancellation & Refunds',
      path: '/cancellation-refund-policy',
      title: 'Cancellation, Refund & Settlement Policy',
      subtitle:
        'Clear, non-deceptive rules for booking cancellations, companion no-shows, failed/duplicate payments, membership plans, and refund timelines.',
      summaryPoints: [
        'Cancel 4+ hours before scheduled start time for a 100% booking refund.',
        'If a companion declines or cancels an upcoming slot, you receive an automatic 100% refund.',
        'Memberships cancel cleanly in 1 click without retention tricks or dark patterns.',
      ],
      sections: [
        {
          id: 'booking-cancellations',
          heading: '1. Physical Social Hangout Bookings',
          paragraphs: [
            'Because companion time slots are reserved exclusively upon confirmation, fair cancellation windows protect both customers and independent hosts:',
          ],
          bullets: [
            '4 Hours or More Before Start Time: Eligible for a 100% refund of the total booking amount paid.',
            'Companion Decline or Cancellation: If your selected companion declines a request or becomes unavailable before session start, 100% of the amount paid is refunded automatically.',
            'Less Than 4 Hours Before Start / Customer No-Show: Late cancellations or unnotified no-shows after arriving at/starting the window are reviewed case-by-case; platform service fees and host compensation for blocked time may be retained where the host arrived on time at the verified public venue.',
            'Early Termination Due to Boundary Violation: If a meetup ends early because one participant violated the Strictly Platonic Charter, Safety Team investigation determines full refund (to affected victim) and potential permanent ban of the offender.',
          ],
        },
        {
          id: 'payment-modes-refunds',
          heading: '2. Sandbox vs Manual UPI vs Live Razorpay Refunds',
          paragraphs: [
            `Current Platform Payment Mode: ${paymentModeLabel}. Refunds behave transparently according to the method actually used:`,
          ],
          bullets: [
            'Sandbox / Test Mode Bookings: Marked immediately as refunded in the booking/payment ledger because no real bank money was debited.',
            'Live Razorpay Payments (Cards / UPI / NetBanking): Refunds are initiated via Razorpay Refund API back to the original payment source and typically reflect in 3–7 business days depending on your issuing bank.',
            'Verified Manual UPI / QR Transfers: Once verified by Admin, refunds are returned via UPI/IMPS within 3–5 business days after verification of source UTR and payee details.',
          ],
        },
        {
          id: 'failed-duplicate',
          heading: '3. Failed or Duplicate Transactions',
          paragraphs: [
            'If money was debited from your bank account during a failed booking request or charged twice for the same booking ID, share your Booking ID, Order ID, and bank UTR/RRN to ' + refundEmailDisplay + ' or via /contact. Confirmed duplicate debits are reconciled and reversed in full.',
          ],
        },
        {
          id: 'memberships',
          heading: '4. Membership & Subscription Cancellation Rules',
          paragraphs: [
            'Customer and Companion membership plans are billed strictly for the chosen monthly or annual term on explicit confirmation — without deceptive auto-renewal traps. You may downgrade or cancel your plan anytime in 1 click. Unused inquiry credits expire at the end of the active term; where an accidental paid plan purchase has zero inquiry/booking usage within 48 hours of payment, contact ' + refundEmailDisplay + ' for a full courtesy reversal review.',
          ],
        },
      ],
    },

    disclaimer: {
      key: 'disclaimer',
      shortLabel: 'Disclaimer',
      path: '/disclaimer',
      title: 'Platform, Verification & Liability Disclaimer',
      subtitle:
        'Honest disclosures on intermediary role, scope of verification checks, payment mode status, personal safety responsibility, and cultural disambiguation.',
      summaryPoints: [
        'KYC & Liveness badges confirm checks performed at a point in time — never an absolute guarantee of future human conduct.',
        'SathiSarthi is not a dating, matrimony, or adult service, and has no affiliation with unrelated anime/manga franchises.',
        'Sandbox/test checkout mode never processes live funds until production payment gateway keys are configured.',
      ],
      sections: [
        {
          id: 'intermediary-role',
          heading: '1. Marketplace Intermediary Role',
          paragraphs: [
            'SathiSarthi provides software technology enabling adults (18+) to discover and schedule platonic public hangouts with independent companion hosts. Companions are independent third parties and are not employees, legal representatives, medical professionals, or security personnel of SathiSarthi.',
          ],
        },
        {
          id: 'verification-limits',
          heading: '2. Scope & Limits of Verification Badges',
          paragraphs: [
            'Verification labels such as "Tier 1", "Tier 2 DigiLocker ID", "Tier 3 3D Liveness", or "Tier 4" indicate specific identity or moderation checks completed at a point in time based on submitted documents and user affirmations. No digital identity verification check can predict or guarantee real-world conduct, criminal background completeness across every jurisdiction, or personal safety.',
            'Every participant must exercise ordinary personal judgment: always meet in busy public places, arrange independent transportation, tell a trusted friend where you are meeting, and leave immediately if you ever feel uncomfortable.',
          ],
        },
        {
          id: 'payment-disclosure',
          heading: '3. Payment & Settlement Disclosure',
          paragraphs: [
            'Words such as "Protected Hold" or "Escrow Ledger" inside booking summaries refer solely to internal platform booking-state tracking and settlement timing rules until meetup completion — SathiSarthi does not claim to be an RBI-licensed banking institution or statutory financial escrow trustee unless explicitly stated with regulated bank nodal agreements in production.',
            `Where live payment gateway credentials are unconfigured (${paymentModeLabel}), test-mode orders simulate authorization strictly for evaluation and no real money is debited.`,
          ],
        },
        {
          id: 'pop-culture',
          heading: '4. No Affiliation With Unrelated Fictional Media',
          paragraphs: [
            'Editorial guides mentioning Japanese rental companion culture or popular fiction (such as Kanojo, Okarishimasu / Rent-a-Girlfriend manga and anime) are purely educational cultural comparisons. SathiSarthi is an independent Indian social companionship platform with no commercial affiliation to manga creators, anime studios, or external streaming websites.',
          ],
        },
      ],
    },

    'community-guidelines': {
      key: 'community-guidelines',
      shortLabel: 'Community Guidelines',
      path: '/community-guidelines',
      title: 'Community Guidelines & Strictly Platonic Charter',
      subtitle:
        'Clear, non-negotiable standards of conduct keeping every hangout friendly, inclusive, public, and respectful across all members.',
      summaryPoints: [
        '100% Strictly Platonic — zero romance, zero sexual content, zero adult/escort solicitation.',
        '100% Public Places Only — open cafés, malls, cinemas, galleries & formal public venues.',
        'Zero-Judgement Inclusion — full respect & zero outing across our LGBTQ+ Safe Circle & all communities.',
      ],
      sections: [
        {
          id: 'public-only',
          heading: '1. Public Venues Only — Zero Exceptions',
          paragraphs: [
            'All meetups must start, take place, and end inside visible public establishments (open cafés, bookstores, restaurants, cinemas, shopping arcades, museums, cultural auditoriums, or public banquet halls). Private homes, hostels, apartments, hotel rooms, parked vehicles, and closed-door spaces are strictly forbidden.',
          ],
        },
        {
          id: 'strictly-platonic',
          heading: '2. Strictly Platonic Boundaries',
          paragraphs: [
            'SathiSarthi exists solely for friendly social companionship (coffee talks, movies, shopping opinions, heritage walks, event plus-ones). Asking for or offering romantic relationships, kissing, physical intimacy, erotic photos, massages, or adult services will lead to immediate permanent account ban.',
          ],
        },
        {
          id: 'lgbtq-inclusion',
          heading: '3. LGBTQ+ Safe Circle & Anti-Harassment Standards',
          paragraphs: [
            'SathiSarthi’s LGBTQ+ Safe Circle welcomes Gay, Lesbian, Bisexual, Transgender, Non-Binary, Queer, and Ally adults on equal terms of dignity. Discrimination, slurs, outing someone’s identity without consent, deadnaming, or disrespectful probing is strictly prohibited.',
          ],
        },
        {
          id: 'right-to-decline',
          heading: '4. Right to Decline, Block, or End a Session',
          paragraphs: [
            'Both customers and companion hosts hold an unconditional right to decline a booking request, block another user, or walk out of a public venue immediately if boundaries, tone, or safety feel compromised. Use the 1-tap Report & SOS tools in Dashboard anytime.',
          ],
        },
        {
          id: 'no-circumvention',
          heading: '5. Keep Communication & Payments Inside SathiSarthi',
          paragraphs: [
            'Do not share personal mobile numbers, private WhatsApp handles, or demand direct cash payments during booking setup. Moderated in-app chat protects both sides and preserves audit proof in case of disputes.',
          ],
        },
      ],
    },

    contact: {
      key: 'contact',
      shortLabel: 'Contact & Grievance',
      path: '/contact',
      title: 'Contact Us & Statutory Grievance Redressal',
      subtitle:
        'Official support channels, refund inquiries, privacy requests, and IT Rules 2021 / DPDP Act 2023 Grievance Officer details.',
      summaryPoints: [
        'Use the verified channels below — or submit an instant tracked Trust Desk Ticket right on this page.',
        'Statutory Grievance SLA: 24-hour complaint acknowledgement and resolution within 15 days.',
        'Never send sensitive bank PINs, OTPs, or Aadhaar files via unencrypted third-party chats.',
      ],
      sections: [
        {
          id: 'identity-summary',
          heading: '1. Business & Operator Identity Disclosure',
          paragraphs: [
            identity.isConfigured
              ? `Platform Operator: ${entityDisplay}. Registered Office: ${identity.registeredAddress}. Principal Place of Business: ${identity.principalPlaceOfBusiness}.${identity.gstin ? ` GSTIN: ${identity.gstin}.` : ''}`
              : 'Operator Business Identity Notice: Registered legal entity name, registered corporate address, public support email, and statutory Grievance Officer credentials are currently pending final operator verification in environment configuration. No unverified sample company name or office address is claimed on this page.',
          ],
        },
        {
          id: 'departments',
          heading: '2. Dedicated Support & Compliance Channels',
          paragraphs: [
            'Reach the appropriate desk based on your inquiry:',
          ],
          bullets: [
            `General Customer & Companion Support: ${supportEmailDisplay}`,
            `Cancellations, Refunds & Duplicate Debits: ${refundEmailDisplay}`,
            `Privacy, Data Export & DPDP Erasure Requests: ${privacyEmailDisplay}`,
            `Customer Support Helpline: ${formatIdentityField(identity.supportPhone, 'Verified Support Phone Pending Configuration')}`,
            'In-Platform Self-Service: Log in and visit Dashboard → Trust & KYC Tiers or submit a Priority Support Ticket via the form on this page.',
          ],
        },
        {
          id: 'grievance-officer',
          heading: '3. Statutory Grievance Officer (IT Rules 2021 & DPDP Act 2023)',
          paragraphs: [
            `Grievance Officer: ${grievanceOfficerDisplay}. Contact Email: ${formatIdentityField(identity.grievanceOfficerEmail, 'Grievance Email Pending Configuration')}.`,
            'In compliance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and the Digital Personal Data Protection Act, 2023: complaints regarding unlawful content, impersonation, safety boundaries, or personal data processing are acknowledged within 24 hours and resolved within 15 days from receipt.',
          ],
        },
      ],
    },

    'companion-terms': {
      key: 'companion-terms',
      shortLabel: 'Companion Terms',
      path: '/companion-terms',
      title: 'Companion / Service Provider Terms',
      subtitle:
        'Clear operating agreement for independent Companion Hosts listing public social hangout services on SathiSarthi.',
      summaryPoints: [
        'Companions act as independent hosts (not SathiSarthi employees) setting their own hourly INR rate & availability.',
        'All new companion listings undergo moderation review before public publication.',
        'Hosts retain 88%–94% share (per active host tier) settled post-completion and payment verification.',
      ],
      sections: [
        {
          id: 'independent-status',
          heading: '1. Independent Host Relationship',
          paragraphs: [
            'By applying through /become-a-companion or operating via Host Studio (/dashboard), you affirm that you are an independent adult (18+) service provider choosing your own schedule, city hub, preferred public venues, and hourly INR rate. Nothing in these terms creates an employment, agency, partnership, or joint-venture relationship with SathiSarthi.',
          ],
        },
        {
          id: 'truthful-listings',
          heading: '2. Profile Accuracy & Media Rights',
          paragraphs: [
            'You must use recent, authentic photos of yourself and accurate descriptions of your languages, city neighborhood, and hangout activities. Stock photos, heavily altered misleading imagery, or impersonating another individual will lead to immediate rejection or permanent removal.',
          ],
        },
        {
          id: 'fees-payouts',
          heading: '3. Service Commissions, Taxes & Payout Settlement',
          paragraphs: [
            'Customers pay the hourly service rate plus itemized platform service fees and GST. SathiSarthi deducts the transparent host commission matching your active Companion Plan (e.g., 12% on Verified Host Starter or 6% on Pro Cultural Host, configurable per plan terms) from the host fee component prior to settlement.',
            `Payouts are processed only for verified, completed bookings after payment settlement confirmation (${paymentModeLabel}). You are independently responsible for reporting and paying any applicable personal income taxes or GST required under Indian law on your host earnings.`,
          ],
        },
        {
          id: 'safety-conduct-hosts',
          heading: '4. Mandatory Public-Venue & Anti-Circumvention Standards',
          paragraphs: [
            'Companions must refuse any customer request involving private apartments, hotels, late-night isolated locations, romantic/sexual favors, or direct cash/UPI payments outside the platform checkout flow. Report suspicious requests immediately via Dashboard Safety Tools.',
          ],
        },
        {
          id: 'moderation-appeals',
          heading: '5. Listing Approval, Suspension & Appeal Rights',
          paragraphs: [
            'New host applications start in "pending_review" until approved by a Trust Moderator or Owner. SathiSarthi may pause ("changes_requested") or suspend a listing following unresolved safety complaints, high no-show rates, or guideline breaches. Hosts may submit clarifying documentation or appeals via /contact within 15 days.',
          ],
        },
      ],
    },
  };
}
