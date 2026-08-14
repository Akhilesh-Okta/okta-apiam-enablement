import React from 'react';

type FlowItem =
  | { type: 'node'; label: string; accent?: boolean }
  | { type: 'step'; number: number; label: string; caption: string };

const flow: FlowItem[] = [
  { type: 'node', label: 'Your App' },
  { type: 'step', number: 1, label: 'User logs in', caption: 'The app redirects to Okta. The user authenticates.' },
  { type: 'node', label: 'Okta Custom Auth Server' },
  {
    type: 'step',
    number: 2,
    label: 'Issues signed JWT with custom claims',
    caption: 'Okta evaluates the access policy, assigns scopes, adds custom claims, and signs the token.',
  },
  { type: 'node', label: 'Your App holds the token' },
  {
    type: 'step',
    number: 3,
    label: 'API call with Bearer token',
    caption: 'The app attaches the token to every API request in the Authorization header.',
  },
  { type: 'node', label: 'Your API' },
  {
    type: 'step',
    number: 4,
    label: 'Validates signature (no Okta round-trip)',
    caption: "The API fetches Okta's public JWKS once and caches it. Validation is local and instant.",
  },
  {
    type: 'step',
    number: 5,
    label: 'Reads claims directly from token',
    caption: 'Role, department, permissions — all available from the token payload. No database call.',
  },
  {
    type: 'step',
    number: 6,
    label: 'Makes access decision',
    caption: 'Allow, deny, or return a partial response — based entirely on what the token says.',
  },
  { type: 'node', label: 'Response', accent: true },
];

const summaryCards = [
  {
    title: 'Zero extra calls',
    body: "Your API validates the token locally. No round-trip to Okta per request. Microsecond validation.",
    icon: '⚡',
  },
  {
    title: 'Fine-grained control',
    body: "Access policies in Okta decide which apps get which scopes for which users. Change it in Okta, not in your API code.",
    icon: '🎛️',
  },
  {
    title: 'Full audit trail',
    body: "Every token request is logged in Okta's System Log. Who got what token, when, from which app.",
    icon: '📋',
  },
];

export default function HowItFits() {
  const steps = flow.filter((item): item is Extract<FlowItem, { type: 'step' }> => item.type === 'step');

  return (
    <div>
      <div className="max-w-5xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm font-semibold text-[#0078D4] uppercase tracking-widest mb-2">Screen 5</p>
          <h1 className="text-3xl font-bold text-[#1A1A2E]">How It Fits</h1>
          <p className="text-[#6B7280] mt-2">The complete picture — from login to access decision.</p>
        </div>

        {/* Architecture diagram */}
        <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-8 mb-12">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Left: flow */}
            <div className="flex-1 min-w-0">
              {flow.map((item, i) => {
                if (item.type === 'node') {
                  return (
                    <div key={i}>
                      <div
                        className={`rounded-lg px-4 py-3 text-sm font-semibold border-2 inline-block min-w-[200px] ${
                          item.accent
                            ? 'border-[#059669] bg-[#ECFDF5] text-[#059669]'
                            : 'border-[#E5E7EB] bg-white text-[#1A1A2E]'
                        }`}
                      >
                        {item.label}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={i} className="flex items-center gap-3 py-1 pl-4">
                    <div className="flex flex-col items-center">
                      <div className="w-0.5 h-3 bg-[#CBD5E1]" />
                      <div className="w-5 h-5 rounded-full bg-[#0078D4] flex items-center justify-center text-[10px] text-white font-bold shrink-0">
                        {item.number}
                      </div>
                      <div className="w-0.5 h-3 bg-[#CBD5E1]" />
                    </div>
                    <span className="text-xs font-mono text-[#0078D4] truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Right: captions */}
            <div className="w-full md:w-64 space-y-3 shrink-0">
              <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-wider mb-4">
                Step-by-step
              </p>
              {steps.map((s) => (
                <div key={s.number} className="flex items-start gap-2.5">
                  <span className="text-[10px] font-bold text-[#0078D4] shrink-0 mt-0.5 w-4">
                    {s.number}.
                  </span>
                  <p className="text-xs text-[#6B7280] leading-relaxed">{s.caption}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <h2 className="text-xl font-semibold text-[#1A1A2E] mb-6">What you get</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className="bg-white border border-[#E5E7EB] rounded-xl p-6 hover:border-[#0078D4] hover:shadow-sm transition-all"
            >
              <div className="text-2xl mb-3">{card.icon}</div>
              <h3 className="font-semibold text-[#1A1A2E] mb-2">{card.title}</h3>
              <p className="text-sm text-[#6B7280] leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Final CTA */}
      <section className="bg-[#0078D4]">
        <div className="max-w-5xl mx-auto px-8 py-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Ready to see it in your environment?</h2>
          <p className="text-[#BFDBFE] mb-8 text-sm">
            API AM is available as an add-on. Talk to your account team to get started.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <a
              href="#"
              className="px-6 py-3 bg-white text-[#0078D4] font-semibold rounded-lg text-sm hover:bg-[#F5F7FA] transition-colors"
            >
              Talk to us
            </a>
            <a
              href="https://developer.okta.com/docs/concepts/auth-servers/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-transparent text-white font-semibold rounded-lg text-sm border border-white/40 hover:bg-white/10 transition-colors"
            >
              View documentation
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
