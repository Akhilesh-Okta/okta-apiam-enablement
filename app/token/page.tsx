'use client';

import { useState } from 'react';

type Persona = 'teller' | 'manager' | 'partner' | 'admin';

interface PersonaData {
  label: string;
  standard: Record<string, string>;
  custom: Record<string, string | string[]>;
}

const personas: Record<Persona, PersonaData> = {
  teller: {
    label: 'Branch Teller',
    standard: {
      iss: 'https://okta.example.com/oauth2/banking',
      sub: 'user_teller_001',
      aud: 'api://banking-platform',
      exp: '1750000000',
      iat: '1749996400',
    },
    custom: {
      role: 'teller',
      branch_id: 'BR-042',
      permissions: ['accounts:read'],
    },
  },
  manager: {
    label: 'Branch Manager',
    standard: {
      iss: 'https://okta.example.com/oauth2/banking',
      sub: 'user_mgr_002',
      aud: 'api://banking-platform',
      exp: '1750000000',
      iat: '1749996400',
    },
    custom: {
      role: 'manager',
      branch_id: 'BR-042',
      cost_center: 'CC-West',
      permissions: ['accounts:read', 'accounts:write', 'loans:approve'],
    },
  },
  partner: {
    label: 'Partner App',
    standard: {
      iss: 'https://okta.example.com/oauth2/partner',
      sub: 'client_partnerapp_42',
      aud: 'api://partner-gateway',
      exp: '1750003600',
      iat: '1749996400',
    },
    custom: {
      client_type: 'partner',
      org_id: 'partner-corp',
      tier: 'gold',
      permissions: ['data:sync'],
    },
  },
  admin: {
    label: 'Admin',
    standard: {
      iss: 'https://okta.example.com/oauth2/banking',
      sub: 'user_admin_003',
      aud: 'api://banking-platform',
      exp: '1750000000',
      iat: '1749996400',
    },
    custom: {
      role: 'admin',
      department: 'IT',
      permissions: ['*:read', '*:write', 'users:manage'],
    },
  },
};

export default function WhatIsAToken() {
  const [selected, setSelected] = useState<Persona>('teller');
  const persona = personas[selected];

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Page header */}
      <div className="mb-10">
        <p className="text-sm font-semibold text-[#0078D4] uppercase tracking-widest mb-2">Screen 2</p>
        <h1 className="text-3xl font-bold text-[#1A1A2E]">What's a Token?</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Plain English */}
        <div className="space-y-6">
          <ExplainerBlock
            icon="🔏"
            title="A signed digital pass"
            body="When you authenticate with Okta, you get back a small JSON object — a JWT — signed by Okta's private key. It's tamper-proof: if anyone changes a single character, the signature breaks."
          />
          <ExplainerBlock
            icon="⚡"
            title="No round-trip on every request"
            body="Your API doesn't call Okta on every request. It just reads the token and trusts it because Okta's signature is on it. Validation happens locally in microseconds."
          />
          <ExplainerBlock
            icon="📋"
            title="Everything your API needs, baked in"
            body="Inside the token is everything your API needs: who this person is, what they're allowed to do, and when the token expires. No database lookup. No extra network call."
          />
        </div>

        {/* Right: Token inspector */}
        <div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            {/* Header */}
            <div className="bg-[#F5F7FA] border-b border-[#E5E7EB] px-5 py-3">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Token Inspector</p>
              <p className="text-xs text-[#6B7280] mt-0.5">Select a persona to see what their token contains</p>
            </div>

            {/* Persona buttons */}
            <div className="px-5 py-4 flex flex-wrap gap-2 border-b border-[#E5E7EB]">
              {(Object.keys(personas) as Persona[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSelected(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    selected === key
                      ? 'bg-[#0078D4] text-white border-[#0078D4]'
                      : 'bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#0078D4] hover:text-[#0078D4]'
                  }`}
                >
                  {personas[key].label}
                </button>
              ))}
            </div>

            {/* Claims table */}
            <div className="px-5 py-4">
              <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-wider mb-3">
                Standard Claims
              </p>
              <div className="space-y-1.5 mb-5">
                {Object.entries(persona.standard).map(([k, v]) => (
                  <ClaimRow key={k} claimKey={k} value={v} muted />
                ))}
              </div>

              <p className="text-[10px] font-semibold text-[#0078D4] uppercase tracking-wider mb-3">
                Custom Claims — added by API AM
              </p>
              <div className="space-y-1.5">
                {Object.entries(persona.custom).map(([k, v]) => (
                  <ClaimRow key={k} claimKey={k} value={Array.isArray(v) ? JSON.stringify(v) : v} highlight />
                ))}
              </div>
            </div>

            {/* Callout */}
            <div className="mx-5 mb-5 bg-[#EBF4FF] rounded-lg px-4 py-3">
              <p className="text-xs text-[#1A1A2E]">
                <span className="font-semibold text-[#0078D4]">Your API reads these claims directly from the token</span>
                {' '}— no database lookup needed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExplainerBlock({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="flex gap-4">
      <div className="text-2xl shrink-0 mt-0.5">{icon}</div>
      <div>
        <h3 className="font-semibold text-[#1A1A2E] mb-1">{title}</h3>
        <p className="text-sm text-[#6B7280] leading-relaxed">{body}</p>
      </div>
    </div>
  );
}

function ClaimRow({
  claimKey,
  value,
  muted,
  highlight,
}: {
  claimKey: string;
  value: string;
  muted?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-md px-3 py-2 font-mono text-xs ${
        highlight ? 'bg-[#EBF4FF]' : 'bg-[#F5F7FA]'
      }`}
    >
      <span className={`font-semibold shrink-0 ${highlight ? 'text-[#0078D4]' : 'text-[#6B7280]'}`}>
        {claimKey}
      </span>
      <span className="text-[#1A1A2E] break-all">{value}</span>
    </div>
  );
}
