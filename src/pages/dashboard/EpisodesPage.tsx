import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic2, Upload, Clock, Trash2, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import type { Episode } from '../../types';

export function EpisodesPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from('episodes')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setEpisodes((data as Episode[]) || []);
        setLoading(false);
      });
  }, [profile]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const { error } = await supabase.from('episodes').delete().eq('id', id);
    if (error) {
      toast('error', 'Failed to delete episode');
    } else {
      setEpisodes((prev) => prev.filter((e) => e.id !== id));
      toast('success', 'Episode deleted');
    }
    setDeleting(null);
  };

  const statusColor: Record<string, string> = {
    uploading: 'bg-surface-100 text-surface-600',
    transcribing: 'bg-amber-50 text-amber-700',
    generating: 'bg-sky-50 text-sky-700',
    ready: 'bg-emerald-50 text-emerald-700',
    failed: 'bg-red-50 text-red-700',
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-36 bg-surface-200 rounded" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-surface-200 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Episodes</h1>
          <p className="text-surface-500 mt-1">
            {episodes.length} episode{episodes.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/dashboard/upload" className="btn-primary">
          <Upload className="w-4 h-4" />
          Upload
        </Link>
      </div>

      {episodes.length === 0 ? (
        <div className="card px-6 py-16 text-center">
          <div className="w-16 h-16 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mic2 className="w-7 h-7 text-surface-400" />
          </div>
          <h3 className="font-semibold text-surface-900 mb-1">No episodes yet</h3>
          <p className="text-sm text-surface-500 mb-6">Upload your first episode to get started.</p>
          <Link to="/dashboard/upload" className="btn-primary">
            <Upload className="w-4 h-4" />
            Upload Episode
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {episodes.map((ep) => (
            <div key={ep.id} className="card flex items-center gap-4 p-4 sm:p-5">
              <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center shrink-0">
                <Mic2 className="w-5 h-5 text-surface-500" />
              </div>
              <Link to={`/dashboard/episodes/${ep.id}`} className="flex-1 min-w-0">
                <p className="font-medium text-surface-900 truncate hover:text-brand-600 transition-colors">
                  {ep.title || 'Untitled Episode'}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-surface-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(ep.created_at).toLocaleDateString()}
                  </span>
                  {ep.duration_seconds && (
                    <span className="text-xs text-surface-400">
                      {Math.round(ep.duration_seconds / 60)} min
                    </span>
                  )}
                  <span className={`badge text-[11px] ${statusColor[ep.status] || ''}`}>
                    {ep.status}
                  </span>
                </div>
              </Link>
              <button
                onClick={() => handleDelete(ep.id)}
                disabled={deleting === ep.id}
                className="p-2 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              >
                {deleting === ep.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
