// Mock JWT generation utilities

function b64url(obj: object): string {
  const json = JSON.stringify(obj);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export type AuthServerType = 'custom' | 'org';

export type UserPersona = 'finance_admin' | 'partner_service' | 'employee' | 'customer';

export type Scenario = 'finance' | 'healthcare' | 'saas';

type PersonaDef = {
  label: string;
  sub: string;
  email: string;
  name: string;
  baseScopes: string[];
  customClaims: Record<string, unknown>;
  orgScopes: string[];
};

const DOMAIN = 'dev-123456.okta.com';

const PERSONAS: Record<UserPersona, PersonaDef> = {
  finance_admin: {
    label: 'Finance Admin',
    sub: '00u1abc123def',
    email: 'sarah.chen@company.com',
    name: 'Sarah Chen',
    baseScopes: ['openid', 'profile', 'finance:read', 'finance:write', 'accounts:manage', 'reports:view'],
    orgScopes: ['openid', 'profile', 'email'],
    customClaims: {
      department: 'Finance',
      role: 'finance_admin',
      cost_center: 'FIN-001',
      employee_id: 'EMP-42891',
      clearance_level: 'tier-1',
    },
  },
  partner_service: {
    label: 'Partner Service',
    sub: '0oa2partner456svc',
    email: 'integration@partner-corp.com',
    name: 'PartnerCorp Integration',
    baseScopes: ['partner:api', 'data:sync', 'webhooks:receive'],
    orgScopes: ['openid'],
    customClaims: {
      client_type: 'service_account',
      org_id: 'partner-corp-001',
      tier: 'partner',
      allowed_resources: ['transactions', 'accounts'],
      rate_limit: 5000,
    },
  },
  employee: {
    label: 'Employee (Dev)',
    sub: '00u3emp789xyz',
    email: 'marcus.johnson@company.com',
    name: 'Marcus Johnson',
    baseScopes: ['openid', 'profile', 'internal:read', 'internal:write'],
    orgScopes: ['openid', 'profile', 'email'],
    customClaims: {
      department: 'Engineering',
      role: 'developer',
      employee_id: 'EMP-12345',
      team: 'platform-api',
      office: 'San Francisco',
    },
  },
  customer: {
    label: 'Customer (Enterprise)',
    sub: '00u4cust321abc',
    email: 'admin@enterprise-customer.io',
    name: 'Alex Rivera',
    baseScopes: ['openid', 'profile', 'data:read', 'analytics:export', 'webhooks:manage'],
    orgScopes: ['openid', 'profile', 'email'],
    customClaims: {
      tier: 'enterprise',
      account_type: 'enterprise',
      customer_id: 'CUST-789',
      features: ['advanced_analytics', 'webhooks', 'batch_export'],
      rate_limit: 10000,
    },
  },
};

const AUTH_SERVER_IDS: Record<UserPersona, string> = {
  finance_admin: 'aus1FinanceAPI0x42a',
  partner_service: 'aus2PartnerPortal9b',
  employee: 'aus3InternalApis7c',
  customer: 'aus4PlatformAPI1d',
};

const AUDIENCES: Record<UserPersona, string> = {
  finance_admin: 'api://finance-api',
  partner_service: 'api://partner-gateway',
  employee: 'api://internal-services',
  customer: 'api://platform',
};

export type JwtParts = {
  header: object;
  payload: object;
  encoded: string;
  issuer: string;
  missingClaims: string[];
  scenario: 'custom' | 'org';
};

export function generateMockJwt(persona: UserPersona, serverType: AuthServerType): JwtParts {
  const now = Math.floor(Date.now() / 1000);
  const def = PERSONAS[persona];
  const serverId = AUTH_SERVER_IDS[persona];
  const aud = serverType === 'custom' ? AUDIENCES[persona] : 'api://default';
  const iss =
    serverType === 'custom'
      ? `https://${DOMAIN}/oauth2/${serverId}`
      : `https://${DOMAIN}/oauth2/default`;

  const scopes = serverType === 'custom' ? def.baseScopes : def.orgScopes;

  const header = {
    alg: 'RS256',
    kid: serverType === 'custom' ? `key-${serverId.slice(-6)}` : 'key-org-default',
    typ: 'JWT',
  };

  const basePayload: Record<string, unknown> = {
    ver: 1,
    jti: `AT.${Math.random().toString(36).slice(2, 18)}`,
    iss,
    aud,
    iat: now,
    exp: now + 3600,
    cid: persona === 'partner_service' ? '0oa2partner456svc' : '0oa1abc2def3ghi4j',
    uid: def.sub,
    scp: scopes,
    sub: def.email,
    ...(serverType === 'custom' && persona !== 'partner_service' ? { name: def.name, email: def.email } : {}),
  };

  if (serverType === 'custom') {
    Object.assign(basePayload, def.customClaims);
  }

  const encoded = `${b64url(header)}.${b64url(basePayload)}.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`;

  const missingClaims =
    serverType === 'org' ? Object.keys(def.customClaims) : [];

  return {
    header,
    payload: basePayload,
    encoded,
    issuer: iss,
    missingClaims,
    scenario: serverType,
  };
}

export function getJwksEndpoint(persona: UserPersona, serverType: AuthServerType): string {
  const serverId = AUTH_SERVER_IDS[persona];
  if (serverType === 'custom') {
    return `https://${DOMAIN}/oauth2/${serverId}/v1/keys`;
  }
  return `https://${DOMAIN}/oauth2/default/v1/keys`;
}

export function getPersonaLabel(persona: UserPersona): string {
  return PERSONAS[persona].label;
}

export const PERSONA_OPTIONS: { value: UserPersona; label: string; description: string }[] = [
  { value: 'finance_admin', label: 'Finance Admin', description: 'Internal user with financial data access' },
  { value: 'partner_service', label: 'Partner Service', description: 'M2M service account for a partner org' },
  { value: 'employee', label: 'Employee (Dev)', description: 'Internal employee using engineering tools' },
  { value: 'customer', label: 'Customer (Enterprise)', description: 'Enterprise customer on the API platform' },
];
