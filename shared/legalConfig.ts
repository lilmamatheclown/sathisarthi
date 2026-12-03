export interface LegalIdentityConfig {
  brandName: string;
  tagline: string;
  websiteUrl: string;
  legalEntityName: string;
  legalEntityType: string;
  registeredAddress: string;
  principalPlaceOfBusiness: string;
  supportEmail: string;
  refundEmail: string;
  privacyEmail: string;
  grievanceOfficerName: string;
  grievanceOfficerDesignation: string;
  grievanceOfficerEmail: string;
  supportPhone: string;
  gstin: string;
  governingJurisdiction: string;
  effectiveDate: string;
  lastUpdatedDate: string;
  missingFields: string[];
  isConfigured: boolean;
}

function readCleanEnv(env: Record<string, string | undefined>, key: string): string {
  const raw = env[key];
  if (!raw) return '';
  return raw.trim().replace(/^["']|["']$/g, '');
}

/**
 * Central legal and business identity configuration.
 * Never invents unverified company registrations, addresses, GSTINs, bank details, or officer names.
 * Detects missing mandatory fields so administrators receive an internal deployment compliance notice.
 */
export function buildLegalIdentityConfig(
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {}
): LegalIdentityConfig {
  const legalEntityName = readCleanEnv(env, 'LEGAL_ENTITY_NAME');
  const legalEntityType = readCleanEnv(env, 'LEGAL_ENTITY_TYPE');
  const registeredAddress = readCleanEnv(env, 'LEGAL_REGISTERED_ADDRESS');
  const principalPlaceOfBusiness =
    readCleanEnv(env, 'LEGAL_BUSINESS_ADDRESS') || registeredAddress;
  const supportEmail = readCleanEnv(env, 'LEGAL_SUPPORT_EMAIL');
  const refundEmail = readCleanEnv(env, 'LEGAL_REFUND_EMAIL') || supportEmail;
  const privacyEmail = readCleanEnv(env, 'LEGAL_PRIVACY_EMAIL') || supportEmail;
  const grievanceOfficerName = readCleanEnv(env, 'LEGAL_GRIEVANCE_OFFICER_NAME');
  const grievanceOfficerDesignation =
    readCleanEnv(env, 'LEGAL_GRIEVANCE_OFFICER_ROLE') || 'Grievance & Compliance Officer';
  const grievanceOfficerEmail =
    readCleanEnv(env, 'LEGAL_GRIEVANCE_OFFICER_EMAIL') || privacyEmail || supportEmail;
  const supportPhone = readCleanEnv(env, 'LEGAL_SUPPORT_PHONE');
  const gstin = readCleanEnv(env, 'LEGAL_GSTIN');
  const governingJurisdiction = readCleanEnv(env, 'LEGAL_GOVERNING_JURISDICTION');
  const websiteUrl =
    readCleanEnv(env, 'APP_URL').replace(/\/+$/, '') || 'https://sathisarthi.vercel.app';

  const requiredChecks: [string, string][] = [
    ['LEGAL_ENTITY_NAME', legalEntityName],
    ['LEGAL_ENTITY_TYPE', legalEntityType],
    ['LEGAL_REGISTERED_ADDRESS', registeredAddress],
    ['LEGAL_SUPPORT_EMAIL', supportEmail],
    ['LEGAL_REFUND_EMAIL', refundEmail],
    ['LEGAL_PRIVACY_EMAIL', privacyEmail],
    ['LEGAL_GRIEVANCE_OFFICER_NAME', grievanceOfficerName],
    ['LEGAL_GRIEVANCE_OFFICER_EMAIL', grievanceOfficerEmail],
    ['LEGAL_SUPPORT_PHONE', supportPhone],
    ['LEGAL_GOVERNING_JURISDICTION', governingJurisdiction],
  ];

  const missingFields = requiredChecks.filter(([, val]) => !val).map(([key]) => key);

  return {
    brandName: 'SathiSarthi',
    tagline: 'Apni Vibe. Apne Log.',
    websiteUrl,
    legalEntityName,
    legalEntityType,
    registeredAddress,
    principalPlaceOfBusiness,
    supportEmail,
    refundEmail,
    privacyEmail,
    grievanceOfficerName,
    grievanceOfficerDesignation,
    grievanceOfficerEmail,
    supportPhone,
    gstin,
    governingJurisdiction,
    effectiveDate: readCleanEnv(env, 'LEGAL_EFFECTIVE_DATE') || '01 December 2026',
    lastUpdatedDate: readCleanEnv(env, 'LEGAL_UPDATED_DATE') || '04 December 2026',
    missingFields,
    isConfigured: missingFields.length === 0,
  };
}

export const DEFAULT_LEGAL_IDENTITY = buildLegalIdentityConfig({});
