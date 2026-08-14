import Link from 'next/link';

const problems = [
  {
    title: 'No context',
    body: "You know someone has a token. You don't know if they're an employee, a partner, or a customer. All tokens look the same.",
  },
  {
    title: 'No fine-grained control',
    body: "You can't say 'this app can only read, never write' at the token level. You'd have to build that logic yourself in every API.",
  },
  {
    title: 'No isolation',
    body: 'A token meant for your HR portal works on your payments API. Wrong audience, same key — nothing stops it.',
  },
];

export default function TheProblem() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-[#F5F7FA] border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-8 py-20 text-center">
          <p className="text-sm font-semibold text-[#0078D4] uppercase tracking-widest mb-4">
            The Challenge
          </p>
          <h1 className="text-4xl font-bold text-[#1A1A2E] leading-tight max-w-2xl mx-auto">
            Your APIs are open. Anyone with a token can walk in.
          </h1>
          <p className="mt-4 text-lg text-[#6B7280] max-w-xl mx-auto">
            Traditional API security checks if you have a token — not who you are, what you&apos;re allowed to do, or where the token was meant to go.
          </p>

          {/* Flow diagram */}
          <div className="mt-14 flex items-center justify-center gap-0 flex-wrap">
            <FlowBox label="Any App" sub="Mobile, SPA, Server" />
            <FlowArrow label="token" />
            <FlowBox label="Your API" sub="Gateway / Service" highlight />
            <FlowArrow label="response" />
            <FlowBox label="Data" sub="DB / Downstream" />
          </div>

          <p className="mt-6 text-sm text-[#D97706] font-medium">
            ↑ The API has no way to tell these calls apart
          </p>
        </div>
      </section>

      {/* Problem cards */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-8">
          <h2 className="text-xl font-semibold text-[#1A1A2E] mb-8 text-center">
            Three things you can&apos;t do without API AM
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {problems.map((p) => (
              <div
                key={p.title}
                className="bg-white border border-[#E5E7EB] rounded-xl p-6 hover:border-[#0078D4] hover:shadow-sm transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-[#FEF3C7] flex items-center justify-center mb-4">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 5v4M8 11v.5" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="8" cy="8" r="6.5" stroke="#D97706" strokeWidth="1.5" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-[#1A1A2E] mb-2">{p.title}</h3>
                <p className="text-sm text-[#6B7280] leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="max-w-5xl mx-auto px-8 text-center">
          <div className="border-t border-[#E5E7EB] pt-10">
            <Link
              href="/token"
              className="inline-flex items-center gap-2 text-[#0078D4] font-semibold text-base hover:gap-3 transition-all"
            >
              See how API AM solves this
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M3.75 9h10.5M9.75 4.5 14.25 9l-4.5 4.5" stroke="#0078D4" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FlowBox({ label, sub, highlight }: { label: string; sub: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-xl px-7 py-5 text-center min-w-[130px] border-2 ${
        highlight ? 'border-[#0078D4] bg-[#EBF4FF]' : 'border-[#E5E7EB] bg-white'
      }`}
    >
      <div className={`text-base font-semibold ${highlight ? 'text-[#0078D4]' : 'text-[#1A1A2E]'}`}>
        {label}
      </div>
      <div className="text-xs text-[#6B7280] mt-0.5">{sub}</div>
    </div>
  );
}

function FlowArrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center mx-1">
      <span className="text-[10px] text-[#6B7280] mb-1 font-mono">{label}</span>
      <div className="flex items-center">
        <div className="w-12 h-0.5 bg-[#CBD5E1]" />
        <svg width="8" height="10" viewBox="0 0 8 10" fill="none">
          <path d="M0 0L8 5L0 10V0Z" fill="#CBD5E1" />
        </svg>
      </div>
    </div>
  );
}
