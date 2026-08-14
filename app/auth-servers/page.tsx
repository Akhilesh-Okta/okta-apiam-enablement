import React from 'react';

const wrongWayApis = ['HR Portal', 'Payments API', 'Partner Gateway'];

const rightWayServers = [
  {
    name: 'HR Auth Server',
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    aud: 'api://hr-portal',
    lifetime: '8 hr',
    scopes: ['employees:read', 'employees:write'],
  },
  {
    name: 'Payments Auth Server',
    color: '#DC2626',
    bgColor: '#FEF2F2',
    borderColor: '#FECACA',
    aud: 'api://payments',
    lifetime: '15 min',
    scopes: ['payments:read', 'payments:execute'],
  },
  {
    name: 'Partner Auth Server',
    color: '#0078D4',
    bgColor: '#EBF4FF',
    borderColor: '#BFDBFE',
    aud: 'api://partner',
    lifetime: '1 hr',
    scopes: ['data:sync', 'webhooks:receive'],
  },
];

export default function AuthServers() {
  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-semibold text-[#0078D4] uppercase tracking-widest mb-2">Screen 4</p>
        <h1 className="text-3xl font-bold text-[#1A1A2E]">Auth Servers</h1>
        <p className="text-[#6B7280] mt-2">One server for everything is the wrong model.</p>
      </div>

      {/* Wrong way */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-6 h-6 rounded-full bg-[#FEF2F2] flex items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 9l6-6M9 9L3 3" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[#1A1A2E]">The wrong way</h2>
        </div>

        <div className="bg-[#F5F7FA] border border-[#E5E7EB] rounded-xl p-8">
          <div className="flex flex-col md:flex-row items-center gap-6 justify-center">
            {/* Default server */}
            <div className="border-2 border-[#D97706] bg-[#FFFBEB] rounded-xl px-6 py-4 text-center min-w-[180px]">
              <div className="text-xs font-semibold text-[#D97706] uppercase tracking-wider mb-1">Default Auth Server</div>
              <div className="text-[10px] text-[#92400E] font-mono mt-1">iss: okta.example.com</div>
              <div className="text-[10px] text-[#92400E] font-mono">aud: api://default</div>
            </div>

            {/* Arrows to APIs */}
            <div className="flex flex-col gap-3 items-start">
              {wrongWayApis.map((api) => (
                <div key={api} className="flex items-center gap-3">
                  <div className="w-10 h-0.5 bg-[#FCA5A5]" />
                  <svg width="6" height="8" viewBox="0 0 6 8" fill="none">
                    <path d="M0 0L6 4L0 8V0Z" fill="#FCA5A5" />
                  </svg>
                  <div className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm font-medium text-[#1A1A2E] min-w-[130px]">
                    {api}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-[#92400E] mt-6 text-center">
            Same issuer. Same signing key. Same audience. A token for HR works on Payments. Nothing is isolated.
          </p>
        </div>
      </div>

      {/* Right way */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-6 h-6 rounded-full bg-[#ECFDF5] flex items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="#059669" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-[#1A1A2E]">The right way</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {rightWayServers.map((server) => (
            <div
              key={server.name}
              className="rounded-xl border-2 p-5"
              style={{ borderColor: server.borderColor, backgroundColor: server.bgColor }}
            >
              {/* Lock + name */}
              <div className="flex items-center gap-2 mb-4">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="7" width="12" height="8" rx="2" fill={server.color} />
                  <path d="M4.5 7V5a3.5 3.5 0 1 1 7 0v2" stroke={server.color} strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="8" cy="11" r="1.25" fill="white" />
                </svg>
                <span className="text-sm font-semibold" style={{ color: server.color }}>
                  {server.name}
                </span>
              </div>

              {/* Details */}
              <div className="space-y-1.5 mb-4">
                <DetailRow label="aud" value={server.aud} color={server.color} />
                <DetailRow label="lifetime" value={server.lifetime} color={server.color} />
              </div>

              {/* Scopes */}
              <div className="flex flex-wrap gap-1.5">
                {server.scopes.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
                    style={{ backgroundColor: server.color + '20', color: server.color }}
                  >
                    {s}
                  </span>
                ))}
              </div>

              {/* Rejection callout */}
              <div className="mt-4 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <circle cx="6" cy="6" r="5.5" stroke="#DC2626" />
                  <path d="M3.5 6h5" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span className="text-[10px] text-[#6B7280]">Wrong-audience tokens rejected</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key insight */}
      <div className="bg-[#EBF4FF] border border-[#BFDBFE] rounded-xl px-6 py-5">
        <div className="flex items-start gap-3">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="mt-0.5 shrink-0">
            <circle cx="10" cy="10" r="9" fill="#0078D4" />
            <path d="M10 9v5M10 6v.5" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
          <p className="text-sm text-[#1A1A2E] leading-relaxed">
            <span className="font-semibold text-[#0078D4]">Each auth server has its own signing key, its own audience, and its own access policies.</span>{' '}
            A payments token cannot be replayed against the HR API. Ever.
          </p>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2 font-mono text-xs">
      <span className="font-semibold text-[#6B7280] shrink-0">{label}:</span>
      <span style={{ color }}>{value}</span>
    </div>
  );
}
