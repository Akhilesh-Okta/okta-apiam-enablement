'use client';

import { useState } from 'react';

const scopes = ['accounts:read', 'accounts:write', 'loans:approve', 'reports:view', 'admin:access'];

const customClaims = [
  { key: 'department', value: '"retail-banking"' },
  { key: 'role', value: '"branch_manager"' },
  { key: 'cost_center', value: '"CC-West"' },
  { key: 'branch_id', value: '"BR-042"' },
];

const orgToken = [
  { key: 'iss', value: 'https://okta.example.com', note: 'org-level issuer' },
  { key: 'sub', value: 'user_001' },
  { key: 'aud', value: 'api://default', note: 'generic audience' },
  { key: 'exp', value: '1750000000' },
  { key: 'scp', value: '["openid","profile"]', note: 'standard only' },
];

const customToken = [
  { key: 'iss', value: 'https://okta.example.com/oauth2/banking', note: 'dedicated server' },
  { key: 'sub', value: 'user_001' },
  { key: 'aud', value: 'api://banking-platform', note: 'scoped audience' },
  { key: 'exp', value: '1750000000' },
  { key: 'scp', value: '["accounts:read","loans:approve"]', note: 'custom scopes' },
  { key: 'role', value: '"branch_manager"', custom: true },
  { key: 'department', value: '"retail-banking"', custom: true },
  { key: 'cost_center', value: '"CC-West"', custom: true },
  { key: 'branch_id', value: '"BR-042"', custom: true },
];

export default function ScopesClaims() {
  const [mode, setMode] = useState<'org' | 'custom'>('org');

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-semibold text-[#0078D4] uppercase tracking-widest mb-2">Screen 3</p>
        <h1 className="text-3xl font-bold text-[#1A1A2E]">Scopes &amp; Claims</h1>
        <p className="text-[#6B7280] mt-2">The two mechanisms that make tokens useful for real-world APIs.</p>
      </div>

      {/* Top cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
        {/* Scopes */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1A1A2E] mb-1">Scopes — what you&apos;re allowed to do</h2>
          <p className="text-sm text-[#6B7280] mb-5 leading-relaxed">
            Scopes are permissions. The app requests them. Okta&apos;s access policy decides if they&apos;re granted. Your API checks them on every call.
          </p>
          <div className="flex flex-wrap gap-2">
            {scopes.map((s) => (
              <span
                key={s}
                className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#EBF4FF] text-[#0078D4] border border-[#BFDBFE]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Claims */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#1A1A2E] mb-1">Claims — who you are</h2>
          <p className="text-sm text-[#6B7280] mb-5 leading-relaxed">
            Claims are facts about the user embedded in the token. They come from Okta&apos;s directory or your own systems via inline hooks.
          </p>
          <div className="space-y-2">
            {customClaims.map((c) => (
              <div key={c.key} className="flex items-center gap-3 font-mono text-xs bg-[#F5F7FA] rounded-lg px-3 py-2">
                <span className="text-[#0078D4] font-semibold shrink-0">{c.key}</span>
                <span className="text-[#1A1A2E]">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison toggle */}
      <div>
        <h2 className="text-xl font-semibold text-[#1A1A2E] mb-2">
          Not all auth servers are equal
        </h2>
        <p className="text-sm text-[#6B7280] mb-6">
          Okta has two types. The difference matters a lot for what ends up in your token.
        </p>

        {/* Toggle */}
        <div className="inline-flex rounded-lg border border-[#E5E7EB] p-1 mb-6 bg-[#F5F7FA]">
          <ToggleButton active={mode === 'org'} onClick={() => setMode('org')}>
            Org Auth Server
          </ToggleButton>
          <ToggleButton active={mode === 'custom'} onClick={() => setMode('custom')}>
            Custom Auth Server
          </ToggleButton>
        </div>

        {/* Token payload */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="bg-[#F5F7FA] border-b border-[#E5E7EB] px-5 py-3 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
              <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
              <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
            </div>
            <span className="text-xs text-[#6B7280] font-mono ml-2">JWT payload</span>
          </div>

          <div className="px-5 py-4 space-y-1.5">
            {(mode === 'org' ? orgToken : customToken).map((row) => (
              <div
                key={row.key + row.value}
                className={`flex items-start gap-3 font-mono text-xs rounded-md px-3 py-2 ${
                  'custom' in row && row.custom ? 'bg-[#ECFDF5]' : 'bg-[#F5F7FA]'
                }`}
              >
                <span className={`font-semibold shrink-0 ${'custom' in row && row.custom ? 'text-[#059669]' : 'text-[#6B7280]'}`}>
                  {row.key}
                </span>
                <span className="text-[#1A1A2E] break-all">{row.value}</span>
                {'note' in row && row.note && (
                  <span className="ml-auto shrink-0 text-[#6B7280] italic text-[10px]">// {row.note}</span>
                )}
              </div>
            ))}
          </div>

          {/* Banner */}
          {mode === 'org' ? (
            <div className="mx-5 mb-5 bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-4 py-3 flex items-start gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5 shrink-0">
                <path d="M8 5v4M8 11v.5" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
                <circle cx="8" cy="8" r="6.5" stroke="#D97706" strokeWidth="1.5" />
              </svg>
              <p className="text-xs text-[#92400E]">
                <span className="font-semibold">No custom claims. No custom scopes.</span> Your API gets almost nothing useful.
              </p>
            </div>
          ) : (
            <div className="mx-5 mb-5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-4 py-3 flex items-start gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5 shrink-0">
                <path d="M3 8l3.5 3.5L13 4.5" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-xs text-[#065F46]">
                <span className="font-semibold">Your API knows exactly who this is and what they can do</span> — without a single extra database call.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
        active ? 'bg-white text-[#0078D4] shadow-sm border border-[#E5E7EB]' : 'text-[#6B7280] hover:text-[#1A1A2E]'
      }`}
    >
      {children}
    </button>
  );
}
