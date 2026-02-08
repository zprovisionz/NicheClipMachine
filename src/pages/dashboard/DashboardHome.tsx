import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic2, Scissors, Download, TrendingUp, Upload, ArrowRight, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Episode } from '../../types';
import { TIER_LIMITS } from '../../types';

export function DashboardHome() {
  const { profile } = useAuth();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [clipCount, setClipCount] = useState(0);
  const [exportCount, setExportCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const load = async () => {
      const [epResult, clipResult, exportResult] = await Promise.all([
        supabase
          .from('episodes')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('clips')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', profile.id),
        supabase
          .from('exports')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', profile.id),
      ]);
      setEpisodes((epResult.data as Episode[]) || []);
      setClipCount(clipResult.count || 0);
      setExportCount(exportResult.count || 0);
      setLoading(false);
    };
    load();
  }, [profile]);

  const tier = profile?.subscription_tier ?? 'free';
  const limit = TIER_LIMITS[tier];
  const used = profile?.episodes_used_this_month ?? 0;

  const stats = [
    {
      label: 'Episodes This Month',
      value: `${used}/${limit.episodes === 999 ? '∞' : limit.episodes}`,
      icon: Mic2,
      color: 'text-brand-600 bg-brand-50',
    },
    {
      label: 'Clips Generated',
      value: clipCount,
      icon: Scissors,
      color: 'text-accent-600 bg-accent-50',
    },
    {
      label: 'Total Exports',
      value: exportCount,
      icon: Download,
      color: 'text-sky-600 bg-sky-50',
    },
    {
      label: 'Current Plan',
      value: limit.label,
      icon: TrendingUp,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ];

  const statusColor: Record<string, string> = {
    uploading: 'bg-surface-100 text-surface-600',
    transcribing: 'bg-amber-50 text-amber-700',
    generating: 'bg-sky-50 text-sky-700',
    ready: 'bg-emerald-50 text-emerald-700',
    failed: 'bg-red-50 text-red-700',
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-48 bg-surface-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-surface-200 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">
            Welcome back{profile?.display_name ? `, ${profile.display_name}` : ''}
          </h1>
          <p className="text-surface-500 mt-1">Here's your content production overview.</p>
        </div>
        <Link to="/dashboard/upload" className="btn-primary">
          <Upload className="w-4 h-4" />
          New Episode
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.color}`}>
                <s.icon className="w-4.5 h-4.5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-surface-900">{s.value}</p>
            <p className="text-sm text-surface-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
          <h2 className="font-semibold text-surface-900">Recent Episodes</h2>
          <Link
            to="/dashboard/episodes"
            className="text-sm font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {episodes.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="w-16 h-16 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Mic2 className="w-7 h-7 text-surface-400" />
            </div>
            <h3 className="font-semibold text-surface-900 mb-1">No episodes yet</h3>
            <p className="text-sm text-surface-500 mb-6">
              Upload your first podcast episode to start generating clips.
            </p>
            <Link to="/dashboard/upload" className="btn-primary">
              <Upload className="w-4 h-4" />
              Upload Episode
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-surface-100">
            {episodes.map((ep) => (
              <Link
                key={ep.id}
                to={`/dashboard/episodes/${ep.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-surface-50 transition-colors"
              >
                <div className="w-10 h-10 bg-surface-100 rounded-lg flex items-center justify-center shrink-0">
                  <Mic2 className="w-5 h-5 text-surface-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-surface-900 truncate">{ep.title || 'Untitled Episode'}</p>
                  <p className="text-xs text-surface-400 flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {new Date(ep.created_at).toLocaleDateString()}
                    {ep.duration_seconds && ` · ${Math.round(ep.duration_seconds / 60)} min`}
                  </p>
                </div>
                <span className={`badge ${statusColor[ep.status] || ''}`}>
                  {ep.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
