import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Zap,
  Shield,
  BarChart3,
  FileText,
  BookOpen,
  TrendingUp,
  Upload,
  Wand2,
  Download,
  CheckCircle2,
  Star,
} from 'lucide-react';

const painPoints = [
  {
    icon: BookOpen,
    title: 'Jargon-Aware AI',
    before: 'Generic AI mishandles "4% Rule" and "VTSAX"',
    after: 'FIRE dictionary ensures every term is accurate',
  },
  {
    icon: Shield,
    title: 'Compliance Built In',
    before: 'Manual review of every clip for risky claims',
    after: 'Auto-flags "guaranteed returns" and suggests fixes',
  },
  {
    icon: TrendingUp,
    title: 'Virality Scoring',
    before: 'No idea which clips will perform well',
    after: 'AI scores each clip for hook quality and shareability',
  },
  {
    icon: FileText,
    title: 'Multi-Format Export',
    before: 'Copy-paste into 5 different tools',
    after: 'One-click export to threads, carousels, and graphics',
  },
  {
    icon: BarChart3,
    title: 'ROI Analytics',
    before: 'No visibility into content performance',
    after: 'Track clips, exports, and engagement over time',
  },
  {
    icon: Zap,
    title: 'Generous Trials',
    before: 'Limited to 30 seconds of useless preview',
    after: '2 full episodes free with all features unlocked',
  },
];

const steps = [
  {
    icon: Upload,
    title: 'Upload Your Episode',
    description: 'Drop your audio file or paste a URL. We handle MP3, WAV, MP4, and podcast RSS feeds.',
  },
  {
    icon: Wand2,
    title: 'AI Generates Clips',
    description: 'Our FIRE-tuned AI creates threads, carousels, video scripts, and quote graphics with compliance checks.',
  },
  {
    icon: Download,
    title: 'Preview, Edit, Export',
    description: 'Tweak any clip inline, approve the best ones, and download a ready-to-post content pack.',
  },
];

const testimonials = [
  {
    name: 'Sarah M.',
    role: 'Host of The FI Path',
    quote: 'I used to spend 4 hours repurposing each episode. Now it takes 15 minutes and the clips actually use our FIRE terms correctly.',
    rating: 5,
  },
  {
    name: 'Jake T.',
    role: 'ChooseFI Community',
    quote: 'The compliance flagging alone is worth the subscription. No more worrying about "guaranteed returns" language slipping through.',
    rating: 5,
  },
  {
    name: 'Priya K.',
    role: 'FIRE & Chill Podcast',
    quote: 'My LinkedIn engagement tripled after using the carousel generator. The virality scoring actually works.',
    rating: 5,
  },
];

export function LandingPage() {
  return (
    <div className="overflow-hidden">
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-accent-50/30" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-72 h-72 bg-accent-200/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 text-brand-700 text-sm font-medium mb-6 animate-fade-in">
              <Zap className="w-3.5 h-3.5" />
              Built exclusively for FIRE podcast creators
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-surface-900 leading-[1.1] animate-slide-up">
              Turn FIRE Episodes into{' '}
              <span className="text-gradient">Viral, Compliant Clips</span>{' '}
              in Minutes
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-surface-500 leading-relaxed max-w-2xl mx-auto animate-slide-up">
              Repurpose your podcast into authoritative short-form content --
              X threads, LinkedIn carousels, video scripts, and quote graphics.
              No hype, no jargon mistakes, no compliance headaches.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
              <Link to="/signup" className="btn-primary text-base px-8 py-4 shadow-lg shadow-brand-500/20">
                Start Free -- 2 Episodes on Us
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#how-it-works" className="btn-secondary text-base px-8 py-4">
                See How It Works
              </a>
            </div>

            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-surface-400 animate-fade-in">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent-500" />
                No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent-500" />
                Full features in trial
              </span>
            </div>
          </div>

          <div className="mt-16 max-w-4xl mx-auto animate-slide-up">
            <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-surface-900/10 border border-surface-200">
              <img
                src="https://images.pexels.com/photos/7092613/pexels-photo-7092613.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Podcast creator working with content"
                className="w-full h-[300px] sm:h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-900/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="glass rounded-lg p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-brand-500 rounded-lg flex items-center justify-center shrink-0">
                    <Wand2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">AI Generation Complete</p>
                    <p className="text-xs text-white/70">4 clips ready -- 2 X threads, 1 carousel, 1 quote graphic</p>
                  </div>
                  <div className="ml-auto badge bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                    Virality: 87
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-heading">
              Solve Every Pain Point of{' '}
              <span className="text-gradient">FIRE Content Repurposing</span>
            </h2>
            <p className="section-subheading mx-auto mt-4">
              Built by FIRE creators, for FIRE creators. We fixed everything that generic AI tools get wrong.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {painPoints.map((point) => (
              <div key={point.title} className="card p-6 group hover:border-brand-200 transition-colors">
                <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-4 group-hover:bg-brand-100 transition-colors">
                  <point.icon className="w-5 h-5 text-brand-600" />
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-3">{point.title}</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-red-50 flex items-center justify-center mt-0.5">
                      <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                    </span>
                    <span className="text-surface-500">{point.before}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center mt-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    </span>
                    <span className="text-surface-700 font-medium">{point.after}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 sm:py-28 bg-surface-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-heading">Three Steps to Viral FIRE Content</h2>
            <p className="section-subheading mx-auto mt-4">
              From raw episode to polished, multi-platform content in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <div key={step.title} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] border-t-2 border-dashed border-surface-300" />
                )}
                <div className="relative z-10 w-20 h-20 mx-auto mb-6 rounded-2xl bg-white shadow-lg shadow-surface-900/5 border border-surface-200 flex items-center justify-center">
                  <step.icon className="w-8 h-8 text-brand-600" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-brand-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-2">{step.title}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-heading">Trusted by FIRE Creators</h2>
            <p className="section-subheading mx-auto mt-4">
              Hear from podcasters who have transformed their content workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t) => (
              <div key={t.name} className="card-elevated p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-brand-400 text-brand-400" />
                  ))}
                </div>
                <p className="text-surface-600 text-sm leading-relaxed mb-5">"{t.quote}"</p>
                <div className="border-t border-surface-100 pt-4">
                  <p className="font-semibold text-surface-900 text-sm">{t.name}</p>
                  <p className="text-xs text-surface-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-gradient-to-br from-surface-900 to-surface-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Ready to Turn Your FIRE Podcast into Content Gold?
          </h2>
          <p className="mt-4 text-lg text-surface-300">
            Join hundreds of FIRE creators already using Clip Machine to grow their audience.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 mt-8 px-8 py-4 bg-brand-500 hover:bg-brand-400 text-surface-900 font-bold rounded-lg text-lg transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/30"
          >
            Start Your Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="mt-4 text-sm text-surface-400">
            2 full episodes free. No credit card required.
          </p>
        </div>
      </section>
    </div>
  );
}
