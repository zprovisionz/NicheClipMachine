import { Link } from 'react-router-dom';
import { CheckCircle2, Zap, Star } from 'lucide-react';

const plans = [
  {
    name: 'Free Trial',
    price: 0,
    period: '',
    description: 'Try it out with 2 full episodes',
    features: [
      '2 episodes total',
      'All clip types included',
      'FIRE jargon dictionary',
      'Compliance checking',
      'Watermarked exports',
    ],
    cta: 'Start Free',
    popular: false,
    accent: false,
  },
  {
    name: 'Starter',
    price: 39,
    period: '/mo',
    description: 'For creators getting started with repurposing',
    features: [
      '4 episodes per month',
      'All clip types included',
      'FIRE jargon dictionary',
      'Compliance checking',
      'Watermarked exports',
      'Virality scoring',
      'Email support',
    ],
    cta: 'Get Started',
    popular: false,
    accent: false,
  },
  {
    name: 'Pro',
    price: 79,
    period: '/mo',
    description: 'Unlimited episodes with custom branding',
    features: [
      'Unlimited episodes',
      'All clip types included',
      'Custom jargon terms',
      'Advanced compliance tools',
      'No watermarks',
      'Custom branding on exports',
      'Virality scoring + insights',
      'Priority support',
      'ROI analytics dashboard',
    ],
    cta: 'Go Pro',
    popular: true,
    accent: true,
  },
  {
    name: 'Elite',
    price: 149,
    period: '/mo',
    description: 'White-glove service for serious creators',
    features: [
      'Everything in Pro',
      'Team seats (up to 3)',
      'White-label exports',
      'Dedicated account manager',
      'Custom AI tuning',
      'API access',
      'Phone & video support',
    ],
    cta: 'Contact Us',
    popular: false,
    accent: false,
  },
];

const faqs = [
  {
    q: 'What counts as one "episode"?',
    a: 'One episode is a single audio or video file upload, regardless of length. Even a 2-hour episode counts as one.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Cancel anytime from your Settings page. You keep access through the end of your billing period.',
  },
  {
    q: 'What formats can I export?',
    a: 'You can export X threads (text), LinkedIn carousels (slides), quote graphics, and video scripts with subtitle data.',
  },
  {
    q: 'How does compliance checking work?',
    a: 'Our AI scans every clip for potentially misleading financial claims, guaranteed returns language, and missing disclaimers, then suggests compliant alternatives.',
  },
  {
    q: 'Is my podcast data secure?',
    a: 'Yes. All uploads are encrypted and stored securely. We never share your content or use it to train models.',
  },
  {
    q: 'Do the 2 free episodes expire?',
    a: 'No. Your free trial episodes never expire. Take your time evaluating the product.',
  },
];

export function PricingPage() {
  return (
    <div className="pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 text-brand-700 text-sm font-medium mb-4">
            <Zap className="w-3.5 h-3.5" />
            Simple, transparent pricing
          </div>
          <h1 className="section-heading">
            Plans That Scale With Your Podcast
          </h1>
          <p className="section-subheading mx-auto mt-4">
            Start free with 2 full episodes. Upgrade when you're ready.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-6 flex flex-col ${
                plan.popular
                  ? 'border-brand-400 shadow-xl shadow-brand-500/10 bg-white scale-[1.02]'
                  : 'border-surface-200 bg-white hover:border-surface-300 transition-colors'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-500 text-xs font-bold text-surface-900">
                    <Star className="w-3 h-3" />
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="font-semibold text-surface-900 text-lg">{plan.name}</h3>
                <p className="text-sm text-surface-500 mt-1">{plan.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-extrabold text-surface-900">
                  {plan.price === 0 ? 'Free' : `$${plan.price}`}
                </span>
                {plan.period && <span className="text-surface-500 text-sm">{plan.period}</span>}
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${plan.accent ? 'text-brand-500' : 'text-accent-500'}`} />
                    <span className="text-surface-600">{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/signup"
                className={`w-full text-center py-3 rounded-lg font-semibold text-sm transition-all duration-200 ${
                  plan.accent
                    ? 'bg-brand-500 hover:bg-brand-600 text-surface-900 shadow-md shadow-brand-500/20 hover:shadow-lg'
                    : 'bg-surface-100 hover:bg-surface-200 text-surface-800'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="section-heading text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="card p-5">
                <h3 className="font-semibold text-surface-900 mb-2">{faq.q}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
