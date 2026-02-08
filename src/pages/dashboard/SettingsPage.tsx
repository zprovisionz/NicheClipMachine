import { useEffect, useState } from 'react';
import { User, BookOpen, CreditCard, Share2, Loader2, Plus, Trash2, Copy } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import type { JargonTerm } from '../../types';
import { TIER_LIMITS } from '../../types';

type Tab = 'profile' | 'jargon' | 'billing' | 'referral';

export function SettingsPage() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('profile');

  const tabs: { key: Tab; label: string; icon: typeof User }[] = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'jargon', label: 'Jargon Dictionary', icon: BookOpen },
    { key: 'billing', label: 'Billing', icon: CreditCard },
    { key: 'referral', label: 'Referrals', icon: Share2 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-surface-900">Settings</h1>

      <div className="flex gap-1 border-b border-surface-200 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === t.key
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-surface-500 hover:text-surface-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && <ProfileTab profile={profile} refreshProfile={refreshProfile} toast={toast} />}
      {tab === 'jargon' && <JargonTab profile={profile} toast={toast} />}
      {tab === 'billing' && <BillingTab profile={profile} />}
      {tab === 'referral' && <ReferralTab profile={profile} toast={toast} />}
    </div>
  );
}

function ProfileTab({
  profile,
  refreshProfile,
  toast,
}: {
  profile: any;
  refreshProfile: () => Promise<void>;
  toast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [podcastName, setPodcastName] = useState(profile?.podcast_name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName, podcast_name: podcastName })
      .eq('id', profile.id);
    if (error) {
      toast('error', 'Failed to save profile');
    } else {
      await refreshProfile();
      toast('success', 'Profile updated');
    }
    setSaving(false);
  };

  return (
    <div className="card p-6 max-w-lg space-y-5">
      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Display Name</label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="input-field"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Podcast Name</label>
        <input
          type="text"
          value={podcastName}
          onChange={(e) => setPodcastName(e.target.value)}
          className="input-field"
          placeholder="My FIRE Podcast"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Email</label>
        <input type="email" value={profile?.email || ''} disabled className="input-field opacity-60" />
      </div>
      <button onClick={handleSave} disabled={saving} className="btn-primary">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
      </button>
    </div>
  );
}

function JargonTab({
  profile,
  toast,
}: {
  profile: any;
  toast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [terms, setTerms] = useState<JargonTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTerm, setNewTerm] = useState('');
  const [newDef, setNewDef] = useState('');
  const [newCategory, setNewCategory] = useState('fire');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    supabase
      .from('jargon_dictionary')
      .select('*')
      .order('term')
      .then(({ data }) => {
        setTerms((data as JargonTerm[]) || []);
        setLoading(false);
      });
  }, []);

  const addTerm = async () => {
    if (!newTerm.trim() || !profile) return;
    setAdding(true);
    const { data, error } = await supabase
      .from('jargon_dictionary')
      .insert({
        term: newTerm.trim(),
        definition: newDef.trim(),
        category: newCategory,
        is_custom: true,
        user_id: profile.id,
      })
      .select()
      .single();
    if (!error && data) {
      setTerms((prev) => [...prev, data as JargonTerm].sort((a, b) => a.term.localeCompare(b.term)));
      setNewTerm('');
      setNewDef('');
      toast('success', 'Term added');
    } else {
      toast('error', 'Failed to add term');
    }
    setAdding(false);
  };

  const deleteTerm = async (id: string) => {
    const { error } = await supabase.from('jargon_dictionary').delete().eq('id', id);
    if (!error) {
      setTerms((prev) => prev.filter((t) => t.id !== id));
      toast('success', 'Term deleted');
    }
  };

  const categories = ['fire', 'investing', 'tax', 'insurance', 'budgeting', 'retirement'];
  const catColor: Record<string, string> = {
    fire: 'bg-brand-50 text-brand-700',
    investing: 'bg-emerald-50 text-emerald-700',
    tax: 'bg-sky-50 text-sky-700',
    insurance: 'bg-rose-50 text-rose-700',
    budgeting: 'bg-amber-50 text-amber-700',
    retirement: 'bg-teal-50 text-teal-700',
  };

  if (loading) {
    return <div className="animate-pulse h-48 bg-surface-200 rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="font-semibold text-surface-900 mb-4">Add Custom Term</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={newTerm}
            onChange={(e) => setNewTerm(e.target.value)}
            className="input-field"
            placeholder="Term"
          />
          <input
            type="text"
            value={newDef}
            onChange={(e) => setNewDef(e.target.value)}
            className="input-field"
            placeholder="Definition"
          />
          <div className="flex gap-2">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="input-field"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
            <button onClick={addTerm} disabled={adding || !newTerm.trim()} className="btn-primary shrink-0">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-surface-100">
          <p className="text-sm text-surface-500">{terms.length} terms</p>
        </div>
        <div className="divide-y divide-surface-100 max-h-[500px] overflow-y-auto">
          {terms.map((t) => (
            <div key={t.id} className="flex items-start gap-3 px-5 py-3 hover:bg-surface-50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-surface-900 text-sm">{t.term}</span>
                  <span className={`badge text-[10px] ${catColor[t.category] || ''}`}>
                    {t.category}
                  </span>
                  {t.is_custom && (
                    <span className="badge text-[10px] bg-surface-100 text-surface-500">custom</span>
                  )}
                </div>
                {t.definition && (
                  <p className="text-xs text-surface-500 mt-0.5 line-clamp-2">{t.definition}</p>
                )}
              </div>
              {t.is_custom && (
                <button
                  onClick={() => deleteTerm(t.id)}
                  className="p-1.5 rounded text-surface-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BillingTab({ profile }: { profile: any }) {
  const tier = profile?.subscription_tier ?? 'free';
  const limit = TIER_LIMITS[tier as keyof typeof TIER_LIMITS];

  return (
    <div className="space-y-6 max-w-lg">
      <div className="card p-6">
        <h3 className="font-semibold text-surface-900 mb-4">Current Plan</h3>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-brand-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-surface-900">{limit.label}</p>
            <p className="text-sm text-surface-500">
              {limit.price === 0 ? 'Free' : `$${limit.price}/month`}
            </p>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-surface-50 text-sm text-surface-600 space-y-1">
          <p>Episodes per month: {limit.episodes === 999 ? 'Unlimited' : limit.episodes}</p>
          <p>Used this month: {profile?.episodes_used_this_month || 0}</p>
        </div>
        {(tier === 'free' || tier === 'starter') && (
          <a href="/pricing" className="btn-accent mt-4 w-full">
            Upgrade Plan
          </a>
        )}
      </div>
    </div>
  );
}

function ReferralTab({
  profile,
  toast,
}: {
  profile: any;
  toast: (type: 'success' | 'error', msg: string) => void;
}) {
  const referralLink = `${window.location.origin}/signup?ref=${profile?.referral_code || ''}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast('success', 'Referral link copied');
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div className="card p-6">
        <h3 className="font-semibold text-surface-900 mb-2">Refer & Earn</h3>
        <p className="text-sm text-surface-500 mb-4">
          Refer 3 creators and get 1 free month. Share your unique link below.
        </p>
        <div className="flex gap-2">
          <input type="text" value={referralLink} readOnly className="input-field text-sm" />
          <button onClick={copyLink} className="btn-secondary shrink-0">
            <Copy className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-4 p-4 rounded-lg bg-surface-50">
          <p className="text-sm text-surface-600">
            Your referral code: <span className="font-mono font-semibold">{profile?.referral_code}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
