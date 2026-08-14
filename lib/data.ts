// ─── OAuth Flow Definitions ────────────────────────────────────────────────

export type OAuthStep = {
  title: string;
  direction: 'client→okta' | 'okta→client' | 'user→okta' | 'okta→api' | 'client→api' | 'api→okta';
  method?: string;
  endpoint?: string;
  request?: string;
  response?: string;
  note?: string;
  highlight?: string;
};

export const DOMAIN = 'dev-123456.okta.com';
export const AUTH_SERVER_ID = 'aus1FinanceServer0x1';
export const AUTH_SERVER_ISSUER = `https://${DOMAIN}/oauth2/${AUTH_SERVER_ID}`;
export const ORG_ISSUER = `https://${DOMAIN}/oauth2/default`;

export const oauthFlows: Record<string, { label: string; description: string; steps: OAuthStep[] }> = {
  pkce: {
    label: 'Auth Code + PKCE',
    description: 'For browser-based and mobile apps. No client secret — uses a cryptographic proof key instead. Best for user-facing applications.',
    steps: [
      {
        title: 'Generate PKCE Pair',
        direction: 'client→okta',
        note: 'Client generates a random code_verifier, then hashes it to produce code_challenge. This prevents auth code interception attacks.',
        request: `// Client-side (browser/native app)
const code_verifier = generateRandomString(64);
// "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk..."

const code_challenge = base64url(sha256(code_verifier));
// "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"

const state = generateRandomString(16); // CSRF protection
// "af0ifjsldkj"`,
        highlight: 'code_verifier never leaves the client — only the challenge is sent to Okta',
      },
      {
        title: 'Authorization Request',
        direction: 'client→okta',
        method: 'GET',
        endpoint: `https://${DOMAIN}/oauth2/${AUTH_SERVER_ID}/v1/authorize`,
        request: `GET /oauth2/${AUTH_SERVER_ID}/v1/authorize
  ?client_id=0oa1abc2def3ghi4j
  &response_type=code
  &scope=openid profile finance:read accounts:manage
  &redirect_uri=https://finance-portal.company.com/callback
  &state=af0ifjsldkj
  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
  &code_challenge_method=S256`,
        highlight: `Custom auth server issuer: /oauth2/${AUTH_SERVER_ID}\nCustom scopes: finance:read, accounts:manage`,
      },
      {
        title: 'User Authenticates at Okta',
        direction: 'user→okta',
        note: 'Okta presents the sign-in page. User enters credentials, completes MFA. Okta evaluates access policies on the Custom Auth Server — which apps can get which scopes for which users.',
        request: `// Okta evaluates:
// 1. Is this client_id registered with this auth server?
// 2. Does the user's group membership allow finance:read?
// 3. Is accounts:manage scope allowed for this app?
// 4. Any inline hooks to run?`,
        highlight: 'Access policies on the Custom Auth Server control scope grants — not possible with Org Auth Server',
      },
      {
        title: 'Authorization Code Returned',
        direction: 'okta→client',
        method: 'HTTP 302',
        endpoint: 'https://finance-portal.company.com/callback',
        response: `HTTP/1.1 302 Found
Location: https://finance-portal.company.com/callback
  ?code=GtvT11Kj4OmSbz0cAB9X
  &state=af0ifjsldkj

// App verifies state matches, then exchanges the code`,
        highlight: 'Auth code is short-lived (~60s) and single-use',
      },
      {
        title: 'Token Exchange',
        direction: 'client→okta',
        method: 'POST',
        endpoint: `https://${DOMAIN}/oauth2/${AUTH_SERVER_ID}/v1/token`,
        request: `POST /oauth2/${AUTH_SERVER_ID}/v1/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code
&code=GtvT11Kj4OmSbz0cAB9X
&redirect_uri=https://finance-portal.company.com/callback
&client_id=0oa1abc2def3ghi4j
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`,
        highlight: 'code_verifier proves this is the same client that started the flow — no client secret needed',
      },
      {
        title: 'Tokens Issued',
        direction: 'okta→client',
        response: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "access_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "openid profile finance:read accounts:manage",
  "id_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...",
  "refresh_token": "hZ_sT2Fx-r3XlAPpjNF2WQ"
}`,
        highlight: 'Access token audience is set to the custom auth server — not api://default',
      },
      {
        title: 'Call the API',
        direction: 'client→api',
        method: 'GET',
        endpoint: 'https://api.finance.company.com/accounts',
        request: `GET /accounts HTTP/1.1
Host: api.finance.company.com
Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...

// API validates token by fetching JWKS:
// GET ${AUTH_SERVER_ISSUER}/v1/keys`,
        highlight: 'API validates the JWT locally using JWKS — no Okta round-trip per request',
      },
    ],
  },

  client_credentials: {
    label: 'Client Credentials',
    description: 'For server-to-server (M2M) communication. No user involved. Service authenticates with its own client ID + secret (or private key JWT). Common for microservices and batch jobs.',
    steps: [
      {
        title: 'Service Has Credentials',
        direction: 'client→okta',
        note: 'A service account (Okta "Service App") is provisioned with a client_id and either a client_secret or a private key pair. No user interaction — the service IS the principal.',
        request: `// Service configuration (env vars / secrets manager)
CLIENT_ID=0oa2serviceapp5x8y
CLIENT_SECRET=abc123XYZsecretValue...
// OR use private_key_jwt for higher security (no shared secret)

TOKEN_ENDPOINT=${AUTH_SERVER_ISSUER}/v1/token
REQUESTED_SCOPES=finance:read finance:write`,
        highlight: 'Client Credentials only works with Custom Auth Servers — Org Auth Server does not support it for APIs',
      },
      {
        title: 'Token Request',
        direction: 'client→okta',
        method: 'POST',
        endpoint: `https://${DOMAIN}/oauth2/${AUTH_SERVER_ID}/v1/token`,
        request: `POST /oauth2/${AUTH_SERVER_ID}/v1/token
Content-Type: application/x-www-form-urlencoded
Authorization: Basic base64("0oa2serviceapp5x8y:abc123XYZsecretValue...")

grant_type=client_credentials
&scope=finance:read finance:write`,
        highlight: 'No user redirect, no browser — pure server-to-server HTTP call',
      },
      {
        title: 'Okta Validates Client',
        direction: 'okta→client',
        note: 'Okta checks: Is this client_id registered? Does the access policy allow client_credentials for this app? Are the requested scopes permitted? No user session or group membership — policy is app-based.',
        request: `// Okta evaluates access policy:
// Rule: Allow client_credentials for apps tagged "service-account"
// Scopes: finance:read ✓, finance:write ✓
// Grant type: client_credentials ✓`,
        highlight: 'Access policies on Custom Auth Server control which service apps get which scopes',
      },
      {
        title: 'Access Token Issued',
        direction: 'okta→client',
        response: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "access_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "finance:read finance:write"
}

// Note: NO id_token — no user, no identity
// Note: NO refresh_token — just re-authenticate when token expires`,
        highlight: 'No id_token, no refresh_token — the service re-requests a token when needed',
      },
      {
        title: 'Service Calls API',
        direction: 'client→api',
        method: 'POST',
        endpoint: 'https://api.finance.company.com/batch/process',
        request: `POST /batch/process HTTP/1.1
Host: api.finance.company.com
Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...
Content-Type: application/json

{ "job_id": "batch-2024-001", "records": [...] }`,
        highlight: 'Token sub claim = client_id (not a user email) — API knows this is a service',
      },
      {
        title: 'Token Refresh Strategy',
        direction: 'client→okta',
        note: 'Unlike Auth Code flow, services simply request a new token when the current one expires. This is typically handled in the HTTP client with automatic token refresh middleware.',
        request: `// Recommended pattern: cache token + refresh before expiry
class TokenManager {
  async getToken() {
    if (this.token && !this.isExpiringSoon()) {
      return this.token;
    }
    return await this.fetchNewToken(); // POST /token again
  }

  isExpiringSoon() {
    // Refresh 60s before exp
    return Date.now() / 1000 > this.exp - 60;
  }
}`,
        highlight: 'No refresh_token needed — re-authenticate with client credentials is trivial',
      },
    ],
  },

  device_flow: {
    label: 'Device Flow',
    description: 'For input-constrained devices (smart TVs, CLIs, IoT). Device displays a code; user authenticates on a separate device (phone/browser). App polls until user completes auth.',
    steps: [
      {
        title: 'Device Requests Authorization',
        direction: 'client→okta',
        method: 'POST',
        endpoint: `https://${DOMAIN}/oauth2/${AUTH_SERVER_ID}/v1/device/authorize`,
        request: `POST /oauth2/${AUTH_SERVER_ID}/v1/device/authorize
Content-Type: application/x-www-form-urlencoded

client_id=0oa3cliapp9x1z
&scope=openid profile offline_access`,
        highlight: 'Device does NOT go through browser redirect — no code_challenge, no redirect_uri',
      },
      {
        title: 'Device Authorization Response',
        direction: 'okta→client',
        response: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "device_code": "GmRhmhcxhwAzkoEqiMEg_DnyEysNkuNhszIySk9eS",
  "user_code": "BDWD-HQPK",
  "verification_uri": "https://${DOMAIN}/activate",
  "verification_uri_complete": "https://${DOMAIN}/activate?user_code=BDWD-HQPK",
  "expires_in": 600,
  "interval": 5
}`,
        highlight: 'user_code is short and human-typeable — verification_uri_complete can be shown as a QR code',
      },
      {
        title: 'Show Code to User',
        direction: 'okta→client',
        note: 'Device displays the code on screen. CLI apps print it to terminal. Smart TVs show a QR code linking to verification_uri_complete. User opens verification_uri on their phone or computer.',
        request: `// CLI output:
To activate this device, visit:
  https://${DOMAIN}/activate

Enter code: BDWD-HQPK

// Or scan QR code to go directly to the auth page
[QR CODE DISPLAYED HERE]

Waiting for authorization... (expires in 10 minutes)`,
        highlight: 'User authenticates on their trusted device — the constrained device never handles credentials',
      },
      {
        title: 'Poll for Token (Waiting)',
        direction: 'client→okta',
        method: 'POST',
        endpoint: `https://${DOMAIN}/oauth2/${AUTH_SERVER_ID}/v1/token`,
        request: `// Device polls every 5 seconds (per interval field)
POST /oauth2/${AUTH_SERVER_ID}/v1/token
Content-Type: application/x-www-form-urlencoded

grant_type=urn:ietf:params:oauth:grant-type:device_code
&device_code=GmRhmhcxhwAzkoEqiMEg_DnyEysNkuNhszIySk9eS
&client_id=0oa3cliapp9x1z`,
        response: `// While user hasn't authenticated yet:
HTTP/1.1 400 Bad Request
{
  "error": "authorization_pending",
  "error_description": "The device authorization is pending."
}`,
        highlight: 'Must respect interval — if polling too fast, Okta returns "slow_down" and doubles the interval',
      },
      {
        title: 'User Authenticates',
        direction: 'user→okta',
        note: 'User visits verification_uri on their phone/browser, enters BDWD-HQPK (or scans QR), authenticates with Okta (password + MFA), grants consent. Okta associates the device_code with the now-authenticated user session.',
        request: `// On user's browser/phone:
// 1. Navigate to https://${DOMAIN}/activate
// 2. Enter code: BDWD-HQPK
// 3. Okta sign-in page: enter credentials + MFA
// 4. Consent screen (if first time)
// 5. "Device activated!" — browser is done`,
        highlight: 'User authentication happens entirely on their trusted device — completely separate from the constrained device',
      },
      {
        title: 'Tokens Issued',
        direction: 'okta→client',
        response: `// Next poll after user authenticates:
HTTP/1.1 200 OK
Content-Type: application/json

{
  "access_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "openid profile offline_access",
  "id_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImFiYzEyMyJ9...",
  "refresh_token": "hZ_sT2Fx-r3XlAPpjNF2WQ"
}`,
        highlight: 'Device now has a full token set including refresh_token for long-lived sessions',
      },
    ],
  },
};

// ─── Demo Scripts ──────────────────────────────────────────────────────────

export type DemoScript = {
  id: string;
  industry: string;
  title: string;
  color: string;
  tagColor: string;
  persona: { role: string; company: string; context: string };
  painPoint: string;
  features: string[];
  steps: { action: string; detail: string; wow?: boolean }[];
  wowMoments: string[];
  objections: { q: string; a: string }[];
  talkTrack: string;
};

export const demoScripts: DemoScript[] = [
  {
    id: 'banking',
    industry: 'Banking & Finance',
    title: 'Regional Bank — API Platform Modernization',
    color: '#0078D4',
    tagColor: 'bg-blue-900 text-blue-200',
    persona: {
      role: 'Enterprise Architect / CISO',
      company: 'Regional bank, ~$50B assets, 200+ internal APIs',
      context:
        'Moving from legacy API gateway with API key authentication to a proper OAuth 2.0 API platform. Compliance team is demanding fine-grained audit trails on who accessed what financial data.',
    },
    painPoint:
      'Single OAuth server issuing overprivileged tokens — a mobile banking token has the same audience as the trade execution token. Compliance auditors flagged this. No way to set different token lifetimes per API risk level.',
    features: [
      'Custom Auth Server per API product (Trade API, Retail Banking API, Partner API)',
      'Custom scopes: account:read, transaction:write, trade:execute',
      'Custom claims: department, cost_center, regulatory_tier',
      'Per-auth-server token lifetime (15 min for Trade API, 60 min for Retail)',
      'Access policies restricting scope grants by app and group',
    ],
    steps: [
      {
        action: 'Open Okta Admin → Security → API → Authorization Servers',
        detail: 'Show the list of custom auth servers. Point out each one maps to an API product.',
      },
      {
        action: 'Click into "Trade Execution API" auth server',
        detail: 'Show the issuer URL: https://bank.okta.com/oauth2/aus1TradeExec...',
        wow: true,
      },
      {
        action: 'Click Scopes tab',
        detail:
          'Show custom scopes: trade:read, trade:execute, trade:admin. Point out trade:execute is marked "requires user consent."',
        wow: true,
      },
      {
        action: 'Click Claims tab',
        detail:
          'Show claims: regulatory_tier (value: "tier-1-regulated"), cost_center (from user profile), clearing_firm_id.',
      },
      {
        action: 'Click Access Policies tab',
        detail:
          'Show the policy rule: "Mobile app can only get trade:read — never trade:execute." This is enforced at the auth server, not the API.',
        wow: true,
      },
      {
        action: 'Show Token Playground with Finance Admin persona + Trade API auth server',
        detail: 'Generate token. Point out: iss is the Trade API auth server, not the org issuer. aud is api://trade-execution.',
      },
      {
        action: 'Switch to Org Auth Server in Token Playground',
        detail: 'Show what changes: iss becomes .../default, no custom claims, no trade scopes. The API would reject this token.',
        wow: true,
      },
      {
        action: 'Show the JWKS validation section',
        detail:
          'API fetches keys from https://bank.okta.com/oauth2/aus1TradeExec.../v1/keys — completely separate key set from the org.',
      },
    ],
    wowMoments: [
      'The mobile app is literally incapable of getting trade:execute — the access policy blocks it at the token layer, before it ever reaches the API',
      'The Trade API token has a 15-minute lifetime. The branch portal token lives 8 hours. Different risk, different lifetime — all controlled in Okta',
      'When your compliance auditor asks "how do we know this was a Tier 1 regulated operation?", it\'s in the token claim — every API call carries the proof',
      'The Partner API has a completely separate audience. A token for your retail app cannot be replayed against the partner API — wrong audience, auto-rejected',
    ],
    objections: [
      {
        q: 'We already have an API gateway that does authz. Why do we need this?',
        a: "Great — your gateway is a perfect place to validate these tokens. Okta issues the token with the right claims; your gateway just validates the JWT and forwards claims. No gateway logic change needed for new claim types — they're already in the token.",
      },
      {
        q: 'How many auth servers do we need? We have 200 APIs.',
        a: 'You don\'t need one per API endpoint — one per API product or security domain. "Trade Execution," "Retail Banking," "Partner Integrations" — probably 10-15 auth servers. Within each, you use scopes to differentiate operations.',
      },
      {
        q: 'What happens at token rotation? We can\'t afford downtime.',
        a: 'JWKS rotation is zero-downtime. Okta publishes multiple keys simultaneously during rotation. Your APIs cache the JWKS and refresh on unknown kid. You set the rotation schedule in Okta — no API code changes.',
      },
    ],
    talkTrack:
      'Open with the compliance angle: "Your auditors are asking for least-privilege API access. Today, how do you prove that the token used for this trade execution could only come from a system with clearing_firm_id access?" Let the silence land. Then show how Custom Auth Servers make that provable, automated, and auditable — without touching the API code.',
  },
  {
    id: 'healthcare',
    industry: 'Healthcare',
    title: 'Health System — HIPAA-Compliant API Authorization',
    color: '#10B981',
    tagColor: 'bg-emerald-900 text-emerald-200',
    persona: {
      role: 'Head of API Platform / VP Engineering',
      company: 'Multi-site health system, 3 hospitals, 15 clinics',
      context:
        'Building a FHIR-compliant API platform for clinical applications (EHR integrations, patient portal, telehealth). HIPAA requires minimum necessary access — tokens must carry only the claims relevant to the request.',
    },
    painPoint:
      'Generic OAuth tokens don\'t carry clinical context. When a nurse accesses the patient API, there\'s no way to enforce "this token is only valid for patients in Facility A" or "this practitioner has NPI 1234567890." Claims need to flow from the directory into the token for downstream APIs to enforce RBAC.',
    features: [
      'Custom claims: practitioner_id, npi_number, facility_access, clinical_role',
      'SMART on FHIR scope patterns: patient/*.read, user/Observation.write',
      'Inline hooks for dynamic claim enrichment from EHR system',
      'Short token lifetimes for PHI access (15 min with offline_access for refresh)',
      'Separate auth servers per clinical domain (patient data, imaging, scheduling)',
    ],
    steps: [
      {
        action: 'Show the Clinical Auth Server configuration',
        detail:
          'Point out issuer URL. Show this is separate from the staff portal auth server — different audiences, different policies.',
      },
      {
        action: 'Open Claims → click "practitioner_id" claim',
        detail:
          'Show the claim is sourced from the user\'s Okta profile attribute mapped from Active Directory. No manual provisioning.',
        wow: true,
      },
      {
        action: 'Open Claims → show "facility_access" claim',
        detail:
          'This claim uses an expression: user.facility_list.join(","). A token shows "FAC-001,FAC-003" — facilities this practitioner is credentialed at.',
        wow: true,
      },
      {
        action: 'Show Inline Hooks configuration',
        detail:
          'Point out the token inline hook that calls the credentialing system to add real-time clinical privileges. Okta calls out, gets additional claims, embeds them.',
        wow: true,
      },
      {
        action: 'Show Token Playground — Employee persona + Clinical Auth Server',
        detail:
          'Generate token. Show practitioner_id, npi_number, facility_access, clinical_role in the payload.',
      },
      {
        action: 'Show "What the API validates" section',
        detail:
          'Walk through: API gets token, verifies iss, checks aud matches clinical API, then reads facility_access claim and verifies patient is in an authorized facility.',
      },
      {
        action: 'Switch to Org Auth Server',
        detail: 'Show the missing claims section. The API would have to make a separate call to get these — or reject the request.',
        wow: true,
      },
      {
        action: 'Show token lifetime settings: 15 minutes',
        detail:
          '"For PHI access, we set 15-minute token lifetimes. With a refresh token, the app silently renews without re-auth. The 15-minute window limits PHI exposure."',
      },
    ],
    wowMoments: [
      'HIPAA minimum necessary: the imaging API token includes radiology_access but not the medication_admin scope — one token can\'t be used to access both systems',
      'The facility_access claim is dynamically built from the user\'s current credentialing status. If they lose credentials at Facility A today, tomorrow\'s token won\'t include it',
      'When your HIPAA auditor asks for proof of minimum necessary access, you show them the access policies — mathematical proof that the billing API cannot issue tokens with PHI scopes',
      'Inline hook calls your credentialing system at token issuance. Active clinical privileges flow into the token automatically — zero manual provisioning',
    ],
    objections: [
      {
        q: 'SMART on FHIR has its own auth server requirements. Can Okta handle that?',
        a: 'Yes — Okta supports SMART on FHIR scope patterns natively. You configure the scopes (patient/*.read, user/Observation.write) as custom scopes on the Clinical Auth Server. The issuer URL goes in the .well-known/openid-configuration of your FHIR server.',
      },
      {
        q: 'What about patient access? HIPAA requires patients to get their own data.',
        a: 'Different auth server for patient-facing flows. Patient portal uses Auth Code + PKCE with a "patient data" auth server. Clinician portal uses the clinical auth server. Completely separate scope sets, token lifetimes, and claim enrichment.',
      },
      {
        q: 'How do we handle emergency override (break-glass) access?',
        a: 'Inline hook is your friend here. The break-glass event in your system triggers a temporary attribute in Okta user profile. The token inline hook reads that attribute and adds an emergency_access: true claim with an audit trail in the Okta System Log.',
      },
    ],
    talkTrack:
      'Start with the HIPAA auditor scenario: "Imagine your compliance team asks: show me proof that the imaging API token cannot be used to read medication records." With org auth server, you can\'t. With Custom Auth Servers and access policies, you show them the policy in the UI — it\'s the proof. Then go into the claims enrichment story.',
  },
  {
    id: 'saas',
    industry: 'SaaS / API Platform',
    title: 'B2B SaaS — Building a Customer-Facing API Platform',
    color: '#8B5CF6',
    tagColor: 'bg-purple-900 text-purple-200',
    persona: {
      role: 'VP Engineering / CTO',
      company: 'B2B SaaS platform, ~500 enterprise customers, building a public API',
      context:
        'Launching a developer API platform for customers (similar to Twilio/Stripe model). Need to issue API credentials to customer integrations, enforce per-tier rate limits and feature flags in the token, and let enterprise customers bring their own SSO.',
    },
    painPoint:
      'Currently generating and managing API keys in their own database. No standard, no token introspection, no fine-grained control. Enterprise customers want to use their own IdP for their users but the SaaS company can\'t easily federate that into the API authorization layer.',
    features: [
      'Custom Auth Server as API authorization foundation',
      'Tier claims in tokens: tier=enterprise|pro|free, rate_limit=1000, features=["advanced_analytics","webhooks"]',
      'Client Credentials flow for customer service accounts',
      'Custom audiences per customer tenant (optional)',
      'Token introspection endpoint for partner validation',
      'Inline hooks to pull subscription/billing state into tokens',
    ],
    steps: [
      {
        action: 'Show the "Platform API" auth server',
        detail:
          'This is the single auth server for all customer API access. Point out the issuer URL customers will configure in their OAuth clients.',
      },
      {
        action: 'Open Scopes tab',
        detail:
          'Show platform scopes: data:read, data:write, webhooks:manage, analytics:export. These map directly to the customer API docs.',
        wow: true,
      },
      {
        action: 'Open Claims → show "tier" claim',
        detail:
          'Claim expression: appuser.subscriptionTier. Sourced from the app user profile, which is populated from your billing system via SCIM or the Okta API.',
        wow: true,
      },
      {
        action: 'Show "features" claim',
        detail:
          'Array claim: evaluates the customer\'s feature flags. Enterprise gets ["advanced_analytics","webhooks","batch_export"]. Free tier gets [].',
        wow: true,
      },
      {
        action: 'Show Access Policies',
        detail:
          '"Free tier apps cannot request analytics:export scope — the policy blocks it." Show the policy rule.',
        wow: true,
      },
      {
        action: 'Show Token Playground — Partner Service persona',
        detail:
          'Generate a Client Credentials token. Show tier, features, rate_limit claims. This is what your API gateway reads to enforce limits — no database lookup.',
      },
      {
        action: 'Show OAuth Simulator → Client Credentials flow',
        detail:
          'Walk through how a customer\'s CI/CD pipeline gets a token. POST to /token with client_id/secret, get back access token. Simple integration.',
      },
      {
        action: 'Show inline hook configuration',
        detail:
          '"When a customer upgrades from Pro to Enterprise, your billing system calls our API. The next token they request already has tier=enterprise. Zero provisioning lag."',
        wow: true,
      },
    ],
    wowMoments: [
      'Your API gateway reads tier from the token claim — no database lookup per request. Rate limiting logic is just: if (token.tier === "free" && rps > 10) throttle()',
      'When a customer upgrades their subscription, the next token they request has the new tier. No API key rotation, no support ticket, no provisioning delay',
      'Enterprise customer wants SSO? They configure their IDP as an identity source in Okta. Their users authenticate with corporate credentials but still get your platform API token with the right claims',
      'Token introspection endpoint means your partners can verify token validity without implementing JWT validation themselves — one HTTP call to /introspect',
    ],
    objections: [
      {
        q: 'Our customers are used to simple API keys. Won\'t OAuth be too complex?',
        a: "Client Credentials flow is as simple as API keys: one HTTP POST to get a bearer token. Most language SDKs have OAuth client_credentials support built in. You gain: expiry, revocation, scope enforcement, claim enrichment — all invisible to the developer.",
      },
      {
        q: 'How do we onboard a new customer without manual steps?',
        a: 'Okta has an API for everything. When a customer signs up, your onboarding flow calls the Okta API to create an OAuth app, assign it to the Platform API auth server, and set the subscription tier attribute. Fully automated — no admin console clicks.',
      },
      {
        q: 'We need per-customer isolation for some enterprise accounts. Custom audience?',
        a: "You can create a custom auth server per strategic enterprise customer — different issuer, different audience, potentially different signing keys. For most customers, the shared Platform API auth server is fine. It's a spectrum you control.",
      },
    ],
    talkTrack:
      'Lead with the "API key replacement" angle — they\'re probably building this capability themselves. "How much engineering time are you spending on API key management, rotation, and rate-limit enforcement?" Then show how Okta\'s Custom Auth Server gives them all of that plus RBAC, plus enterprise SSO federation, out of the box.',
  },
];

// ─── Auth Server Comparison ────────────────────────────────────────────────

export type ComparisonRow = {
  feature: string;
  org: { supported: boolean; detail: string };
  custom: { supported: boolean; detail: string };
  critical?: boolean;
};

export const comparisonRows: ComparisonRow[] = [
  {
    feature: 'Custom Scopes',
    org: { supported: false, detail: 'Only standard OIDC scopes (openid, profile, email, address, phone, offline_access)' },
    custom: { supported: true, detail: 'Define any scopes: finance:read, patient/*.write, data:export' },
    critical: true,
  },
  {
    feature: 'Custom Claims',
    org: { supported: false, detail: 'Standard claims only — no custom attributes from user profile' },
    custom: { supported: true, detail: 'Map any user/app attribute: department, cost_center, npi_number, tier' },
    critical: true,
  },
  {
    feature: 'Custom Audience (aud)',
    org: { supported: false, detail: 'Audience is always "api://default" — cannot be changed' },
    custom: { supported: true, detail: 'Set any URI: api://finance-api, https://api.company.com, urn:myapp' },
    critical: true,
  },
  {
    feature: 'Token Lifetime Control',
    org: { supported: false, detail: 'Fixed lifetime — cannot be configured per use case' },
    custom: { supported: true, detail: 'Separate access token and refresh token lifetimes per auth server (1 min to 5 years)' },
  },
  {
    feature: 'Access Policies',
    org: { supported: false, detail: 'No scope-based access policies' },
    custom: { supported: true, detail: 'Define which apps, groups, or users can request which scopes' },
    critical: true,
  },
  {
    feature: 'Token Inline Hooks',
    org: { supported: false, detail: 'Cannot enrich tokens with external data at issuance' },
    custom: { supported: true, detail: 'Call external systems at token issuance to add/modify claims dynamically' },
  },
  {
    feature: 'Client Credentials Grant',
    org: { supported: false, detail: 'Not supported for API authorization use cases' },
    custom: { supported: true, detail: 'Full M2M / service-to-service support with client_credentials grant' },
    critical: true,
  },
  {
    feature: 'Issuer URL (iss)',
    org: { supported: true, detail: 'https://{domain}/oauth2/default — shared, cannot be changed' },
    custom: { supported: true, detail: 'https://{domain}/oauth2/{authServerId} — unique per server, no sharing' },
  },
  {
    feature: 'JWKS Endpoint',
    org: { supported: true, detail: 'Shared JWKS — all tokens from org server use same key set' },
    custom: { supported: true, detail: 'Separate JWKS per auth server — independent key rotation, stronger isolation' },
  },
  {
    feature: 'Separate Key Rotation',
    org: { supported: false, detail: 'Org-level key rotation only' },
    custom: { supported: true, detail: 'Rotate signing keys per auth server without affecting other servers' },
  },
  {
    feature: 'Token Introspection',
    org: { supported: true, detail: 'Available but only for org-scoped tokens' },
    custom: { supported: true, detail: 'Full introspection endpoint per auth server' },
  },
  {
    feature: 'Multiple Servers (per API)',
    org: { supported: false, detail: 'Only one org auth server' },
    custom: { supported: true, detail: 'Unlimited auth servers — one per API product, domain, or tenant' },
    critical: true,
  },
];
