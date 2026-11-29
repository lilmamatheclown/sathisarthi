# Companionship Marketplace — Product, Business, Design & Engineering Handbook

**Document type:** Companion implementation specification for an AI coding agent  
**Version:** 1.0  
**Prepared:** 29 November 2026  
**Initial market:** India  
**Product class:** Two-sided, adults-only, strictly platonic companionship marketplace; responsive web application + installable Progressive Web App (PWA)  
**Reference for functional inspiration:** https://rentafriend.rent/contact-profile-listing/#profile-listing-form  
**Related artifact:** Use this handbook together with the separate Master Development Prompt. The master prompt establishes the agent role and mission; this handbook is the detailed source of truth for product decisions, workflows, architecture, acceptance criteria and operating rules.

> **Important:** This is a product and engineering specification, not legal advice, a payment-provider approval, a security certification or a guarantee of regulatory compliance. Obtain India-specific legal, tax, privacy and payment-provider review before public launch. Do not represent any integration, verification, security control or compliance state as complete unless it has been implemented and tested.

## Table of Contents

- [0. How the Coding Agent Must Use This Document](#0-how-the-coding-agent-must-use-this-document)
- [1. Product Definition and Strategic Positioning](#1-product-definition-and-strategic-positioning)
- [2. Target Users, Roles and Jobs-to-Be-Done](#2-target-users-roles-and-jobs-to-be-done)
- [3. Scope, Prioritization and Release Strategy](#3-scope-prioritization-and-release-strategy)
- [4. Detailed Functional Requirements](#4-detailed-functional-requirements)
- [5. Trust, Safety, Moderation and Abuse Prevention](#5-trust-safety-moderation-and-abuse-prevention)
- [6. Subscription, Pricing and Marketplace Economics](#6-subscription-pricing-and-marketplace-economics)
- [7. Payment Architecture and Financial Controls](#7-payment-architecture-and-financial-controls)
- [8. Information Architecture and UX Specification](#8-information-architecture-and-ux-specification)
- [9. Design System and Visual Quality Standards](#9-design-system-and-visual-quality-standards)
- [10. Accessibility Requirements](#10-accessibility-requirements-ax)
- [11. Technical Architecture](#11-technical-architecture)
- [12. Database and Data Model Specification](#12-database-and-data-model-specification)
- [13. API and Domain Service Contracts](#13-api-and-domain-service-contracts)
- [14. PWA and Responsive Web Application Requirements](#14-pwa-and-responsive-web-application-requirements)
- [15. SEO, Local Discovery and Content Governance](#15-seo-local-discovery-and-content-governance)
- [16. Analytics, Experimentation and Product Metrics](#16-analytics-experimentation-and-product-metrics)
- [17. Privacy, Legal and Regulatory Readiness](#17-privacy-legal-and-regulatory-readiness-india-first)
- [18. Application Security Standard and Secure Engineering](#18-application-security-standard-and-secure-engineering)
- [19. Performance, Reliability and Scalability](#19-performance-reliability-and-scalability)
- [20. Notifications and Communication Operations](#20-notifications-and-communication-operations)
- [21. AI Features — Safe, Optional and Cost-Controlled](#21-ai-features--safe-optional-and-cost-controlled)
- [22. Development Workflow and AI Context Engineering](#22-development-workflow-and-ai-context-engineering)
- [23. QA Strategy and Test Catalogue](#23-qa-strategy-and-test-catalogue)
- [24. DevOps, Deployment and Operations](#24-devops-deployment-and-operations)
- [25. Business Operations and Marketplace Launch](#25-business-operations-and-marketplace-launch)
- [26. Launch Economics, Cost Control and Tool Choices](#26-launch-economics-cost-control-and-tool-choices)
- [27. Risk Register](#27-risk-register)
- [28. Pre-Launch Checklist](#28-pre-launch-checklist-go-no-go)
- [29. Launch Roadmap and Success Gates](#29-launch-roadmap-and-success-gates)
- [30. Open Decisions the Product Owner Must Eventually Confirm](#30-open-decisions-the-product-owner-must-eventually-confirm)
- [31. Reference Standards and Official Documentation](#31-reference-standards-and-official-documentation)
- [32. Final Instruction to the AI Coding Agent](#32-final-instruction-to-the-ai-coding-agent)

---

# 0. How the Coding Agent Must Use This Document

## 0.1 Instruction priority

When working on this project, use this order of authority:

1. Explicit, current decisions from the product owner in the active conversation.
2. This handbook, including its marked **MUST**, **SHOULD**, **MAY**, and **NOT IN MVP** requirements.
3. The separate Master Development Prompt.
4. Existing repository conventions and implemented behavior, provided they do not contradict a higher-priority security or product requirement.
5. Official, current framework/provider documentation.
6. The agent's assumptions, which must be recorded in `docs/DECISIONS.md`.

If two documents conflict, do not silently choose. Follow the safer behavior, record the conflict, and ask only when the decision materially changes product scope, risk, cost or user experience. Otherwise choose the least risky reversible default and document it.

## 0.2 Operating rules

- Inspect the actual repository before editing anything. Do not assume the project is empty.
- Make a feature inventory of existing code, routes, schema, dependencies, environment variables and tests.
- Preserve functioning code unless a change is justified and tested.
- Build complete vertical slices: interface → validation → server-side business logic → database → authorization → observability → tests.
- Never call a static mock a completed feature.
- Never ship dead buttons, pretend payment success, fake user records, fake verification, fake reviews or fake analytics.
- Do not expose credentials, personal data, payment secrets or verification documents in prompts, logs, screenshots, analytics or client bundles.
- Use current official documentation for exact APIs and package versions. Do not rely on remembered package versions.
- Use migrations for schema changes. Never make undocumented production database edits.
- Finish each development task with tests, a concise summary and documentation updates.
- A provider integration that lacks production credentials must be identified as **configured in code but not live-verified**, not marked complete.

## 0.3 Requirement language

- **MUST:** launch-critical or mandatory in this specification.
- **SHOULD:** strongly recommended; deviation requires a documented reason.
- **MAY:** optional capability that can be introduced when justified.
- **NOT IN MVP:** explicitly out of the first release unless the product owner changes scope.

## 0.4 Required project documents

Keep these documents current and consistent with what is actually implemented:

| File | Required contents |
|---|---|
| `README.md` | Setup, scripts, prerequisites, local run, test and deployment overview |
| `docs/PRODUCT_SPEC.md` | Goals, personas, user stories, scope, rules, non-goals and release criteria |
| `docs/PROJECT_CONTEXT.md` | Concise repository truth, current stage, completed work, blockers and next tasks |
| `docs/ARCHITECTURE.md` | System boundaries, modules, data flow, hosting and integration decisions |
| `docs/DATABASE_SCHEMA.md` | ERD, entities, relationships, indexes, constraints, RLS and migrations |
| `docs/API_REFERENCE.md` | Routes/actions, inputs, outputs, auth, permission, errors and rate limits |
| `docs/SECURITY.md` | Threat model, control mapping, secrets, RLS, incident process and security tests |
| `docs/PRIVACY_DATA_MAP.md` | Personal data categories, purpose, legal basis/consent design, processors and retention |
| `docs/DESIGN_SYSTEM.md` | Tokens, components, responsive behavior and accessibility conventions |
| `docs/SEO_STRATEGY.md` | Indexation policy, metadata, technical SEO, local pages and content governance |
| `docs/OPERATIONS.md` | Monitoring, backups, deployments, rollback and incident response |
| `docs/ROADMAP.md` | Phase plan, dependencies, priorities and acceptance status |
| `docs/DECISIONS.md` | Date-stamped architecture/product decisions and rationale |
| `docs/TEST_PLAN.md` | Test matrix, test data, automation and release results |
| `docs/RELEASE_CHECKLIST.md` | Go/no-go checklist for staging and production |

The documents must not claim future functionality as implemented.

---

# 1. Product Definition and Strategic Positioning

## 1.1 Product concept

Build a trusted, well-designed marketplace where eligible adults can discover and book **strictly platonic, non-sexual companionship** for permitted social activities. A customer discovers a companion, reviews public profile information, makes an enquiry or booking request, communicates through the platform, attends an agreed public activity, and may leave an eligible review. A companion can create a profile, submit it for moderation, define permitted activities, rates and availability, respond to requests and manage their dashboard.

The product is not a dating service, escort service, adult-service directory, medical service, security service, travel agency or guarantee of personal safety. The product must not facilitate sexual services, romantic/sexual solicitation, physical-contact services, exploitation, coercion, trafficking, harassment, illegal activities or meetings involving minors.

## 1.2 Product promise

The experience should promise:

- Clear discovery of available, approved platonic companions.
- Transparent activity descriptions and prices.
- Respectful, consent-based communication.
- Privacy-conscious profiles and messaging.
- Clear booking expectations and cancellation rules.
- Accessible support and reporting.
- Honest verification descriptions without safety guarantees.

Do not promise that a companion is “100% safe”, “fully background checked” or “guaranteed genuine” unless a defined provider-backed process justifies the exact claim. Explain what each badge means, who performed the check, when it was checked and what it does not establish.

## 1.3 Core value propositions

**For customers**
- Find an eligible companion by activity, city, language, interests, availability and budget.
- Understand rates and rules before making a request.
- Keep enquiries and bookings in one place.
- Communicate without immediately disclosing private contact details.
- Access support, block/report controls and clear booking records.

**For companions**
- Create a controlled public profile.
- Describe permitted activities and availability.
- Receive and manage booking enquiries.
- Set transparent rates within platform rules.
- Understand profile views, enquiries and booking performance.
- Access payment and subscription records, where those services are enabled.

**For the platform operator**
- Moderate listings and user conduct.
- Manage membership plans and entitlements.
- Operate bookings, refunds and reports.
- Manage content, city/category pages and SEO.
- Measure marketplace liquidity, customer experience and sustainable revenue.

## 1.4 Strategic differentiation

Do not compete only on the number of profiles. Differentiate through:

1. High-quality onboarding and profile standards.
2. Accurate availability and fewer failed booking attempts.
3. Transparent plans, charges and sponsored ranking labels.
4. Privacy by default.
5. Useful reporting and responsive support.
6. Accessible, fast mobile experience.
7. Reliable booking and payment state handling.
8. Ethical ranking and moderation.
9. High-quality local guides and activity information.
10. Clear distinction between platform verification and real-world safety.

## 1.5 Business model assumptions to validate

The business model is two-sided. It may include customer membership, companion membership, booking fees/commission, optional contact credits and clearly labelled promoted placement. Do not activate all revenue streams at once. Validate willingness to pay and conversion through a limited city pilot.

**Important marketplace constraint:** Subscription fees for platform functionality and transaction fees for a booking are different products and must be itemized separately. Avoid unexplained bundled fees. Never describe an internal balance as a wallet or escrow unless the legal and payment arrangements genuinely support that model.

---

# 2. Target Users, Roles and Jobs-to-Be-Done

## 2.1 Personas

### Customer

An adult who wants a platonic companion for a lawful social activity. The customer may be a local resident, visitor, student, professional or event attendee. They value clear prices, profile authenticity, convenience, privacy and predictable booking processes.

### Companion

An adult offering time for permitted platonic activities. They value profile control, privacy, transparent platform fees, clear booking requests, ability to decline, availability control, fair moderation and reliable settlement information.

### Moderator / Trust & Safety operator

Reviews profiles, media, reports and policy violations. Needs queues, evidence handling, reason codes, escalation paths, audit logs and restricted access to sensitive material.

### Customer-support operator

Handles questions, billing issues and booking problems. Must see only the personal data necessary to resolve a ticket.

### Finance operator

Reviews payments, refunds, invoices, chargebacks and provider settlement records. Cannot alter source-of-truth payment events.

### Administrator / owner

Manages platform settings, roles, plans, CMS and operational controls. Highly privileged actions require MFA, a reason and audit record.

## 2.2 Role model

Use role-based access control with server-side checks and database-level row policies. A user may hold more than one role, for example `customer` and `companion`. Do not force a user to create separate accounts for each role unless there is a documented legal/security need.

Suggested roles:

- `customer`
- `companion`
- `support_agent`
- `moderator`
- `finance_operator`
- `content_editor`
- `admin`
- `super_admin` (very limited)

Avoid a single broad `admin` permission for all operations. Use granular permissions such as `profile.review`, `user.suspend`, `booking.refund.request`, `payment.reconcile`, `cms.publish`, `role.manage` and `audit.read`.

## 2.3 User journey map

**Customer journey:** landing page → city/activity discovery → browse → profile → sign-up/login (at the point required) → enquiry/booking → membership/paywall where applicable → request → acceptance → payment → confirmation → communication → public-place meeting → completion → review/support.

**Companion journey:** become a companion → account creation → age eligibility → profile wizard → verification provider flow → consent → moderation → approval → published listing → availability/pricing → requests → accept/decline → booking → completion → eligible payout → performance dashboard.

**Admin journey:** secure login → task queue → inspect case → review permitted evidence → apply policy reason → take reversible action where possible → notify affected user → create audit log → handle appeal/escalation.

## 2.4 Key experience principle

Do not require an account just to view public marketing pages or public profiles. Require an account only when a user needs to save, contact, book or manage an account-specific action. Do not disclose personal contact details to encourage sign-up.

---

# 3. Scope, Prioritization and Release Strategy

## 3.1 MVP definition

The MVP is a safe, operational marketplace in one or a small number of launch cities. Its purpose is to validate supply, demand, booking completion, trust, support workload and paid conversion.

### Launch-critical MVP

- Public marketing website and original branding.
- Mobile-first responsive layouts.
- Registration, login, email verification and age eligibility gate.
- Customer and companion roles.
- Companion multi-step profile application.
- Manual profile moderation.
- Public approved profiles with privacy controls.
- Search by city/activity and essential filters.
- Profile details and favorites.
- Availability management.
- Booking request, accept/decline and cancellation lifecycle.
- In-platform enquiry/messaging with report and block controls.
- Basic customer and companion dashboards.
- Admin dashboard for users, profiles, bookings and reports.
- Plans and entitlements data model, even if some plans are initially marked `coming_soon`.
- One approved payment integration only if provider onboarding and legal review are complete; otherwise launch with a transparent request-only/manual pilot and do not fake payment functionality.
- Transactional email for critical events.
- Essential analytics, audit logs and error monitoring.
- PWA baseline with safe caching.
- SEO, accessibility, privacy and security baseline.
- Policies, support and complaint process.

### Phase 1 after MVP

- Automated subscription renewals.
- Provider-backed ID/liveness verification.
- Payment reconciliation and approved provider settlements.
- Advanced availability calendar.
- More sophisticated messaging and notifications.
- Reviews tied to completed bookings.
- Coupons/referrals.
- Enhanced admin reporting.
- City/category CMS.

### Phase 2

- Saved searches and alerts.
- Sponsored placement with transparent labels.
- Advanced business profiles.
- Calendar integrations.
- Multi-language interface.
- Internationalization and additional currencies.
- AI-assisted profile-writing and support drafts.
- Recommendation ranking based on non-sensitive compatibility signals.

### Not in MVP

- Native iOS/Android applications.
- Unregulated in-app wallet or escrow.
- Cash advances or credit products.
- Open-ended location tracking.
- Background checks built internally.
- AI autonomous moderation bans.
- AI-generated fake profile content.
- Automatic public publishing without human review.
- Sexual/romantic services or any prohibited activity.
- Complex microservices, event streaming infrastructure or Kubernetes without demonstrated need.

## 3.2 Prioritization method

Use RICE or a lightweight impact/effort/risk score. Security, privacy and safety issues override ordinary feature prioritization. Every backlog item must include:

- User problem.
- Persona.
- Expected outcome.
- Scope and non-scope.
- Dependencies.
- Acceptance criteria.
- Data touched.
- Permission requirements.
- Analytics event if applicable.
- Security/privacy impact.
- Test plan.

## 3.3 Definition of Ready

A task is ready only when the goal, user story, acceptance criteria, error cases, permissions, data model impact and dependencies are understood. Design-critical tasks must have a wireframe or documented interaction state. Payment and identity tasks must have provider documentation and test credentials or be explicitly scoped as integration scaffolding only.

## 3.4 Definition of Done

A task is done only when:

- The implementation matches acceptance criteria.
- Server-side authorization is present.
- Data validation runs on the server.
- Empty, loading, success and failure states exist.
- Relevant unit/integration/E2E tests pass.
- Accessibility is checked.
- Logs avoid sensitive data.
- Analytics are privacy-safe.
- Documentation is updated.
- No known critical/high vulnerability is introduced.
- The feature is verified in the target environment.

---

# 4. Detailed Functional Requirements

## 4.1 Public website

Required routes, subject to existing project conventions:

- `/` — homepage.
- `/companions` — discovery.
- `/companions/[slug]` — approved public profile.
- `/cities/[citySlug]` — city discovery guide.
- `/activities/[categorySlug]` — activity page.
- `/how-it-works`.
- `/become-a-companion`.
- `/pricing`.
- `/safety`.
- `/verification`.
- `/about`.
- `/contact`.
- `/help` and help article routes.
- `/faq`.
- `/blog` and `/blog/[slug]`.
- `/terms`.
- `/privacy`.
- `/community-guidelines`.
- `/cancellation-refund-policy`.
- `/cookie-policy`.
- `/accessibility`.

Public pages must be database/CMS-driven where content updates are expected. Do not create hundreds of hard-coded city routes. Use a route template and publish only pages with meaningful unique content and enough approved inventory.

## 4.2 Registration and account security

- Email sign-up and verification.
- Sign-in and sign-out.
- Password reset using the auth provider's secure workflow.
- Optional OAuth only after provider configuration.
- Optional phone verification after an SMS provider is approved and cost/abuse controls are understood.
- Account status checks before every privileged action.
- Rate limits on registration, login, password reset and OTP operations.
- Session revocation on password reset, suspicious account takeover or administrative suspension.
- Clear account recovery and support path.
- No admin accounts through public self-registration.

## 4.3 Companion onboarding wizard

Use a multi-step form with progress, autosave, clear validation and resumable drafts. Autosave must not create public visibility. Suggested steps:

1. Account and eligibility.
2. Public display identity.
3. Location at city/neighborhood granularity only.
4. Introduction and about section.
5. Activities offered.
6. Interests, skills and languages.
7. Profile media.
8. Availability.
9. Rates and booking terms.
10. Verification provider handoff/status.
11. Policies, consent and submission.
12. Preview and confirmation.

Private legal identity and public display identity must be separate. Public slug/display name cannot expose the user's legal name unless the user explicitly chooses and consents to that display.

### Field rules

- Display name: required, unique slug generated safely, profanity/safety filter.
- Bio: length limits, plain text or sanitized rich text; no HTML injection.
- City: selected from controlled location data; do not accept arbitrary free-text coordinates.
- Activities: controlled category selection; no free-form services outside moderation taxonomy.
- Languages: controlled or normalized list.
- Photos: upload to quarantine/private staging first; scan, moderate and approve before public delivery.
- Rates: server-validated decimal/minor-unit amount, currency, min/max bounds and clear duration.
- Availability: explicit timezone and valid future time windows.
- Consent: versioned terms/policies with timestamp and relevant proof.

## 4.4 Profile moderation

Profile states:

`draft → submitted → pending_review → changes_requested | approved | rejected | suspended | archived`

Rules:

- Only `approved` profiles with active account and publish consent may appear publicly.
- A pending profile may be visible only to the owner and authorized reviewers.
- Moderators must choose a reason code and add a private note for rejection/suspension.
- User-facing messages should explain the action without revealing internal detection signals that could be abused.
- Provide a correction/resubmission path.
- Appeals must be trackable.
- Preserve moderation history; do not overwrite old decisions.
- A featured or paying profile must still pass all ordinary moderation requirements.

## 4.5 Discovery and search

Filters for MVP:

- City.
- Activity category.
- Language.
- Price range.
- Availability/date.
- Verification type/status, with explanatory tooltip.
- Rating only when sufficient genuine reviews exist.

Sorting:

- Relevance (explain broad factors internally and do not sell it secretly).
- Recently approved.
- Price low/high.
- Available soonest.
- Rating only where statistically meaningful.

Search implementation:

- Start with PostgreSQL full-text search and indexed relational filters.
- Add trigram matching for name/keyword typo tolerance if justified.
- Use geospatial extension only if distance-based functionality is necessary and privacy policy permits it.
- Public search must use city-level or coarse location. Do not expose home coordinates.
- Validate and cap page size; use cursor/keyset pagination for large results.
- Maintain a stable sort with tie-breaker to avoid duplicate/missing records across pages.
- Filter and sort operations must be server-side and reflected in safe URL query parameters.

Search quality:
- No paid ranking manipulation that makes relevance misleading.
- Clearly label paid placement.
- A sponsored result may not bypass eligibility, review status, safety rules or query relevance.
- Do not infer or expose sensitive traits.
- Never fabricate counts such as “12 people viewing now”.

## 4.6 Profile details

A public profile page can show:

- Display name and approved photos.
- General city/area (never exact home address).
- Short introduction and about text.
- Permitted activities.
- Interests and skills.
- Languages.
- Public availability summary.
- Rates and minimum duration.
- Cancellation/booking terms.
- Verification labels with detailed meanings.
- Genuine completed-booking review summary.
- Safety guidance.
- Report profile action.
- Share profile action.
- Similar approved profiles, where useful.

A public page must not display private email, phone, government ID, date of birth, verification document, payout information, private messages or internal moderation notes.

## 4.7 Availability and booking

### Availability model

- Store timestamps in UTC.
- Store the companion's IANA timezone, e.g. `Asia/Kolkata`.
- Render in the viewer's chosen/local timezone while always stating the actual timezone where ambiguity is possible.
- Define recurring weekly availability and date-specific exceptions separately.
- Define minimum notice, maximum advance booking window, duration increments and buffer periods.
- Never rely on client-side availability checks.
- A booking request does not automatically mean a time is confirmed.

### Booking lifecycle

Suggested states:

`draft → requested → accepted → awaiting_payment → confirmed → in_progress → completed`

Alternative terminal states:
`declined`, `cancelled_by_customer`, `cancelled_by_companion`, `expired`, `disputed`, `refunded`, `no_show`.

Not every booking must use every state. Enforce allowed transitions centrally in a domain service; clients cannot submit arbitrary next statuses.

### Required booking fields

- Public booking reference.
- Customer ID.
- Companion ID.
- Selected activity.
- Start and end timestamps.
- Timezone.
- Agreed public meeting area or user-entered neutral venue details, protected according to need.
- Duration.
- Itemized price snapshot.
- Currency.
- Applicable platform fee/tax fields.
- Cancellation policy snapshot.
- Current state.
- Created/updated timestamps.
- Event history.

### Concurrency and double-booking prevention

- Use a server transaction to validate and reserve time.
- Use a database-level exclusion constraint or an equivalent robust concurrency strategy for conflicting confirmed/held time ranges per companion.
- Temporary holds must expire automatically and be cleaned up safely.
- Lock/re-check availability when accepting a request.
- Test simultaneous requests from separate sessions.
- Never depend on a disabled button as the only double-booking defense.

### Completion and review eligibility

A review is allowed only after a booking has reached a qualifying completed state. Do not enable reciprocal review coercion or guaranteed positive review exchanges. Allow report/appeal of abusive reviews. Preserve review moderation history.

## 4.8 Messaging

MVP messaging may be text-only. File attachments, image sharing and real-time typing indicators can be deferred until moderation, storage and abuse controls are ready.

Requirements:

- Conversation linked to a booking or permitted enquiry.
- Only authorized conversation participants can read/write.
- Message length/rate limits.
- Block and report from the conversation screen.
- Abuse reporting preserves relevant evidence under a documented retention policy.
- Notifications reveal minimal content, e.g. “You have a new message”, not sensitive text on lock screens.
- No private contact details are auto-shared.
- Clear user notice if a safety review process may inspect reported conversation content.
- AI moderation, if introduced, is assistive and not the sole basis for serious adverse action.

## 4.9 Reviews and ratings

- Only qualifying completed bookings can produce reviews.
- One review per eligible author/booking unless a documented edit window exists.
- Display average only when based on real reviews.
- Show review count and distribution honestly.
- Provide reporting and moderation.
- Do not allow admins to fabricate, purchase or secretly edit reviews.
- Do not make a paid subscription condition for leaving a review.
- Establish policies for defamation, personal information, threats and irrelevant content.
- Store moderation action and reason.

## 4.10 Support and grievance handling

Provide a support center with:

- Contact form and help email.
- Ticket/reference number.
- Ticket history and status.
- Booking/payment association where permitted.
- Attachment controls and malware scanning if files are enabled.
- Escalation categories.
- Published grievance officer/contact information when legally required.
- Complaint acknowledgment and closure tracking.

For launch in India, configure the grievance workflow to meet the applicable timeline and information requirements under the then-current E-Commerce Rules and amendments. The 2026 amendment is scheduled to take effect on 1 January 2027; legal counsel must confirm applicability and implementation before that date. The system should support acknowledgment within 48 hours, a recorded complaint copy, redressal tracking and National Consumer Helpline process integration where applicable. Do not promise an outcome that the team cannot deliver.

---

# 5. Trust, Safety, Moderation and Abuse Prevention

Trust and safety is a product subsystem, not a footer page.

## 5.1 Non-negotiable boundaries

- 18+ platform users only.
- Platonic/non-sexual services only.
- Public-place meeting guidance.
- Consent and the right to decline/cancel.
- No pressure, harassment, threats or coercion.
- No trafficking, exploitation, illegal activity or solicitation of prohibited services.
- No sharing of exact home addresses as public profile data.
- No claim that identity verification guarantees safety.
- Immediate report/block access from profiles, messages and bookings.

## 5.2 Verification design

Use a reputable verification vendor after reviewing its security, data location, deletion policies, legal terms, API and cost. Prefer hosted verification flows so the platform does not need to receive raw ID scans.

Persist only what is necessary, such as:

- Vendor name.
- Vendor reference/token.
- Verification type.
- Current status.
- Timestamp.
- Expiry/recheck date if relevant.
- Minimal result metadata.
- Failure/review reason category.

Do not store full Aadhaar numbers, ID scans or biometric templates unless the exact business/legal arrangement has been expressly approved and the platform has a defensible need and controls. Do not scrape or invent identity verification.

Possible states:
`not_started`, `pending`, `verified`, `failed`, `manual_review`, `expired`, `revoked`.

Badge language must match the check. Example: “Email verified” means email control was checked; it must not be presented as government identity validation.

## 5.3 Moderation operations

Create queues for:

- New profiles.
- Profile changes.
- New media.
- Reported users.
- Reported messages.
- Reviews.
- Suspected prohibited activity.
- Payment/dispute-related safety issues.

Every case should include:

- Case ID.
- Category and severity.
- Reporter/subject reference with privacy controls.
- Relevant booking/profile/message references.
- Evidence references in restricted storage.
- Assigned reviewer.
- Status.
- Policy version/reason code.
- Decision and action.
- Appeal status.
- Audit timestamps.

Severity levels: low, medium, high, urgent. Define response SLAs internally, but do not advertise a 24/7 emergency response unless staffed and tested.

## 5.4 Report and block behavior

- Reporting must be possible without direct confrontation.
- A blocked pair must not be able to initiate new messages or bookings with one another.
- Blocking should not automatically delete relevant evidence for an open safety case.
- A user may report a profile, message, review or booking.
- Report confirmation must not reveal the reporter to the reported user.
- Provide a clear emergency disclaimer: the platform is not an emergency service. Direct people to local emergency services when immediate danger exists.

## 5.5 Safety check-in (later phase)

If a safety check-in feature is introduced, it must be opt-in, minimal and explicitly scoped. Possible model: meeting reminder, “I arrived” and “I am okay” prompts, plus a user-selected trusted contact if supported lawfully. Do not build continuous GPS tracking, covert location sharing or a false emergency dispatch claim. Do not store precise location longer than necessary.

## 5.6 Fraud and abuse controls

Consider risk signals such as:

- Account creation velocity.
- Repeated failed verification.
- High message velocity.
- Duplicate profile content/media.
- Payment failures and chargeback patterns.
- Suspicious account/device relationships where lawful.
- Repeated booking cancellations/no-shows.
- Attempts to move conversations off-platform for fraud or prohibited activity.

Use risk signals proportionately. Avoid discriminatory inferences based on protected or sensitive attributes. Keep human review and appeal mechanisms for serious account restrictions.

---

# 6. Subscription, Pricing and Marketplace Economics

## 6.1 Product separation

Model separately:

1. Customer membership.
2. Companion membership.
3. Booking price paid for a particular activity.
4. Platform booking/service fee.
5. Provider processing fee (where passed through, disclose appropriately).
6. Optional promoted placement.
7. Credits/allowances (if used).
8. Refunds and adjustments.

Never hide a material fee until the final payment step.

## 6.2 Plan configuration

Plans must be database-configured. A plan should include:

- Stable plan key.
- Display name.
- Audience (`customer`, `companion`, `business`).
- Billing interval (`monthly`, `annual`, one-time if genuinely appropriate).
- Currency and amount in minor units.
- Trial days if approved.
- Entitlements.
- Usage limits.
- Renewal policy.
- Tax treatment fields/configuration.
- Active/sale state.
- Effective dates/version.
- Provider product/plan reference.
- Cancellation and grace behavior.

Do not encode entitlements in frontend conditionals alone. The server must resolve entitlements from the current subscription and plan version.

## 6.3 Suggested plan framework (do not hard-code prices)

### Customer: Free / Explorer
- Browse public approved profiles.
- Basic search.
- Limited saved profiles.
- Limited enquiry or communication allowance, subject to a transparent cap.
- Basic booking access where the business model permits.
- Safety/reporting features always available.

### Customer: Plus
- Higher monthly enquiry allowance or broader messaging access.
- Advanced search filters.
- More saved profiles.
- Saved search alerts.
- Convenience features.

### Customer: Premium
- Higher or unlimited eligible platform usage subject to fair-use/abuse policies.
- Enhanced discovery convenience.
- Priority support only if staffed and measurable.
- Additional alerts and saved search functionality.

### Companion: Basic
- Profile application and review.
- Basic public listing after approval.
- Availability controls.
- Booking request management.
- Basic dashboard.
- Essential safety and support tools.

### Companion: Pro
- Advanced profile customization.
- Additional media capacity.
- Advanced analytics.
- Calendar tools.
- Optional promotion credits.
- Business insights.

### Companion: Business/Premium
- Multi-profile or team tools only if the operating model and verification process support them.
- Advanced reporting.
- Additional integrations.
- Dedicated account support only if genuinely available.

Do not put identity verification or essential report/block features behind a paid plan. Do not imply that premium members are safer or more authentic.

## 6.4 Subscription state machine

Suggested states:

`incomplete`, `pending`, `trialing`, `active`, `past_due`, `grace_period`, `paused`, `cancel_at_period_end`, `cancelled`, `expired`, `halted`.

State updates must come from verified provider events and server-side reconciliation. Client-side success redirects are not proof of payment.

## 6.5 Entitlement examples

Entitlement keys might include:

- `customer.saved_profiles.max`
- `customer.enquiries.monthly`
- `customer.advanced_filters`
- `customer.saved_searches.max`
- `companion.gallery_images.max`
- `companion.analytics.level`
- `companion.promotions.monthly`
- `companion.calendar.integrations`

A zero/unlimited value must have well-defined semantics. Avoid ambiguous `-1` magic values without typed handling.

## 6.6 Credits

If contact credits are introduced:

- Explain exactly what consumes a credit.
- Deduct only after the defined action is successfully created.
- Prevent double deduction with idempotency keys and database transactions.
- Record credit grants, consumption, expiry and reversal in an immutable ledger.
- Do not allow negative balances from race conditions.
- Explain expiry before purchase.
- Do not use credits to bypass blocks, profile moderation or safety controls.

## 6.7 Pricing experimentation

Do not invent a “market rate”. Conduct a limited pilot. Test willingness to pay using clear, truthful plan displays. Record conversion by segment, refund requests, renewal behavior and support complaints. Do not use fake discounts, fake urgency, hidden auto-renewal or obstructive cancellation.

## 6.8 Unit economics dashboard

Track and calculate:

- Gross booking value (GBV).
- Platform booking revenue.
- Subscription revenue.
- Refunds.
- Payment gateway fees.
- Provider payout/settlement costs.
- Taxes payable/accruals as advised by finance.
- Contribution margin.
- Customer acquisition cost (CAC).
- Customer lifetime value (LTV) only when cohort data is credible.
- MRR/ARR using a documented accounting definition.
- Subscription churn.
- Booking completion rate.
- Supply activation and retention.

Never mix payment volume with platform revenue.

---

# 7. Payment Architecture and Financial Controls

## 7.1 Provider selection

Evaluate Razorpay and Cashfree based on the exact marketplace business model, product classification, subscription requirements, companion settlement flow, KYC requirements, refund/dispute features, fees, service terms and written provider approval.

Relevant official documentation to review:

- Razorpay Subscriptions: https://razorpay.com/subscriptions/
- Razorpay Route: https://razorpay.com/route/
- Cashfree Easy Split: https://www.cashfree.com/docs/api-reference/payments/latest/split/easy-split-overview

A provider advertising a marketplace product does not guarantee approval for this specific business category. Obtain provider confirmation before collecting live payments or promising provider payouts.

## 7.2 Adapter design

Create interfaces such as:

- `PaymentGateway.createCheckoutSession()`
- `PaymentGateway.verifyWebhook()`
- `PaymentGateway.fetchPayment()`
- `PaymentGateway.refund()`
- `SubscriptionGateway.createSubscription()`
- `SubscriptionGateway.cancelSubscription()`
- `MarketplaceSettlement.createVendorAccount()`
- `MarketplaceSettlement.createTransfer()`
- `MarketplaceSettlement.fetchSettlement()`

Keep provider-specific code inside adapters. Application domain logic should not depend on a vendor-specific status name.

## 7.3 Payment flow

1. Server calculates the authoritative amount from a price snapshot.
2. Server creates a payment/order with a unique internal reference and idempotency key.
3. Customer completes provider-hosted/tokenized checkout.
4. Provider calls the webhook endpoint.
5. Server verifies the webhook signature using the exact raw request body and secret.
6. Server stores the provider event idempotently.
7. Server fetches provider state if needed for critical transitions.
8. Server updates payment/booking/subscription using a transaction.
9. User receives status only after confirmed server-side state.
10. Finance dashboard supports reconciliation.

Never trust amount, currency, payment status, customer ID, companion ID or plan entitlement sent by the browser.

## 7.4 Webhook controls

- Verify signature before processing.
- Use separate secrets for test and live environments.
- Store provider event ID with a unique constraint.
- Handle duplicate/out-of-order events.
- Record raw payload only if provider terms and privacy policy permit; otherwise store a minimized, protected representation.
- Reject malformed payloads.
- Process asynchronously when reliable queueing is available.
- Retry safely.
- Alert on repeated failures.
- Provide reconciliation jobs for missed webhooks.

## 7.5 Refunds, disputes and payouts

- Refunds require a reason, role permission and audit log.
- Use maker-checker approval for high-value or exceptional refunds where appropriate.
- Never mark a refund complete until provider confirmation.
- Track chargebacks/disputes and deadlines.
- Payout accounts must be onboarded through the provider's approved process.
- Store provider-linked account identifiers, not unnecessary bank details.
- Maintain a ledger for amounts due, fees, refunds and settlements.
- Reconcile provider reports against internal records.
- Do not call settlement “escrow” unless legally and technically true.

## 7.6 Financial ledger

Use append-only financial events/ledger entries. Do not silently overwrite historical amounts. Every financial adjustment should reference the original booking/payment and contain actor, reason, time, currency and provider reference. Use decimal-safe amounts represented as integer minor units for money (e.g. paise), never binary floating-point.

---

# 8. Information Architecture and UX Specification

## 8.1 Navigation model

Desktop public navigation:

- Logo.
- Explore companions.
- Activities.
- How it works.
- Become a companion.
- Pricing.
- Safety/help.
- Sign in.
- Primary CTA.

Mobile public navigation:
- Compact top bar.
- Clear primary action.
- Discover and account navigation with accessible bottom navigation only where it improves the app experience.
- Avoid overcrowded hamburger menus.

Authenticated dashboard navigation must be role-aware and must not expose admin links to ordinary users.

## 8.2 Homepage narrative

Recommended section sequence:

1. Clear hero: what the service does, who it is for, and the platonic boundary.
2. Primary discovery CTA and companion onboarding CTA.
3. Activity categories.
4. How it works in three or four steps.
5. Approved profile examples only (real or clearly labelled demo data).
6. Trust/safety explanation with precise definitions.
7. Transparent plan preview.
8. Genuine testimonials only after obtaining permission and real evidence.
9. FAQ.
10. Final CTA.
11. Complete footer with legal, contact and grievance information.

The hero must not make unsupported claims such as “the safest platform”, “thousands of verified friends” or “instant guaranteed booking”.

## 8.3 Discovery page

- Search input with helpful example.
- Location selector.
- Activity category chips.
- Filter panel/drawer.
- Sort selector.
- Profile card grid/list.
- Active filter chips.
- Clear all.
- Pagination or load more.
- Useful empty state with suggestions.
- Short safety reminder.

Profile cards should show only decision-useful data: portrait, display name, general city, activity tags, starting price/duration if applicable, concise intro, verified status with an explanation, genuine review summary if available and a clear action. Never display private phone/email.

## 8.4 Profile page

Use a clear visual hierarchy. The booking CTA should be visible but not overpower the profile. Present terms, rates, availability, cancellation and verification information before the customer commits. Do not use manipulative countdowns or false “only one slot left” messages.

## 8.5 Multi-step forms

- Group fields by topic.
- Show progress and estimated remaining steps only if based on actual steps.
- Save drafts safely.
- Preserve values after validation failure.
- Explain why sensitive details are requested.
- Use appropriate input types and autocomplete attributes.
- Do not ask for date of birth if a less invasive age-eligibility check is sufficient for the chosen verification path, unless a documented legal/provider need exists.
- Put policy text near the consent action and make it readable.
- Never preselect marketing consent.

## 8.6 Dashboard design

Customer dashboard should prioritize next action: upcoming booking, unread messages, saved profiles, membership status and support access.

Companion dashboard should prioritize: profile approval state, availability, incoming requests, upcoming bookings, account status and earnings/settlement summaries where truly available.

Admin dashboard should prioritize operational queues and exceptions, not vanity charts. Critical actions must have confirmation, reason capture and audit.

## 8.7 Behavioral design principles

Apply:

- Recognition over recall.
- Progressive disclosure.
- Consistent navigation.
- Clear system status.
- Error prevention and recovery.
- Visible focus and accessible interaction.
- Plain-language price disclosure.
- Ethical social proof.
- Honest scarcity only when backed by real inventory.
- Easy cancellation and account deletion.

Do not use dark patterns: forced continuity, hidden fees, confirm-shaming, fake urgency, obstructive cancellation, preselected add-ons, deceptive button styling, disguised ads or misleading ranking. Build an internal UX review checklist and audit the checkout, subscription and cancellation flows before launch.

---

# 9. Design System and Visual Quality Standards

## 9.1 Design direction

Original, polished, human, trustworthy, modern and premium—but not flashy or overly luxurious. The product should feel like a credible marketplace, not a generic template or a dating/escort site.

Avoid:

- Generic AI website aesthetics.
- Excessive gradients/glassmorphism.
- Random colors and typography.
- Tiny text.
- Huge empty hero areas without purpose.
- Unnecessary carousels.
- Over-animated cards.
- Inconsistent shadows/radii.
- Decorative icons replacing clear labels.
- Stock photos that imply fake real members.

## 9.2 Tokens

Create design tokens for:

- Color: brand, neutral, background, surface, border, text, muted, success, warning, danger, information.
- Typography: family, size, weight, line-height, letter spacing.
- Spacing: consistent scale (e.g. 4/8-based).
- Radius: small, medium, large, pill.
- Shadows: subtle, elevated, overlay.
- Layout: content max-widths, gutters, grid columns.
- Motion: duration/easing and reduced-motion alternative.
- Z-index: documented layers.

Use CSS variables or the project's token approach. Avoid hard-coded arbitrary values scattered through components.

## 9.3 Component library

Build reusable accessible primitives for:

- Buttons and links.
- Inputs, selects, checkboxes, radios and date/time controls.
- Form field wrapper and error text.
- Cards and profile cards.
- Badges with precise meanings.
- Modal/dialog/drawer.
- Toast/alert.
- Tabs and accordions.
- Tables and filters.
- Dropdown menus.
- Skeletons.
- Empty states.
- Pagination.
- Calendar/availability slots.
- Price summary.
- Subscription comparison.
- Status timeline.

A component must have documented variants, disabled states, keyboard behavior and mobile behavior.

## 9.4 Responsive breakpoints

Use the framework's responsive system consistently. Design and test at least:

- 320–360 px small mobile.
- 375–430 px common mobile.
- 768 px tablet portrait.
- 1024 px tablet/compact laptop.
- 1280 px desktop.
- 1440 px+ wide desktop.

Do not merely shrink desktop designs. Reflow filters, navigation, cards, forms and dashboards for touch-first use.

## 9.5 Image treatment

- Use appropriately licensed media.
- Use real profile media only with valid consent and moderation approval.
- Set aspect ratios and object-fit intentionally.
- Generate responsive image sizes.
- Use modern image formats where supported.
- Lazy-load below-the-fold images.
- Avoid layout shift with known dimensions.
- Add useful alt text; decorative imagery has empty alt text.
- Do not publish raw uploaded media until approved.

---

# 10. Accessibility Requirements (AX)

Target **WCAG 2.2 AA** as the product engineering target. Conformance requires automated and manual verification; using an accessible component library alone is not proof of conformance.

Must include:

- Semantic landmarks and heading hierarchy.
- Keyboard operation of all interactive controls.
- Visible focus indicator.
- Logical focus order.
- Focus trapping/restoration in dialogs.
- Accessible names for controls.
- Labelled form fields.
- Clear inline error text and error summary where needed.
- Status announcements for async updates.
- Minimum contrast for text and controls.
- Text zoom and reflow support.
- Reduced-motion support.
- No information conveyed only by color.
- Accessible tables and data visualizations.
- Accessible date/time selection and calendar alternatives.
- Touch targets meeting WCAG 2.2 guidance where applicable.
- Captions/transcripts for meaningful video/audio.
- Screen-reader testing of registration, booking and payment flows.

Test with axe-core plus manual keyboard and screen-reader review. Record findings and remediation in `docs/TEST_PLAN.md`.

---

# 11. Technical Architecture

## 11.1 Recommended starting architecture

Use a **modular monolith** with a clean domain boundary. It is simpler to build, secure and operate than microservices for an early marketplace. Split services only when measured scale, independent deployment needs or operational constraints justify it.

Suggested baseline:

- Next.js App Router + React + TypeScript strict mode.
- PostgreSQL through Supabase or an equivalent managed PostgreSQL provider.
- Supabase Auth or a similarly robust managed authentication service.
- Supabase Storage or private object storage with access policies.
- Server-only domain/service layer.
- Route Handlers/Server Actions only where appropriate.
- Tailwind CSS + accessible component primitives.
- Zod for runtime input validation.
- React Hook Form for complex forms where useful.
- Playwright for E2E; Vitest for unit/integration tests.
- Provider adapters for email, SMS, payments, verification and AI.
- Vercel or another compatible hosting platform based on the actual deployment constraints.

Do not select a tool simply because it is listed here. Verify current documentation, pricing, limits, region/data-processing options, production support and version compatibility. Preserve a functioning existing stack unless a migration has clear value.

## 11.2 Logical architecture

```text
Browser / PWA
   |
   | HTTPS, session, CSRF protections as applicable
   v
Next.js application
   |-- Public pages / SEO rendering
   |-- Authenticated dashboard UI
   |-- Route handlers / server actions
   |-- Domain services (authorization + business rules)
   |-- Provider adapters
   |
   +---- PostgreSQL (constraints, transactions, RLS)
   +---- Private/public object storage (segregated buckets)
   +---- Auth provider
   +---- Email / SMS provider
   +---- Payment / subscription provider
   +---- Identity verification provider
   +---- Monitoring / analytics
   +---- Background jobs / scheduled tasks
```

## 11.3 Domain modules

Keep clear boundaries:

- Identity & access.
- Accounts and consent.
- Companion profiles.
- Media and moderation.
- Location taxonomy.
- Discovery and search.
- Availability.
- Booking.
- Messaging.
- Reviews.
- Trust & safety.
- Subscriptions and entitlements.
- Payments and financial ledger.
- Notifications.
- Support and grievances.
- CMS and SEO.
- Analytics and audit.

Each module should own its validation schemas, domain services, database access patterns, tests and documentation. Do not duplicate pricing or permission logic in page components.

## 11.4 Server/client separation

- Default to server-rendered components for public content and data-heavy pages.
- Use client components only for interactions that require browser state.
- Do not import server-only secrets or privileged database clients into client code.
- Mark server-only modules as such where supported.
- Validate all mutations on the server.
- Perform ownership and role checks in the domain/service layer and enforce database RLS as defense in depth.
- Do not rely on middleware or hidden UI as the only access control.

## 11.5 Environment separation

Maintain separate local, test, staging and production environments. Do not share production identity/payment credentials with local or preview builds. Use separate payment-provider test/live keys and webhook secrets. Use separate databases/storage buckets. Document any shared resources and risk.

## 11.6 Dependency hygiene

- Pin or lock dependencies using the repository's package manager.
- Commit lockfile.
- Review security advisories.
- Remove unused packages.
- Avoid packages with abandoned maintenance for security-critical functionality.
- Use automated dependency scanning.
- Verify licenses for commercial use.
- Upgrade deliberately and run regression tests.

---

# 12. Database and Data Model Specification

## 12.1 Core principles

- PostgreSQL is the source of truth.
- Model core entities relationally.
- Use JSONB only for genuinely flexible metadata, not to avoid schema design.
- Use foreign keys, check constraints, unique constraints and indexes.
- Use UTC timestamps and explicit timezones.
- Use integer minor units for money.
- Store status history for workflows that need auditability.
- Separate public profile data from private account/verification data.
- Enable RLS and review grants for every exposed table.
- Make migrations repeatable and ordered.

## 12.2 Suggested entities

### Identity and consent

- `profiles` or `user_accounts` — internal user identity mapping and account status.
- `user_roles` — many-to-many role assignments.
- `role_permissions` / `role_permission_assignments` — granular permissions if managed in DB.
- `user_consents` — policy version, purpose, accepted/revoked timestamps and source.
- `user_preferences` — notification and product preferences.
- `user_private_details` — restricted contact and legal identity attributes, minimized.
- `account_events` — security-relevant lifecycle events.

### Companion profile

- `companion_profiles` — public display profile, status, owner, slug and publish consent.
- `profile_categories` — selected activity mapping.
- `activity_categories` — controlled taxonomy.
- `profile_languages` — normalized languages.
- `languages` — normalized language taxonomy.
- `profile_interests` / `interests` — normalized interest taxonomy if needed.
- `profile_skills` / `skills` — only if skills are meaningful for allowed categories.
- `profile_media` — object key, kind, moderation status, alt text, order, consent metadata.
- `profile_moderation_events` — immutable moderation event history.
- `profile_verification_status` — provider reference and minimal result state.
- `profile_publication_events` — publish/unpublish history.

### Location

- `countries`.
- `states_or_regions`.
- `cities`.
- `neighborhoods` (only if required and maintained accurately).
- Public profile should reference city and optional broad area. Private precise location data should be separate and generally not collected.

### Availability and bookings

- `availability_rules` — recurring weekly rules.
- `availability_exceptions` — date-specific blocks/changes.
- `booking_holds` — expiring temporary reservations.
- `bookings` — current booking snapshot and state.
- `booking_events` — append-only transition history.
- `booking_price_lines` — immutable amount snapshots.
- `booking_cancellations` — reason, actor, policy version and amount outcomes.
- `booking_checkins` — only if a carefully scoped opt-in feature exists.
- `reviews` — booking-linked reviews.
- `review_moderation_events`.

### Communication and safety

- `conversations`.
- `conversation_participants`.
- `messages`.
- `message_attachments` (defer until safe storage/moderation exists).
- `user_blocks`.
- `user_reports`.
- `moderation_cases`.
- `moderation_case_events`.
- `support_tickets`.
- `support_ticket_events`.
- `grievance_records`.

### Subscription and finance

- `subscription_plans`.
- `plan_versions` or effective-dated plan rows.
- `plan_entitlements`.
- `subscriptions`.
- `subscription_events`.
- `payment_customers` (provider customer references only).
- `payments`.
- `payment_provider_events`.
- `refunds`.
- `financial_ledger_entries`.
- `platform_fee_rules`.
- `connected_accounts` (provider reference and status only).
- `payouts` / `settlements`.
- `invoices`.
- `credits_accounts` and `credit_ledger_entries` if credits are used.
- `coupons` and `coupon_redemptions`.

### CMS, analytics and system

- `cms_pages`.
- `blog_posts`.
- `blog_categories`.
- `faqs`.
- `seo_metadata`.
- `redirects`.
- `notifications`.
- `notification_preferences`.
- `push_subscriptions`.
- `email_delivery_events`.
- `admin_audit_logs`.
- `feature_flags`.
- `platform_settings`.
- `idempotency_keys`.
- `job_runs`.

## 12.3 Sensitive data separation

Public profile tables should not contain private email, phone, legal identity, exact location, ID data, payment credentials or private moderation notes. Use separate tables/schemas with tighter grants, RLS and server-only access patterns. Do not join private columns into a public profile query and hope the UI hides them.

## 12.4 Integrity constraints

Examples:

- `slug` unique among public profile slugs.
- One active companion profile per owner unless multi-profile policy allows more.
- Rates non-negative and within configured limits.
- Start time before end time.
- Currency code valid from supported currency list.
- One review per eligible author/booking.
- Unique provider event ID.
- Unique idempotency key within operation scope.
- Subscription customer/provider reference unique where required.
- No booking references a profile that is not eligible at the moment of confirmation.

## 12.5 Indexes

At minimum evaluate indexes for:

- Foreign keys.
- Profile status + city + created/approved timestamp.
- Profile slug.
- Profile category joins.
- Availability lookup by companion and time range.
- Booking by customer/status/start time.
- Booking by companion/status/start time.
- Message by conversation + created time.
- Notification by user + read state + created time.
- Subscription by user + status.
- Payment by internal reference/provider reference/status.
- Reports by status/severity/created time.
- Search vector/trigram fields where actually used.

Use `EXPLAIN ANALYZE` on realistic queries. Do not add indexes blindly; each index adds write/storage cost.

## 12.6 RLS and grants checklist

For every table reachable through a client API:

1. Enable RLS.
2. Review table grants separately from policies.
3. Revoke unnecessary `anon` and `authenticated` privileges.
4. Add explicit select/insert/update/delete policies.
5. Check `USING` and `WITH CHECK` behavior.
6. Test owner, non-owner, signed-out, blocked and admin cases.
7. Test service-role paths separately.
8. Confirm service-role credentials never reach the browser.
9. Run database policy tests in CI/staging.
10. Review views, RPCs and storage policies for accidental bypass.

RLS must be defense in depth, not a substitute for well-designed service boundaries. A policy that allows broad `authenticated` access is not secure merely because it is called RLS.

## 12.7 Migration standards

- One migration per coherent schema change.
- Never edit an already-applied production migration; create a forward migration.
- Include rollback/recovery notes for risky changes.
- Test migrations on a production-like staging copy.
- Use expand/contract changes for high-risk schema updates.
- Generate/refresh types after schema changes.
- Do not store secrets in migrations.
- Never run destructive migration without verified backup and explicit authorization.

---

# 13. API and Domain Service Contracts

## 13.1 General rules

- Validate input with runtime schemas.
- Enforce authentication and authorization on the server.
- Apply rate limits per user, IP and action as appropriate.
- Return predictable error codes and safe messages.
- Do not reveal whether private accounts/emails exist unnecessarily.
- Use idempotency for payments, bookings and credit consumption.
- Use pagination and bounded response sizes.
- Do not expose internal database errors.
- Record correlation/request IDs.

## 13.2 Suggested route/action groups

### Auth/account

- `POST /api/account/close-request` — authenticated request, confirmation and workflow.
- `GET /api/account/export` — authenticated data export request/status.
- `PATCH /api/account/preferences` — owner preferences.

Authentication endpoints should primarily use the auth provider's supported SDK/API rather than custom password handling.

### Profiles

- `POST /api/companion/profile` — create/update draft.
- `POST /api/companion/profile/submit` — submit for moderation.
- `GET /api/companions` — public search, only approved/published records.
- `GET /api/companions/[slug]` — public profile projection.
- `POST /api/companion/media/upload-intent` — authorized constrained upload.
- `POST /api/admin/profiles/[id]/decision` — moderator-only decision with reason.

### Discovery

- `GET /api/activities`.
- `GET /api/locations`.
- `GET /api/search/suggestions` (rate-limited, privacy-safe).

### Availability/booking

- `GET /api/companions/[id]/availability` — only public availability slots/summary.
- `POST /api/bookings` — validated request and idempotency.
- `POST /api/bookings/[id]/accept` — companion authorization and re-check.
- `POST /api/bookings/[id]/decline`.
- `POST /api/bookings/[id]/cancel`.
- `POST /api/bookings/[id]/complete` — controlled completion flow.
- `GET /api/bookings` — scoped list.

### Messaging/safety

- `GET /api/conversations`.
- `POST /api/conversations` — only for eligible parties/action.
- `POST /api/conversations/[id]/messages`.
- `POST /api/users/[id]/block`.
- `POST /api/reports`.

### Subscriptions/payments

- `GET /api/plans` — active public plans.
- `POST /api/subscriptions/checkout` — server resolves plan/price.
- `POST /api/subscriptions/cancel`.
- `POST /api/payments/webhooks/[provider]` — signature verification; no user session assumed.
- `POST /api/payments/refund-request` — permissioned internal/customer workflow.

### Admin

Use explicit permission checks for every endpoint. Avoid generic admin CRUD that allows updating arbitrary fields.

## 13.3 Error contract

Use a consistent shape such as:

```json
{
  "error": {
    "code": "BOOKING_SLOT_UNAVAILABLE",
    "message": "That time is no longer available. Please choose another slot.",
    "requestId": "server-generated-correlation-id"
  }
}
```

Never include stack traces, SQL, secrets, private identifiers or internal moderation signals in user-facing errors.

## 13.4 Background jobs

Use a managed queue/scheduler when necessary for:

- Expiring booking holds.
- Subscription reminders and renewal reconciliation.
- Notification delivery/retry.
- Media processing and scanning.
- Search index refresh.
- Scheduled profile expiry/review.
- Data retention/deletion workflows.
- Payment reconciliation.

Jobs must be idempotent, observable and retry-safe. A cron endpoint must be authenticated with a strong secret or platform identity and must not be publicly callable without verification.

---

# 14. PWA and Responsive Web Application Requirements

## 14.1 PWA basics

- Web app manifest with name, short name, icons, theme/background colors, start URL and standalone display.
- Valid icons including maskable assets where appropriate.
- Service worker with versioned cache strategy.
- Install guidance that respects browser capability and user choice.
- Update notification and safe activation strategy.
- Web Push only after explicit permission and a real backend subscription flow.
- Offline fallback page.
- Connection status feedback where useful.

## 14.2 Cache policy

**May cache:** immutable versioned static assets, public shell resources and explicitly public content with a safe freshness policy.

**Must not be cached in shared/public cache:** private messages, customer/companion dashboards, verification documents, private contact information, payment details, admin data, support evidence or authenticated API responses.

Do not assume service worker cache is private merely because the UI is behind login. Design explicit network-only or carefully scoped strategies for authenticated data. Clear account-specific caches on logout where relevant.

## 14.3 Offline behavior

Offline mode may show a basic shell, cached static help or previously loaded non-sensitive public information. It must not pretend a booking, cancellation, payment or message has succeeded while offline. Queueing sensitive write operations requires careful conflict and duplicate handling and should be deferred unless designed and tested.

## 14.4 Cross-platform

Test current supported versions of Chrome/Android, Safari/iOS, Chrome/desktop, Edge and Firefox. Browser APIs such as push, install prompt and background sync vary. Use progressive enhancement and explain unavailable features rather than rendering broken controls.

---

# 15. SEO, Local Discovery and Content Governance

## 15.1 Indexation policy

Index only pages that provide meaningful, authorized, public content. Do not index:

- Draft or unapproved profiles.
- Suspended profiles.
- Private dashboards.
- Search result combinations with thin/duplicate content.
- Internal support/admin pages.
- Private account routes.
- Sensitive personal data.

Provide canonical URLs and remove or redirect URLs when profiles are deleted or unpublished. Avoid exposing deleted personal data in cached search snippets; provide a removal/revalidation workflow.

## 15.2 Technical SEO

- Unique title and description per indexable page.
- Canonical URL.
- XML sitemap segmented if necessary.
- Robots rules.
- Open Graph and social metadata.
- Breadcrumbs.
- Semantic HTML.
- Descriptive internal links.
- Correct status codes.
- Noindex for private/ineligible pages.
- Image dimensions, responsive assets and descriptive alt text.
- Structured data only where accurate and permitted.

Possible schema types include `Organization`, `WebSite`, `BreadcrumbList`, `Article` and appropriately consented `Person` data. Do not use `AggregateRating`, reviews, prices, availability or business schema if it does not match actual visible content and applicable structured-data guidelines. Validate with current tools before launch.

## 15.3 City and activity pages

Launch with a small number of city pages that have unique value: local activity guidance, real available categories, practical safety information, genuinely useful FAQs and approved inventory. A city page with no supply should not claim “companions available now”. Provide a waitlist or honest limited-inventory state.

Do not generate hundreds of near-identical keyword doorway pages. City/activity combinations must be useful to humans, not only search crawlers.

## 15.4 SEO content workflow

CMS authoring fields:

- Title.
- Slug.
- Summary.
- Body.
- Author/editor.
- Publication status.
- Publish date.
- Last reviewed date.
- Canonical URL.
- Meta title/description.
- Featured image and alt text.
- Related categories/cities.
- Internal links.
- Legal/editorial review state.

Require human review for safety, legal, pricing and policy content. AI may draft but may not autonomously publish sensitive or legal content.

## 15.5 GEO/AEO/AIO

Use clear natural language, useful definitions, factual FAQs and consistent business information. Do not promise that content will rank in AI assistants. Optimize for usefulness, accuracy, trust and clear structure—not keyword stuffing or fabricated authority.

---

# 16. Analytics, Experimentation and Product Metrics

## 16.1 Event taxonomy

Use a documented, versioned event taxonomy. Examples:

Acquisition:
- `landing_page_viewed`
- `city_page_viewed`
- `activity_page_viewed`
- `campaign_landing_viewed`

Activation:
- `account_created`
- `email_verified`
- `companion_profile_started`
- `companion_profile_submitted`
- `companion_profile_approved`

Discovery:
- `search_submitted`
- `filter_applied`
- `profile_viewed`
- `profile_saved`

Conversion:
- `enquiry_created`
- `booking_requested`
- `booking_accepted`
- `booking_confirmed`
- `booking_completed`
- `subscription_checkout_started`
- `subscription_activated`

Retention:
- `repeat_booking_created`
- `subscription_renewed`
- `subscription_cancelled`

Support/trust:
- `report_submitted`
- `support_ticket_created`
- `cancellation_started`
- `account_deletion_requested`

Do not put names, email, phone, exact location, message text, ID references or other sensitive data into analytics event properties.

## 16.2 North-star metric

A useful initial north-star metric is **completed, policy-compliant bookings per active launch city per week**, interpreted alongside safety, complaint and cancellation metrics. Do not optimize bookings at the expense of trust or consent.

## 16.3 Funnel metrics

- Visit → profile discovery.
- Search → profile view.
- Profile view → enquiry.
- Enquiry → booking request.
- Request → acceptance.
- Acceptance → payment/confirmation.
- Confirmation → completion.
- Completion → review.
- First booking → repeat booking.
- Registration → approved companion profile.
- Approved profile → first valid enquiry.

## 16.4 Marketplace liquidity metrics

Track supply and demand separately:

- Approved active companions by city/activity.
- Companions with availability in next 7/30 days.
- Customer search demand by city/activity.
- Search-to-result success rate.
- No-result searches.
- Booking acceptance rate.
- Median response time.
- Booking completion/cancellation/no-show rates.

Do not publish internal counts as public social proof without verifying and defining them.

## 16.5 Experiment rules

- State a hypothesis before an experiment.
- Define primary and guardrail metrics.
- Avoid tests that obscure price or cancellation.
- Never test safety degradation.
- Do not target protected classes unfairly.
- Stop experiments causing clear harm, complaints or misleading outcomes.
- Keep a changelog of tests.

---

# 17. Privacy, Legal and Regulatory Readiness (India-first)

## 17.1 Legal review is mandatory

Obtain professional review of the actual operating model, especially whether the platform acts as a marketplace/e-commerce entity, intermediary, service provider, payment facilitator or some combination. The correct role can depend on facts such as who contracts with the customer, who sets rates, who collects payment, who controls service delivery and how disputes are handled.

Review at minimum:

- Digital Personal Data Protection Act, 2023 and phased commencement notifications.
- Digital Personal Data Protection Rules, 2025 and applicable commencement dates.
- Consumer Protection Act, 2019 and Consumer Protection (E-Commerce) Rules, 2020 as amended.
- Consumer Protection (E-Commerce) (Amendment) Rules, 2026, scheduled to take effect 1 January 2027.
- Information Technology Act and applicable intermediary rules, where relevant.
- Payment-provider, RBI/NPCI and payment aggregator requirements as they apply to the chosen arrangement.
- Tax, GST, invoicing and withholding obligations as advised by a tax professional.
- Employment/contractor classification and companion terms.
- Advertising and consumer-disclosure requirements.
- Applicable state/local laws and safety obligations.
- International privacy/consumer laws before expanding outside India.

Do not claim legal compliance based solely on this checklist.

## 17.2 DPDP implementation approach

The DPDP Rules, 2025 have staggered commencement. Do not assume all provisions commenced on the same date. Maintain a dated legal register and have counsel verify the provisions in force for the intended launch date and the platform's role. Build for the full expected operational requirements rather than waiting for every commencement date.

Design for:

- Clear notices describing personal data and purposes.
- Purpose limitation.
- Data minimization.
- Appropriate consent and withdrawal flow where consent is the applicable basis.
- Evidence of notice/consent version.
- Access/correction/erasure request workflow.
- Grievance contact and request handling.
- Processor/vendor agreements and data-flow inventory.
- Security safeguards.
- Breach response and notification assessment.
- Retention and deletion rules.
- Special handling of children's data, while this platform's intended eligibility is 18+.

Do not ask for or retain data without a documented purpose and approved retention period.

## 17.3 E-Commerce Rules readiness

The 2026 E-Commerce Rules amendment is scheduled to commence on 1 January 2027. Design now for transparent legal entity/contact/grievance information, fair search/ranking, clear sponsored listing disclosure, complaint acknowledgement and tracking, clear fee/price communication and dark-pattern avoidance. Review the exact Gazette text and obtain counsel's applicability advice before launch. Do not represent a promotional position as organic ranking.

## 17.4 Privacy data map

For every data element, document:

- What data is collected.
- Who provides it.
- Why it is collected.
- Whether it is public/private/sensitive/high-risk.
- Which system/provider processes it.
- Which roles can access it.
- Retention period.
- Deletion/anonymization method.
- Whether cross-border transfer is involved.

## 17.5 Data retention and deletion

Create a retention schedule. Do not retain all messages, verification artifacts and financial records indefinitely by default. Some records may need retention for legal/financial/security reasons; others should be deleted or anonymized when no longer required. Legal counsel must define record-specific obligations. Account deletion may need staged deletion and lawful retention of limited transactional evidence.

---

# 18. Application Security Standard and Secure Engineering

## 18.1 Security baseline

Use OWASP ASVS 5.0.0 as a security verification reference and the current OWASP Top 10 as a risk-awareness guide. Define the target verification level with a security professional; do not label the application “ASVS certified”. For a consumer marketplace holding personal information and processing payments, prioritize robust authentication, authorization, data protection, secure design, validation, logging and business-logic abuse prevention.

## 18.2 Threat model

At minimum model:

| Threat | Example | Required controls |
|---|---|---|
| Account takeover | Credential stuffing, reset abuse | Auth provider controls, rate limits, MFA for privileged roles, session revocation, anomaly alerts |
| Broken access control | Customer reads another user's booking | Server permission checks, RLS, ownership checks, negative tests |
| IDOR | Changing booking/profile ID in URL | Object-level authorization on every read/write |
| Privilege escalation | User submits `role=admin` | Server-managed roles, protected admin mutations, audit logs |
| Data leak | Private phone/ID included in profile API | Data separation, response schemas, RLS, output tests |
| Payment manipulation | Browser changes price/status | Server-side pricing, provider verification, signed webhooks |
| Webhook replay | Same event delivered repeatedly | Signature, unique event ID, idempotency, replay-safe processing |
| Double booking | Concurrent accepts | Transaction, DB exclusion/locking, race tests |
| XSS | Malicious bio/message | Sanitization, escaping, CSP, avoid unsafe HTML |
| CSRF | Cross-site authenticated mutation | SameSite cookies, CSRF protections appropriate to auth model, origin checks |
| SSRF | User-controlled URL fetch | No arbitrary server fetch, allowlists, IP/domain validation, egress controls |
| Upload abuse | Malicious image/HTML/polyglot | Type sniffing, size limits, quarantine, malware scan, re-encode, isolated serving |
| Enumeration | Discover account emails | Generic auth responses, rate limits, monitoring |
| Scraping | Bulk collection of public profiles | Rate limits, pagination caps, bot controls, minimize public personal data |
| Admin abuse | Unauthorized export or suspension | Least privilege, MFA, reason capture, audit, dual control for critical actions |
| Location leakage | Exact coordinates exposed | Coarse public locations, no raw coordinate responses, privacy review |
| Abuse via messaging | Harassment/scams | Block/report, rate controls, case review, policy enforcement |

## 18.3 Authentication requirements

- Use mature auth provider rather than custom password storage.
- Enforce secure password policy according to provider capabilities and current guidance.
- Enable breached-password protection if available.
- Configure email verification.
- Rate-limit auth endpoints.
- Protect password reset from account enumeration.
- Revoke sessions after password reset or serious compromise.
- Require MFA for admins and high-risk operators.
- Use secure cookies and HTTPS.
- Set session lifetimes based on risk and platform capabilities.
- Protect service-to-service secrets.

## 18.4 Authorization requirements

- Deny by default.
- Check user status and role for each protected operation.
- Check object ownership and relationship.
- Check workflow state before each transition.
- RLS for exposed database access.
- Separate support, moderation, finance and admin permissions.
- Do not rely on URL obscurity, frontend route guards or hidden buttons.
- Add automated negative tests for every sensitive resource.

## 18.5 Input/output security

- Validate types, formats, lengths, ranges and relationships.
- Normalize before comparing.
- Use parameterized SQL/ORM queries.
- Escape output by default.
- Sanitize rich text with a strict allowlist.
- Avoid `dangerouslySetInnerHTML` unless there is a reviewed sanitized use case.
- Use safe redirect allowlists.
- Validate webhook request bodies and file metadata.

## 18.6 Upload security

- Allow only required formats.
- Enforce max bytes and pixel dimensions.
- Check actual file signatures, not only extension/MIME header.
- Reject SVG/HTML or sanitize through a vetted pipeline if they are not required.
- Upload to a private quarantine bucket.
- Scan for malware where feasible.
- Re-encode images into safe raster formats.
- Strip EXIF metadata including GPS.
- Moderate before publication.
- Generate opaque storage keys.
- Use short-lived signed URLs for private media.
- Do not trust client filenames.

## 18.7 Web security headers

Configure and test:

- Content-Security-Policy (start with Report-Only where necessary, then enforce).
- Strict-Transport-Security after HTTPS setup is stable.
- X-Content-Type-Options.
- Referrer-Policy.
- Permissions-Policy.
- Frame protections through CSP `frame-ancestors`.
- Secure cookie attributes.

The exact CSP must match required scripts, images, fonts, payment checkout, analytics and verification providers. Do not use broad `unsafe-eval`/`unsafe-inline` casually. Document exceptions.

## 18.8 Secrets management

- Use hosting/provider secret managers.
- Keep `.env.local` out of Git.
- Provide `.env.example` with names and placeholders only.
- Separate publishable browser keys from server secrets.
- Never expose database service-role key, payment secret, webhook secret, verification secret or email API key to the client.
- Rotate secrets after suspected exposure.
- Maintain an emergency key-revocation procedure.

## 18.9 Security testing

- Dependency scanning.
- Static analysis where practical.
- Secret scanning.
- RLS tests.
- Auth/authorization tests.
- Input validation tests.
- Webhook signature tests.
- Upload tests.
- Rate-limit tests.
- E2E abuse scenarios.
- Staging penetration test by qualified reviewer before meaningful public scale.

No public launch with unresolved critical/high security findings.

---

# 19. Performance, Reliability and Scalability

## 19.1 Performance principles

- Prefer server rendering for crawlable public content.
- Keep client JavaScript small.
- Load only the code needed for the current route.
- Optimize images and fonts.
- Paginate large lists.
- Use database indexes backed by query plans.
- Avoid N+1 queries.
- Cache only data that is safe and genuinely reusable.
- Avoid caching private user-specific responses publicly.
- Use streaming/suspense where it improves perceived performance without hiding errors.

## 19.2 Core Web Vitals

Use current Core Web Vitals guidance and measure field data when available. Track LCP, INP and CLS. Define project-specific budgets for page weight, image size, JS, server response and database query latency after measuring the baseline. Do not claim “90+ Lighthouse guaranteed” without actual tests on representative pages and devices.

## 19.3 Reliability

- Health checks for app and critical dependencies.
- Error monitoring with alert routing.
- Structured logs with request IDs.
- Database backups and restore tests.
- Payment reconciliation.
- Queue retry/dead-letter handling where applicable.
- Graceful provider outage handling.
- User-friendly maintenance/error states.
- Rollback plan for deployment and database changes.

## 19.4 Scalability path

Start with one deployable application and managed PostgreSQL. Scale in this order:

1. Optimize slow queries and indexes.
2. Add caching for safe public content.
3. Add background jobs for non-interactive tasks.
4. Add read replicas/search infrastructure if measured need exists.
5. Separate heavy modules only when justified.
6. Introduce dedicated services only with clear ownership, monitoring and operational capacity.

Do not introduce Kafka, Kubernetes, multi-region active-active or microservices because they sound enterprise-grade. Complexity without demonstrated need reduces reliability for a small team.

---

# 20. Notifications and Communication Operations

## 20.1 Notification channels

- In-app notification centre.
- Transactional email.
- Web Push (opt-in).
- SMS/WhatsApp only where approved, consented and operationally justified.

## 20.2 Events

Notify for registration verification, profile submission/decision, booking request/decision, payment status, cancellation, booking reminder, new message, review eligibility, subscription renewal/failure/cancellation and support updates.

## 20.3 Requirements

- User preference controls.
- Mandatory transactional vs optional marketing classification.
- Unsubscribe/opt-out for marketing where required.
- No marketing opt-in preselected.
- Deduplicate using event idempotency.
- Retry transient failures.
- Log provider response and delivery state without unnecessary personal data.
- Do not show sensitive message text in push previews by default.
- Respect local timezones for reminders.

---

# 21. AI Features — Safe, Optional and Cost-Controlled

AI features must not be required for the marketplace to operate.

## 21.1 Potential features

- Draft profile bio from user-supplied facts.
- Suggest missing profile fields.
- Translate public descriptions with user approval.
- Interpret natural language search into existing filters.
- Suggest activities based on explicit selected interests.
- Draft support replies for an agent to approve.
- Categorize reports for human triage.
- Summarize internal operational metrics without exposing unnecessary personal data.

## 21.2 Prohibited AI behavior

- Invent user history, interests, qualifications, identity or experience.
- Create fake testimonials or reviews.
- Generate fake user profiles.
- Claim AI has verified identity or safety.
- Autonomously issue permanent bans for serious cases without human review and appeal.
- Read private messages for unrelated model training.
- Expose sensitive profile data to an AI vendor without a documented purpose and approved processor terms.
- Pretend AI is a human companion or human support agent.

## 21.3 AI architecture

- Provider abstraction.
- Server-side API calls only.
- Strict input/output schemas.
- Prompt/version tracking.
- Rate and spend limits.
- Abuse monitoring.
- Data minimization/redaction.
- Human confirmation for public profile changes, moderation decisions and support actions.
- Feature flags and graceful fallback.
- Clear AI disclosure where a user interacts with AI-generated content.

---

# 22. Development Workflow and AI Context Engineering

## 22.1 First task for the coding agent

Before writing code, produce an **implementation reconnaissance report** containing:

- Repository tree (relevant folders only).
- Current framework and version.
- Package manager and lockfile.
- Existing routes/pages.
- Existing components/design system.
- Backend and database integration.
- Authentication integration.
- Existing migrations and RLS status.
- Existing environment variable names (never values/secrets).
- Tests and CI status.
- Deployment target.
- Existing features and gaps.
- Critical technical debt.

Then update `docs/PROJECT_CONTEXT.md` and create a phased implementation plan based on the actual repository.

## 22.2 Work breakdown structure

Create epics:

- EPIC-01 Repository and architecture foundation.
- EPIC-02 Design system and public website.
- EPIC-03 Authentication and account lifecycle.
- EPIC-04 Customer profile and preferences.
- EPIC-05 Companion onboarding/profile moderation.
- EPIC-06 Public discovery/search.
- EPIC-07 Availability and booking.
- EPIC-08 Messaging and safety.
- EPIC-09 Membership and entitlements.
- EPIC-10 Payment integration and reconciliation.
- EPIC-11 Admin and support operations.
- EPIC-12 CMS and SEO.
- EPIC-13 PWA and notifications.
- EPIC-14 Analytics and experimentation.
- EPIC-15 Security, accessibility and launch readiness.

Each epic must be decomposed into small tasks and independently testable deliverables.

## 22.3 Task template

```text
TASK ID:
TITLE:
USER PROBLEM:
PERSONA:
EXPECTED OUTCOME:
SCOPE:
OUT OF SCOPE:
DEPENDENCIES:
DATA MODEL IMPACT:
PERMISSIONS / RLS:
VALIDATION RULES:
ERROR / EMPTY / LOADING STATES:
ANALYTICS EVENTS:
ACCESSIBILITY REQUIREMENTS:
SECURITY / PRIVACY RISKS:
ACCEPTANCE CRITERIA:
TESTS:
DOCUMENTATION UPDATES:
```

## 22.4 Recommended implementation order

### Phase 0 — Reconnaissance and discovery

- Inspect repository and reference website.
- Verify competitor functionality and note unknowns.
- Confirm target geography, platform roles and operating assumptions.
- Write product specification, context and architecture decision records.
- Create risk register.

**Exit gate:** Owner can review the scope, assumptions, MVP and exclusions before major development begins.

### Phase 1 — Foundation

- Configure app and environments.
- Establish design tokens and base components.
- Configure managed database/auth.
- Create migrations and RLS/grants.
- Add error handling, logging and CI.
- Create seed/demo environment.

**Exit gate:** A user can sign in/out in a test environment, migrations run repeatably and RLS negative tests pass.

### Phase 2 — Public site and discovery

- Homepage and content pages.
- Activity/location taxonomy.
- Approved profile read model.
- Search, filters and profile detail.
- SEO and responsive layouts.

**Exit gate:** Public pages render real database records only and do not leak private profile data.

### Phase 3 — Companion application and moderation

- Multi-step draft wizard.
- Media quarantine and moderation.
- Submit/approve/request-changes workflow.
- Notifications and audit events.

**Exit gate:** Only approved/published profiles are public; users can edit/resubmit safely.

### Phase 4 — Booking and availability

- Availability rules and exceptions.
- Booking request lifecycle.
- Transactional conflict prevention.
- Cancellation and event history.

**Exit gate:** Concurrent booking tests prove no double-confirmation; user cannot force illegal status transitions.

### Phase 5 — Messaging and trust operations

- Conversations and text messages.
- Block/report.
- Moderation queue.
- Support tickets and grievance flow.

**Exit gate:** Unauthorized users cannot access conversations or reports; urgent case workflows and audit history work.

### Phase 6 — Subscription and finance

- Plans/entitlements.
- Provider sandbox integration.
- Signed webhooks and idempotency.
- Subscription state machine.
- Refund/reconciliation operations.

**Exit gate:** Test mode events reconcile correctly; production remains disabled until provider approval and real credentials are verified.

### Phase 7 — Admin/CMS/analytics

- Role-specific admin modules.
- CMS and metadata.
- Analytics events and reports.
- Audit log viewer.

**Exit gate:** Permissions are granular, critical changes are audited and analytics contain no personal data.

### Phase 8 — PWA and hardening

- Manifest, icons, service worker and safe cache policy.
- Push subscription flow if enabled.
- Accessibility audit.
- Security and performance audit.
- Backup/restore test.

**Exit gate:** No private data is cached in shared storage; critical user journeys pass across target devices.

### Phase 9 — Controlled pilot and launch

- Legal review.
- Provider approvals.
- Staff training.
- Limited-city pilot.
- Monitor safety/support/booking liquidity.
- Fix critical defects.
- Controlled public expansion.

**Exit gate:** Formal go/no-go signed by product owner and relevant legal/security/payment stakeholders.

## 22.5 AI coding agent response format

For each completed task, report:

1. Objective.
2. Files changed.
3. Database/migration impact.
4. User-visible behavior.
5. Security/permission changes.
6. Tests run and actual results.
7. Known limitations.
8. Required credentials/configuration.
9. Documentation updated.
10. Next smallest task.

Do not dump enormous code explanations unless requested. Put durable project knowledge in repo documentation, not only in chat.

---

# 23. QA Strategy and Test Catalogue

## 23.1 Test layers

- Unit: pure functions, schema validation, pricing, state transitions and entitlement resolution.
- Integration: DB, RLS, storage, auth, payment adapters, webhook handlers and email.
- E2E: real journeys through the UI in a staging-like environment.
- Accessibility: axe plus keyboard/screen reader manual tests.
- Security: threat-specific negative tests and qualified independent review.
- Performance: representative pages and realistic mobile network/device profile.

## 23.2 Critical test scenarios

### Authentication and access

- Signed-out visitor cannot access dashboard API.
- Customer cannot access companion-only functions.
- Companion cannot access another companion's draft/profile management.
- User cannot alter their own role through API/database input.
- Support agent cannot view raw verification documents unless explicitly authorized and necessary.
- Admin role assignment requires privileged permission and audit.

### Profile and moderation

- Draft profile is not publicly searchable.
- Submitted profile remains private until approved.
- Suspended profile disappears from public discovery.
- A paid/featured profile cannot bypass moderation.
- Unsafe upload is rejected/quarantined.
- EXIF GPS metadata is removed from published images.
- User can correct and resubmit.

### Search/privacy

- Public API returns only approved profile fields.
- Search filters do not expose private location.
- Pagination limits are enforced.
- No-results state is useful.
- Sponsored results are labelled.
- Search ranking is stable and not secretly manipulated.

### Booking

- Customer can request only eligible dates/times.
- Companion can accept only their own booking requests.
- Customer cannot accept a booking on behalf of companion.
- Invalid status transitions are rejected.
- Simultaneous acceptance of conflicting bookings cannot both succeed.
- Expired holds release correctly.
- Cancellation fees are based on stored policy snapshot.
- User sees clear timezone.

### Payments/subscriptions

- Client cannot change price or currency.
- Invalid webhook signature is rejected.
- Duplicate event is processed once.
- Out-of-order event cannot reactivate a cancelled/expired subscription incorrectly.
- Payment failure does not grant entitlements.
- Refund state changes only after provider confirmation.
- Failed payout is visible and reconciled.
- Subscription cancellation is clear and not obstructed.

### Messaging/safety

- Non-participant cannot read conversation.
- Blocked pair cannot message or request new booking.
- Reports are private.
- Notification preview does not expose message content by default.
- Reported content is preserved only under appropriate restricted policy.

### PWA

- App installs where supported.
- Service worker updates correctly.
- Logout does not leave private dashboard data visible from app cache.
- Offline state never claims a payment/booking succeeded.
- Push permission is requested only after user intent.

### Accessibility

- Keyboard-only registration, discovery, booking and cancellation.
- Screen reader reads form labels and validation.
- Dialog focus behavior is correct.
- Contrast and touch targets meet target standard.
- Reduced-motion preference works.

## 23.3 Test data rules

- Use synthetic data only in non-production environments.
- Label demo profiles as demo.
- No fake verification claims.
- No fake reviews/testimonials.
- Do not use production personal data in test fixtures.
- Never commit production secrets or real payment payloads containing personal data.

---

# 24. DevOps, Deployment and Operations

## 24.1 Environments

- Local development.
- CI test.
- Staging/preview.
- Production.

Each environment has separate database and storage resources where possible. Production data must not be copied to local or preview environments without an approved, minimized and anonymized process.

## 24.2 CI pipeline

On every pull request:

1. Install from lockfile.
2. Formatting/lint.
3. Type check.
4. Unit tests.
5. Migration validation.
6. RLS/policy tests where feasible.
7. Build.
8. Dependency/secret scan.
9. E2E smoke tests on staging/preview where configured.

Block merge on relevant failures. Do not ignore failing checks without a tracked reason and owner.

## 24.3 Deployment

- Use protected main branch.
- Review changes before production.
- Back up before risky migration.
- Deploy app and migrations with a documented sequence.
- Verify health checks and critical flows after deploy.
- Monitor error/payment/webhook alerts.
- Keep rollback instructions.
- For destructive schema changes, use staged migrations and data validation.

## 24.4 Monitoring

Monitor:

- Application availability and 5xx errors.
- API latency.
- Database connection and query health.
- Auth failures and unusual activity.
- Webhook receipt and processing failures.
- Payment reconciliation mismatch.
- Booking conflict rate.
- Queue backlog/retry failures.
- Email delivery failures.
- Storage upload/processing errors.
- Support/safety queue age.

Logs must be structured and privacy-safe. Use retention and access controls. Do not log complete message text, ID information, full request bodies or payment credentials.

## 24.5 Incident response

Prepare runbooks for:

- Suspected data breach.
- Credential leak.
- Account takeover wave.
- Payment provider outage.
- Webhook backlog.
- Database outage/corruption.
- Malicious profile/media campaign.
- Safety incident escalation.
- Service denial/bot attack.

Each runbook should state detection, severity, containment, communication owner, evidence preservation, recovery, legal notification review and post-incident actions. Do not improvise breach notification timelines; counsel must assess the applicable law and current commencement rules.

## 24.6 Backup and recovery

- Automated database backups according to provider plan.
- Point-in-time recovery if available and justified.
- Storage backup/versioning where appropriate.
- Encrypted backup access.
- Restore test on a schedule.
- Document RPO/RTO targets based on business capacity.
- Do not claim backups work until a restore has been performed and verified.

---

# 25. Business Operations and Marketplace Launch

## 25.1 City-by-city launch

Launch in a small number of cities rather than all of India simultaneously. Pick a city based on actual supply, demand, operational capacity, partner availability, support coverage and legal review—not just population or SEO opportunity.

For each launch city, define:

- Eligible activity categories.
- Minimum approved companion supply.
- Quality and verification criteria.
- Customer acquisition plan.
- Support hours and escalation route.
- Local venue/public-meeting guidance.
- City page content.
- Launch budget and CAC tracking.
- Pause conditions if safety/support load exceeds capacity.

## 25.2 Supply acquisition

Recruit companions through transparent outreach. Explain the service, permitted activities, platform fees, membership costs, cancellation rules, verification process, data use and payout conditions. Do not promise guaranteed income or bookings. Do not create fake profiles to make inventory look larger.

## 25.3 Demand acquisition

Potential channels:

- Local SEO and useful city/activity guides.
- Search marketing after unit economics are known.
- Partnerships with legitimate event/community businesses, subject to legal review.
- Referral programs with clear terms.
- Creator/educational content.
- Organic social content explaining permitted activities and trust features.

Do not use misleading ads, fake testimonials or undisclosed paid endorsements.

## 25.4 Marketplace liquidity

A marketplace can have excellent code and still fail if there is not enough relevant local supply. Track search-with-no-results, companion availability, response time, acceptance and completed bookings by city/activity. Do not expand paid customer acquisition into a city where the platform cannot fulfill demand honestly.

## 25.5 Customer support operations

Define:

- Support categories and queues.
- Public contact channels.
- Acknowledgment and resolution targets.
- Escalation to trust & safety.
- Refund/finance escalation.
- Grievance officer role/contact.
- Complaint record and tracking number.
- Staff access restrictions.
- Agent training and quality review.

## 25.6 Operating policies

Create reviewed policies for:

- Acceptable use.
- Community conduct.
- Prohibited services.
- Profile media and identity claims.
- Verification language.
- Booking and cancellation.
- No-shows.
- Refunds.
- Reviews.
- Safety reports.
- Account suspension and appeals.
- Data access/deletion.
- Law enforcement requests.
- Staff access to personal data.

---

# 26. Launch Economics, Cost Control and Tool Choices

## 26.1 Do not optimize for “free” at the expense of safety

A low-cost stack is appropriate for development and pilot validation, but payments, verification, SMS, storage, email volume, logs, backups and support all have real costs. Do not promise a permanently free production system. Use free tiers only after checking their commercial terms, limits, data region, backups, rate limits and uptime expectations.

## 26.2 Cost-control measures

- Start with modular monolith.
- Limit paid AI calls; AI is optional.
- Use email for most non-urgent transactional messages; reserve SMS for important workflows where justified.
- Compress/resize images.
- Set upload limits and storage lifecycle policies.
- Use database pagination and indexes.
- Avoid expensive geospatial queries until demand exists.
- Track payment and payout provider fees.
- Set alerts for cloud spend.
- Separate development/test workloads.
- Do not run unnecessary third-party analytics trackers.

## 26.3 Vendor comparison checklist

For every vendor, compare:

- Business category approval.
- India availability.
- Data location and subprocessors.
- Security documentation.
- API and webhook maturity.
- Sandbox quality.
- Pricing and hidden fees.
- Refund/dispute behavior.
- Support SLA.
- Data export/deletion.
- Exit/migration cost.
- Lock-in risk.

Record the selection and rejection reasons in `docs/DECISIONS.md`.

---

# 27. Risk Register

Maintain this table in the project and update probability/impact as evidence changes.

| Risk | Likelihood/impact at discovery | Mitigation | Owner |
|---|---|---|---|
| Payment provider rejects category/model | Medium/High | Written pre-approval before live payment feature; provider adapter; manual pilot fallback | Founder/Finance |
| Weak marketplace liquidity | High/High | City pilot, supply recruitment, search demand monitoring, no premature scale | Product/Growth |
| Fake or misleading profiles | High/High | Moderation, verification provider, reports, evidence workflow | Trust & Safety |
| Unsafe user interaction | Medium/Very High | Strict platonic policy, public venue guidance, block/report, response runbook, no safety guarantees | Trust & Safety |
| Privacy leak of ID/contact/location | Medium/Very High | Data separation, RLS, storage isolation, no public coordinates, testing | Engineering/Security |
| Booking double allocation | Medium/High | Transactional reservation, DB constraints, race tests | Engineering |
| Payment/webhook mismatch | Medium/High | Signature, idempotency, reconciliation and alerts | Engineering/Finance |
| Dark-pattern or ranking non-compliance | Medium/High | Transparent sponsored labels, fair ranking, UX audit, legal review | Product/Legal |
| DPDP/E-Commerce legal changes | Medium/High | Dated legal register, counsel review, configurable notices/workflows | Legal/Privacy |
| Overbuilt architecture | High/Medium | Modular monolith, staged roadmap, measure before splitting services | Tech Lead |
| AI-generated misinformation | Medium/Medium | Human review, constrained generation, no automatic publication | Product |
| PWA leaks private cache | Medium/High | Network-only private routes, cache tests, logout handling | Engineering |
| Poor accessibility | Medium/Medium | WCAG target, component guidelines, automated/manual audits | Design/QA |
| Excessive cloud/vendor cost | Medium/Medium | Usage budgets, alerts, cost reviews, limit AI/SMS/media | Founder/Engineering |

---

# 28. Pre-Launch Checklist (Go/No-Go)

## Product

- [ ] Product scope, permitted categories and prohibited use are signed off.
- [ ] Terms, privacy, cancellation/refund, community and safety policies have legal review.
- [ ] Public pages accurately describe the service.
- [ ] No fake profiles, reviews, verification or statistics.
- [ ] Customer and companion journeys pass E2E.
- [ ] Support/grievance details are published and staffed.

## Trust and safety

- [ ] 18+ gate and account restrictions work.
- [ ] Profile approval is mandatory before publication.
- [ ] Identity verification is accurately described.
- [ ] Report/block works from all relevant places.
- [ ] Moderation queue and escalation runbook are staffed.
- [ ] Public meeting guidance is clear.
- [ ] No prohibited service categories or copy.

## Security and privacy

- [ ] RLS enabled and grants reviewed on all exposed tables.
- [ ] Admin MFA enabled.
- [ ] Secrets are not in browser bundles or repository.
- [ ] Upload scanning/validation configured.
- [ ] Web security headers configured.
- [ ] Data map and retention schedule approved.
- [ ] Account access/deletion workflows tested.
- [ ] Security tests run; no unresolved critical/high findings.
- [ ] Backup and restore verified.

## Payments

- [ ] Provider has approved the exact business and funds flow.
- [ ] Production keys/webhooks are configured securely.
- [ ] Signature and idempotency tests pass.
- [ ] Payment and refund reconciliation works.
- [ ] Fees and renewal terms are transparent.
- [ ] Companion settlement/payout arrangement is approved.
- [ ] No unsupported wallet/escrow claims.

## UX and accessibility

- [ ] Mobile, tablet and desktop screens reviewed.
- [ ] Forms work with keyboard and screen readers.
- [ ] Contrast/focus/errors checked.
- [ ] Checkout and cancellation are not deceptive or obstructive.
- [ ] Reduced-motion and reflow behavior tested.

## SEO and performance

- [ ] Titles/descriptions/canonicals are correct.
- [ ] Private/unapproved pages are noindex and protected.
- [ ] Sitemap contains only eligible public routes.
- [ ] Structured data is accurate.
- [ ] City pages have useful unique content.
- [ ] Core Web Vitals measured on key pages.

## Operations

- [ ] Monitoring and alerting tested.
- [ ] On-call/incident owner identified.
- [ ] Support and grievance workflows staffed.
- [ ] Terms of provider integrations and support escalations documented.
- [ ] Staging smoke tests pass.
- [ ] Rollback plan exists.
- [ ] City pilot supply and capacity are adequate.

A failed critical item means **NO-GO** until resolved or explicitly accepted in writing by the accountable business/legal/security owner with a documented mitigation. Legal, safety and security blockers cannot be waived by a coding agent.

---

# 29. Launch Roadmap and Success Gates

## Stage A — Prototype validation

Goal: validate the user problem and interface before expensive integrations.

Deliverables:
- Clickable UX prototype.
- Landing page.
- User interview notes.
- Activity taxonomy.
- Companion onboarding prototype.
- Competitor feature matrix.
- Initial legal/provider feasibility questions.

Success gate: people understand the strictly platonic proposition, onboarding is understandable and the marketplace model has a plausible supply acquisition path.

## Stage B — Private MVP

Goal: run the core workflows with a small invited group and controlled operations.

Deliverables:
- Real authentication and database.
- Companion profiles and moderation.
- Search and profile details.
- Enquiries/booking request lifecycle.
- Basic dashboards and admin.
- Support and trust/safety operations.
- Analytics and error monitoring.

Success gate: no critical security/privacy issues, workflows work reliably and users can complete tasks without staff manipulating database records.

## Stage C — City pilot

Goal: validate local demand, availability and booking completion.

Deliverables:
- Limited city launch.
- Clear supply acquisition process.
- Customer support coverage.
- Controlled payments only after approval.
- Booking and cancellation reporting.
- User feedback loop.

Success gate: sufficient relevant supply, sustainable operational workload, acceptable safety/complaint signals and measurable repeat usage.

## Stage D — Paid membership and scale

Goal: monetize validated value, not artificially restrict essential safety.

Deliverables:
- Plans/entitlements.
- Billing/renewals.
- Promoted placement with disclosures.
- Finance reconciliation.
- SEO content scale based on actual inventory.

Success gate: positive evidence of willingness to pay, renewal value, transparent customer understanding and provider/legal approval.

## Stage E — Expansion

Goal: additional cities, languages and international markets where legally supported.

Deliverables:
- Internationalization.
- Local payment providers.
- New city pages and local operations.
- Additional support/timezone capability.
- Regional policy/legal review.

Success gate: each market has validated supply, operational support, payment capability and legal sign-off.

---

# 30. Open Decisions the Product Owner Must Eventually Confirm

The coding agent should not block early architecture on every item. Choose safe reversible defaults and record assumptions, but surface these decisions before the affected feature goes live:

1. Final brand name, domain, positioning and visual identity.
2. Exact launch city/cities.
3. Exact permitted activity taxonomy.
4. Whether customers can book before purchasing a membership.
5. Whether companion membership is required or optional.
6. Whether platform revenue is subscription, booking commission, fixed fee or hybrid.
7. Price points and trial policy.
8. Whether companion payouts are platform-routed or handled through another approved flow.
9. Chosen payment provider and written category approval.
10. Chosen identity verification vendor and exact verification level.
11. Whether profile video is enabled at launch.
12. Support hours and emergency escalation policy.
13. Review publication/moderation policy.
14. Data retention periods and deletion exceptions.
15. Applicable legal entity, grievance officer and tax treatment.
16. Analytics provider and cookie/consent approach.
17. Whether AI features are enabled at launch.
18. Whether city-level discovery is sufficient or geospatial distance search is needed.
19. Launch SLA and monitoring ownership.
20. Budget for hosting, verification, messaging, support and provider fees.

---

# 31. Reference Standards and Official Documentation

The coding agent must re-check these sources at implementation time because standards, framework behavior, provider APIs and regulations may change.

## Product, framework and deployment

- Next.js App Router: https://nextjs.org/docs/app
- Next.js PWA guide: https://nextjs.org/docs/app/guides/progressive-web-apps
- Next.js production checklist: https://nextjs.org/docs/app/guides/production-checklist
- Next.js deployment: https://nextjs.org/docs/app/getting-started/deploying

## Database and security

- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase securing data: https://supabase.com/docs/guides/database/secure-data
- Supabase product security: https://supabase.com/docs/guides/security/product-security
- OWASP ASVS: https://asvs.owasp.org/
- OWASP project: https://owasp.org/projects/ASVS

## Accessibility

- W3C WCAG overview: https://www.w3.org/WAI/standards-guidelines/wcag/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

## Payments

- Razorpay Subscriptions: https://razorpay.com/subscriptions/
- Razorpay Route: https://razorpay.com/route/
- Cashfree Easy Split: https://www.cashfree.com/docs/api-reference/payments/latest/split/easy-split-overview

## India privacy and consumer framework

- Digital Personal Data Protection Act, 2023 (MeitY/Gazette material): https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf
- Digital Personal Data Protection Rules, 2025 (MeitY): https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa
- DPDP Rules, 2025 Gazette notification: https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf
- Consumer Protection (E-Commerce) Rules, 2020: https://consumeraffairs.nic.in/sites/default/files/E%20commerce%20rules.pdf
- Consumer Protection (E-Commerce) (Amendment) Rules, 2026 Gazette search/document: https://egazette.gov.in/WriteReadData/2026/276125.pdf
- PIB summary of 2026 E-Commerce amendment: https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2308759&lang=1&reg=3
- IT Intermediary Rules (MeitY document; confirm current amended text): https://www.meity.gov.in/static/uploads/2024/02/IT-Intermediary-Rules-2021-updated-on-28.10.2022.pdf

**Regulatory note dated 29 November 2026:** The Digital Personal Data Protection Rules, 2025 specify staggered commencement, so check the Gazette and official commencement notifications for each provision. The 2026 Consumer Protection (E-Commerce) amendment states that it comes into force on **1 January 2027**. The product should be designed now for applicable transparency, grievance, fair-ranking, sponsored-listing and dark-pattern requirements, while legal counsel confirms exact applicability to this marketplace.

---

# 32. Final Instruction to the AI Coding Agent

Build the real product in the existing repository, using this handbook as the detailed product and engineering source of truth and the Master Development Prompt as the overarching mission.

Do not attempt to create every feature in one unreviewed code-generation pass. Inspect, plan, build vertical slices, test, document and verify.

The correct order is:

1. Product and legal feasibility.
2. Security/privacy foundation.
3. Design system and user journeys.
4. Database, auth and permissions.
5. Public discovery and companion onboarding.
6. Moderation and trust/safety.
7. Availability and bookings.
8. Messaging and support.
9. Plans, entitlements and approved payment integrations.
10. Admin, CMS, SEO and analytics.
11. PWA, accessibility, performance and operational hardening.
12. Controlled pilot and measured expansion.

The final deliverable must be a maintainable, secure, accessible and genuinely functioning marketplace—not merely a visual clone, static prototype or collection of disconnected screens.

**Truthfulness rule:** Report what exists, what has been tested, what is configured but not activated, what requires credentials, what requires provider approval and what requires legal review. Never claim production readiness without evidence.

**End of handbook.**
