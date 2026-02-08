import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Wand2,
  Loader2,
  MessageSquare,
  LayoutList,
  Quote,
  Film,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Copy,
  Download,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { Episode, Clip, ClipType } from '../../types';

const clipTypeConfig: Record<ClipType, { icon: typeof Film; label: string; color: string }> = {
  short_video: { icon: Film, label: 'Video Script', color: 'text-sky-600 bg-sky-50' },
  x_thread: { icon: MessageSquare, label: 'X Thread', color: 'text-surface-700 bg-surface-100' },
  linkedin_carousel: { icon: LayoutList, label: 'LinkedIn Carousel', color: 'text-blue-600 bg-blue-50' },
  quote_graphic: { icon: Quote, label: 'Quote Graphic', color: 'text-brand-600 bg-brand-50' },
};

const sampleClipData: Record<ClipType, (title: string) => Partial<Clip>> = {
  x_thread: (title) => ({
    title: `Thread: Key Takeaways from "${title}"`,
    content: {
      text: `1/ Most people overcomplicate their path to FIRE. Here's what actually matters from our latest episode:\n\n2/ Your savings rate is the single most important metric. Not your income. Not your returns. The percentage you keep.\n\n3/ The 4% Rule isn't perfect, but it's a powerful starting point. With a $1M portfolio, that's $40k/year in passive income.\n\n4/ Coast FIRE is the most underrated milestone. Once you hit it, compound interest does the heavy lifting while you reduce work stress.\n\n5/ Don't sleep on tax-advantaged accounts. Max out your 401(k), Roth IRA, and HSA before taxable accounts.\n\n6/ The biggest risk isn't the market -- it's lifestyle inflation. Keep your expenses stable as your income grows.\n\n7/ FIRE isn't about deprivation. It's about intentional spending on what truly matters to you.`,
      hashtags: ['#FIRE', '#FinancialIndependence', '#PersonalFinance', '#RetireEarly', '#Investing'],
      hook: 'Most people overcomplicate their path to FIRE.',
    },
    virality_score: 82,
    compliance_flags: [],
  }),
  linkedin_carousel: (title) => ({
    title: `Carousel: ${title} Highlights`,
    content: {
      slides: [
        'The Path to Financial Independence\nKey insights from our latest episode',
        'Slide 1: Your Savings Rate Matters Most\nFocus on the gap between income and spending. A 50% savings rate means reaching FIRE in ~17 years.',
        'Slide 2: The Power of Index Funds\nLow-cost index funds like VTSAX have outperformed 90% of actively managed funds over 20 years.',
        'Slide 3: Tax Optimization is Free Money\nMax your 401(k) ($23,500), Roth IRA ($7,000), and HSA ($4,150) before investing in taxable accounts.',
        'Slide 4: Coast FIRE -- The Hidden Milestone\nOnce your investments can grow to your FI number without contributions, you\'ve hit Coast FIRE.',
        'Slide 5: Start Today\nTime in the market beats timing the market. Every day you wait costs you compound growth.',
      ],
      hashtags: ['#FIRE', '#FinancialPlanning', '#WealthBuilding'],
    },
    virality_score: 74,
    compliance_flags: [
      {
        type: 'disclaimer_needed',
        text: 'Past performance claims about index funds',
        suggestion: 'Add disclaimer: "Past performance does not guarantee future results."',
        severity: 'warning',
      },
    ],
  }),
  quote_graphic: (title) => ({
    title: `Quote from "${title}"`,
    content: {
      quote: 'Financial independence isn\'t about having enough money to never work again. It\'s about having enough freedom to do work that matters.',
      attribution: title,
      hashtags: ['#FIRE', '#FinancialFreedom', '#Motivation'],
    },
    virality_score: 91,
    compliance_flags: [],
  }),
  short_video: (title) => ({
    title: `Video Script: ${title} Highlights`,
    content: {
      text: '[HOOK - 0:00]\n"Everyone talks about the 4% Rule, but almost nobody uses it correctly. Here\'s what the original Trinity Study actually found..."\n\n[MAIN CONTENT - 0:05]\n"The 4% Rule says you can withdraw 4% of your portfolio in year one of retirement, then adjust for inflation each year after. With a $1 million portfolio, that\'s $40,000 per year.\n\nBut here\'s what most people miss: the study was based on a 30-year retirement horizon with a 50/50 stock-bond split. If you\'re retiring at 35 instead of 65, you might want a 3.5% withdrawal rate for extra safety.\n\nThe real power move? Build in flexibility. Spend less in down years, more in up years. That alone can push your success rate from 95% to nearly 100%."\n\n[CTA - 0:55]\n"Follow for more FIRE strategies that actually work. Link to full episode in bio."',
      segments: [
        { text: 'Hook', start: 0, end: 5 },
        { text: 'Main content', start: 5, end: 55 },
        { text: 'Call to action', start: 55, end: 60 },
      ],
      hashtags: ['#FIRE', '#4PercentRule', '#RetireEarly', '#PersonalFinance'],
      hook: 'Everyone talks about the 4% Rule, but almost nobody uses it correctly.',
    },
    virality_score: 88,
    compliance_flags: [
      {
        type: 'disclaimer_needed',
        text: 'References to specific withdrawal rates and success percentages',
        suggestion: 'Add: "This is educational content, not financial advice. Consult a qualified financial advisor."',
        severity: 'warning',
      },
    ],
  }),
};

export function EpisodeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<ClipType[]>([
    'x_thread',
    'linkedin_carousel',
    'quote_graphic',
    'short_video',
  ]);

  useEffect(() => {
    if (!id || !profile) return;
    const load = async () => {
      const [epRes, clipsRes] = await Promise.all([
        supabase.from('episodes').select('*').eq('id', id).maybeSingle(),
        supabase.from('clips').select('*').eq('episode_id', id).order('created_at', { ascending: false }),
      ]);
      setEpisode(epRes.data as Episode | null);
      setClips((clipsRes.data as Clip[]) || []);
      setLoading(false);
    };
    load();
  }, [id, profile]);

  const toggleType = (t: ClipType) => {
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const generateClips = async () => {
    if (!episode || !profile) return;
    setGenerating(true);

    await new Promise((r) => setTimeout(r, 2000));

    const newClips: Clip[] = [];
    for (const clipType of selectedTypes) {
      const data = sampleClipData[clipType](episode.title);
      const { data: inserted, error } = await supabase
        .from('clips')
        .insert({
          episode_id: episode.id,
          user_id: profile.id,
          clip_type: clipType,
          title: data.title,
          content: data.content,
          virality_score: data.virality_score,
          compliance_flags: data.compliance_flags || [],
          status: 'draft',
        })
        .select()
        .single();

      if (!error && inserted) newClips.push(inserted as Clip);
    }

    setClips((prev) => [...newClips, ...prev]);
    setGenerating(false);
    toast('success', `Generated ${newClips.length} clips`);
  };

  const copyClipContent = (clip: Clip) => {
    const text = clip.content.text || clip.content.slides?.join('\n\n') || clip.content.quote || '';
    navigator.clipboard.writeText(text);
    toast('success', 'Copied to clipboard');
  };

  const approveClip = async (clipId: string) => {
    await supabase.from('clips').update({ status: 'approved' }).eq('id', clipId);
    setClips((prev) => prev.map((c) => (c.id === clipId ? { ...c, status: 'approved' } : c)));
    toast('success', 'Clip approved');
  };

  const viralityColor = (score: number) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 50) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-6 w-32 bg-surface-200 rounded" />
        <div className="h-8 w-64 bg-surface-200 rounded" />
        <div className="h-48 bg-surface-200 rounded-xl" />
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="text-center py-16">
        <p className="text-surface-500">Episode not found.</p>
        <Link to="/dashboard/episodes" className="btn-primary mt-4 inline-flex">
          Back to Episodes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/dashboard/episodes"
          className="inline-flex items-center gap-1.5 text-sm text-surface-500 hover:text-surface-700 mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Episodes
        </Link>
        <h1 className="text-2xl font-bold text-surface-900">{episode.title || 'Untitled Episode'}</h1>
        <p className="text-surface-500 mt-1">
          {new Date(episode.created_at).toLocaleDateString()}
          {episode.duration_seconds && ` · ${Math.round(episode.duration_seconds / 60)} min`}
        </p>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold text-surface-900 mb-4 flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-brand-500" />
          Generate Clips
        </h2>
        <p className="text-sm text-surface-500 mb-4">
          Select the content types you want to generate from this episode.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {(Object.entries(clipTypeConfig) as [ClipType, typeof clipTypeConfig[ClipType]][]).map(
            ([type, config]) => {
              const selected = selectedTypes.includes(type);
              return (
                <button
                  key={type}
                  onClick={() => toggleType(type)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm ${
                    selected
                      ? 'border-brand-400 bg-brand-50/50'
                      : 'border-surface-200 hover:border-surface-300 bg-white'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.color}`}>
                    <config.icon className="w-5 h-5" />
                  </div>
                  <span className={`font-medium ${selected ? 'text-brand-700' : 'text-surface-600'}`}>
                    {config.label}
                  </span>
                </button>
              );
            }
          )}
        </div>
        <button
          onClick={generateClips}
          disabled={generating || selectedTypes.length === 0}
          className="btn-primary"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate {selectedTypes.length} Clip{selectedTypes.length !== 1 ? 's' : ''}
            </>
          )}
        </button>
      </div>

      {clips.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-semibold text-surface-900 text-lg">
            Generated Clips ({clips.length})
          </h2>
          {clips.map((clip) => {
            const config = clipTypeConfig[clip.clip_type];
            const hasFlags = clip.compliance_flags && (clip.compliance_flags as any[]).length > 0;
            return (
              <div key={clip.id} className="card overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-100">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${config.color}`}>
                    <config.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-surface-900 text-sm truncate">{clip.title}</p>
                    <p className="text-xs text-surface-400">{config.label}</p>
                  </div>
                  <span className={`badge border ${viralityColor(clip.virality_score)}`}>
                    Virality: {clip.virality_score}
                  </span>
                  {clip.status === 'approved' && (
                    <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      Approved
                    </span>
                  )}
                </div>

                <div className="px-5 py-4">
                  {clip.content.text && (
                    <pre className="text-sm text-surface-700 whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">
                      {clip.content.text}
                    </pre>
                  )}
                  {clip.content.slides && (
                    <div className="space-y-2">
                      {clip.content.slides.map((slide: string, i: number) => (
                        <div key={i} className="p-3 rounded-lg bg-surface-50 text-sm text-surface-700">
                          <span className="text-xs font-medium text-surface-400 block mb-1">
                            Slide {i + 1}
                          </span>
                          {slide}
                        </div>
                      ))}
                    </div>
                  )}
                  {clip.content.quote && (
                    <blockquote className="border-l-4 border-brand-400 pl-4 py-2 text-lg italic text-surface-700">
                      "{clip.content.quote}"
                      {clip.content.attribution && (
                        <footer className="text-sm text-surface-400 mt-2 not-italic">
                          -- {clip.content.attribution}
                        </footer>
                      )}
                    </blockquote>
                  )}

                  {clip.content.hashtags && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(clip.content.hashtags as string[]).map((tag: string) => (
                        <span key={tag} className="text-xs text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {hasFlags && (
                  <div className="px-5 py-3 bg-amber-50/50 border-t border-amber-100">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-2">
                      <Shield className="w-3.5 h-3.5" />
                      Compliance Flags
                    </div>
                    {(clip.compliance_flags as any[]).map((flag: any, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm mb-1.5 last:mb-0">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-amber-800">{flag.text}</span>
                          <p className="text-xs text-amber-600 mt-0.5">Fix: {flag.suggestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 px-5 py-3 border-t border-surface-100 bg-surface-50/50">
                  <button onClick={() => copyClipContent(clip)} className="btn-ghost text-xs py-1.5 px-3">
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                  {clip.status === 'draft' && (
                    <button
                      onClick={() => approveClip(clip.id)}
                      className="btn-ghost text-xs py-1.5 px-3 text-emerald-600 hover:bg-emerald-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  <button className="btn-ghost text-xs py-1.5 px-3">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>
                  <button className="btn-ghost text-xs py-1.5 px-3 ml-auto">
                    <Download className="w-3.5 h-3.5" />
                    Export
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
