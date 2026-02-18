import { useState } from "react";

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500 mt-0.5 shrink-0">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const ZapIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const CrownIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/>
    <line x1="5" y1="20" x2="19" y2="20"/>
  </svg>
);

const tiers = [
  {
    id: "free",
    name: "Free",
    badge: null,
    price: { monthly: "$0", yearly: "$0" },
    description: "For individuals exploring the platform",
    color: "border-zinc-200",
    headerBg: "bg-zinc-50",
    badgeBg: null,
    cta: "Current Plan",
    ctaStyle: "border border-zinc-300 text-zinc-500 cursor-default bg-white",
    isCurrent: true,
    features: [
      "3 connected social accounts",
      "Basic analytics (7-day window)",
      "10 scheduled posts/month",
      "AI Consultant (5 queries/month)",
      "Image Generator (10 images/month)",
      "Content Library (500MB storage)",
      "Community support",
    ],
    locked: [
      "Video Generator",
      "Advanced Analytics & Reports",
      "Priority Support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most Popular",
    price: { monthly: "$--", yearly: "$--" },
    description: "For creators and growing businesses",
    color: "border-violet-500 shadow-lg shadow-violet-100",
    headerBg: "bg-violet-600",
    badgeBg: "bg-amber-400 text-amber-900",
    cta: "Upgrade to Pro",
    ctaStyle: "bg-violet-600 hover:bg-violet-700 text-white",
    isCurrent: false,
    features: [
      "10 connected social accounts",
      "Full analytics (90-day window)",
      "Unlimited scheduled posts",
      "AI Consultant (unlimited queries)",
      "Image Generator (unlimited)",
      "Video Generator (Pro)",
      "Advanced Reports + PDF/CSV export",
      "Priority email support (4–24hr)",
      "99% Uptime SLA",
      "Content Library (10GB storage)",
      "Pro onboarding session",
    ],
    locked: [],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    badge: "Custom",
    price: { monthly: "Custom", yearly: "Custom" },
    description: "For agencies and enterprise teams",
    color: "border-zinc-800",
    headerBg: "bg-zinc-900",
    badgeBg: "bg-zinc-700 text-zinc-300",
    cta: "Contact Sales",
    ctaStyle: "bg-zinc-900 hover:bg-zinc-800 text-white",
    isCurrent: false,
    features: [
      "Unlimited social accounts",
      "Full analytics + custom date range",
      "Unlimited everything",
      "AI Consultant (white-glove setup)",
      "Custom AI model configurations",
      "Dedicated Account Manager",
      "Quarterly strategy reviews",
      "24/7 phone + chat support",
      "99.9% Uptime SLA + credits",
      "Unlimited storage",
      "SSO / Audit Logs / Compliance",
      "Custom API access",
      "Multi-team workspace",
    ],
    locked: [],
  },
];

const billingHistory = [
  { date: "Jan 1, 2025", description: "Free Plan", amount: "$0.00", status: "Active" },
];

export default function BillingPage() {
  const [billing, setBilling] = useState("monthly");

  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      {/* Page Header */}
      <div className="bg-white border-b border-zinc-200 px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-semibold text-zinc-900">Billing & Upgrade</h1>
          <p className="text-sm text-zinc-500 mt-1">Manage your plan, payment method, and billing history.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-10 space-y-10">

        {/* Current Plan Banner */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-500">
              <ZapIcon />
            </div>
            <div>
              <p className="text-xs text-zinc-400 uppercase tracking-widest font-medium">Current Plan</p>
              <p className="text-xl font-semibold text-zinc-900 mt-0.5">Free Tier</p>
              <p className="text-sm text-zinc-500 mt-0.5">You're on the free plan. Upgrade to unlock advanced features.</p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1.5 rounded-full border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
              Active
            </span>
            <p className="text-xs text-zinc-400 mt-2">Renews: Never (Free)</p>
          </div>
        </div>

        {/* Billing Toggle */}
        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold text-zinc-900">Choose your plan</h2>
          <p className="text-sm text-zinc-500">Upgrade or downgrade at any time.</p>
          <div className="inline-flex items-center bg-white border border-zinc-200 rounded-xl p-1 mt-3 gap-1">
            <button
              onClick={() => setBilling("monthly")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${billing === "monthly" ? "bg-zinc-900 text-white" : "text-zinc-500 hover:text-zinc-800"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling("yearly")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${billing === "yearly" ? "bg-zinc-900 text-white" : "text-zinc-500 hover:text-zinc-800"}`}
            >
              Yearly
              <span className="text-xs bg-emerald-500 text-white px-1.5 py-0.5 rounded-full">Save 20%</span>
            </button>
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className={`relative bg-white rounded-2xl border-2 ${tier.color} overflow-hidden flex flex-col transition-transform hover:-translate-y-1`}
            >
              {/* Card Header */}
              <div className={`${tier.headerBg} px-6 py-5`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm font-semibold ${tier.id === "pro" ? "text-white" : tier.id === "enterprise" ? "text-white" : "text-zinc-700"}`}>
                    {tier.name}
                  </span>
                  {tier.badge && (
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${tier.badgeBg}`}>
                      {tier.badge}
                    </span>
                  )}
                  {tier.isCurrent && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-200 text-zinc-600">
                      Your Plan
                    </span>
                  )}
                </div>
                <div className={`text-3xl font-bold ${tier.id === "pro" || tier.id === "enterprise" ? "text-white" : "text-zinc-900"}`}>
                  {tier.id === "enterprise" ? "Custom" : billing === "monthly" ? tier.price.monthly : tier.price.yearly}
                  {tier.id !== "enterprise" && tier.id !== "free" && (
                    <span className={`text-sm font-normal ml-1 ${tier.id === "pro" ? "text-violet-200" : "text-zinc-400"}`}>
                      /{billing === "monthly" ? "mo" : "yr"}
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-1 ${tier.id === "pro" || tier.id === "enterprise" ? "text-violet-200 opacity-80" : "text-zinc-500"}`}>
                  {tier.description}
                </p>
              </div>

              {/* Features */}
              <div className="px-6 py-5 flex-1 space-y-3">
                {tier.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm text-zinc-700">
                    <CheckIcon />
                    <span>{f}</span>
                  </div>
                ))}
                {tier.locked.length > 0 && (
                  <div className="pt-2 border-t border-zinc-100 mt-2 space-y-3">
                    {tier.locked.map((f, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-zinc-400">
                        <span className="mt-0.5 shrink-0 text-zinc-300"><LockIcon /></span>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CTA */}
              <div className="px-6 pb-6">
                <button
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${tier.ctaStyle}`}
                  disabled={tier.isCurrent}
                >
                  {tier.cta}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-100">
            <h3 className="text-base font-semibold text-zinc-900">Full Feature Comparison</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 bg-zinc-50">
                  <th className="text-left px-6 py-3 text-zinc-500 font-medium w-1/2">Feature</th>
                  <th className="text-center px-4 py-3 text-zinc-700 font-semibold">Free</th>
                  <th className="text-center px-4 py-3 text-violet-700 font-semibold">Pro</th>
                  <th className="text-center px-4 py-3 text-zinc-700 font-semibold">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {[
                  ["Social Accounts", "3", "10", "Unlimited"],
                  ["Scheduled Posts/mo", "10", "Unlimited", "Unlimited"],
                  ["Analytics Window", "7 days", "90 days", "Custom"],
                  ["AI Consultant Queries", "5/mo", "Unlimited", "Unlimited"],
                  ["Image Generator", "10/mo", "Unlimited", "Unlimited"],
                  ["Video Generator", "✗", "✓", "✓"],
                  ["PDF/CSV Reports", "✗", "✓", "✓"],
                  ["Storage", "500MB", "10GB", "Unlimited"],
                  ["Support", "Community", "Priority Email", "24/7 Dedicated"],
                  ["Uptime SLA", "—", "99%", "99.9%"],
                  ["SSO / Audit Logs", "✗", "✗", "✓"],
                  ["Custom API Access", "✗", "✗", "✓"],
                  ["Account Manager", "✗", "✗", "✓"],
                ].map(([feature, free, pro, enterprise], i) => (
                  <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-3.5 text-zinc-700 font-medium">{feature}</td>
                    <td className="text-center px-4 py-3.5 text-zinc-500">{free}</td>
                    <td className="text-center px-4 py-3.5 text-violet-600 font-medium">{pro}</td>
                    <td className="text-center px-4 py-3.5 text-zinc-700">{enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Method + Billing History Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Payment Method */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-zinc-900">Payment Method</h3>
              <button className="text-xs text-violet-600 hover:text-violet-800 font-medium">+ Add Card</button>
            </div>
            <div className="flex items-center gap-4 bg-zinc-50 border border-zinc-200 rounded-xl p-4">
              <div className="w-10 h-7 bg-zinc-300 rounded flex items-center justify-center text-xs text-zinc-500 font-bold">
                CARD
              </div>
              <div>
                <p className="text-sm text-zinc-400 italic">No payment method added</p>
                <p className="text-xs text-zinc-400 mt-0.5">Required to upgrade your plan</p>
              </div>
            </div>
            <p className="text-xs text-zinc-400 mt-3 flex items-center gap-1.5">
              <ShieldIcon />
              Payments are secured and encrypted via Stripe.
            </p>
          </div>

          {/* Billing History */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-zinc-900">Billing History</h3>
              <button className="text-xs text-zinc-400 hover:text-zinc-600 font-medium">Export</button>
            </div>
            <div className="space-y-3">
              {billingHistory.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-zinc-50 last:border-0">
                  <div>
                    <p className="text-zinc-700 font-medium">{item.description}</p>
                    <p className="text-xs text-zinc-400">{item.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-zinc-900 font-semibold">{item.amount}</p>
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-400 mt-4">Invoices will appear here once you upgrade.</p>
          </div>
        </div>

        {/* Enterprise CTA */}
        <div className="bg-zinc-900 rounded-2xl p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-300">
              <CrownIcon />
            </div>
            <div>
              <p className="text-white font-semibold text-lg">Need a custom plan?</p>
              <p className="text-zinc-400 text-sm mt-0.5">Get dedicated support, custom integrations, and enterprise-grade SLAs tailored to your team.</p>
            </div>
          </div>
          <button className="bg-white text-zinc-900 font-semibold text-sm px-6 py-3 rounded-xl hover:bg-zinc-100 transition-colors shrink-0 ml-6">
            Contact Sales →
          </button>
        </div>

      </div>
    </div>
  );
}