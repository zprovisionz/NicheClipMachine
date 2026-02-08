export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  podcast_name: string | null;
  subscription_tier: SubscriptionTier;
  stripe_customer_id: string | null;
  referral_code: string;
  episodes_used_this_month: number;
  created_at: string;
}

export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'elite';

export interface Episode {
  id: string;
  user_id: string;
  title: string;
  source_type: 'file' | 'url';
  source_url: string | null;
  file_path: string | null;
  duration_seconds: number | null;
  status: EpisodeStatus;
  transcript_text: string | null;
  transcript_segments: TranscriptSegment[] | null;
  created_at: string;
}

export type EpisodeStatus = 'uploading' | 'transcribing' | 'generating' | 'ready' | 'failed';

export interface TranscriptSegment {
  text: string;
  start: number;
  end: number;
  speaker: string | null;
}

export interface Clip {
  id: string;
  episode_id: string;
  user_id: string;
  clip_type: ClipType;
  title: string;
  content: ClipContent;
  virality_score: number;
  compliance_flags: ComplianceFlag[];
  status: ClipStatus;
  created_at: string;
}

export type ClipType = 'short_video' | 'x_thread' | 'linkedin_carousel' | 'quote_graphic';
export type ClipStatus = 'draft' | 'approved' | 'exported';

export interface ClipContent {
  text?: string;
  slides?: string[];
  quote?: string;
  attribution?: string;
  hashtags?: string[];
  hook?: string;
  segments?: { text: string; start: number; end: number }[];
}

export interface ComplianceFlag {
  type: 'disclaimer_needed' | 'guaranteed_returns' | 'misleading_claim' | 'missing_context';
  text: string;
  suggestion: string;
  severity: 'warning' | 'critical';
}

export interface Export {
  id: string;
  clip_id: string;
  user_id: string;
  format: string;
  file_path: string;
  downloaded_at: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string | null;
  tier: SubscriptionTier;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  current_period_start: string;
  current_period_end: string;
  created_at: string;
}

export interface JargonTerm {
  id: string;
  term: string;
  definition: string;
  category: 'fire' | 'investing' | 'tax' | 'insurance' | 'budgeting' | 'retirement';
  is_custom: boolean;
  user_id: string | null;
  created_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string | null;
  status: 'pending' | 'completed';
  reward_applied: boolean;
  created_at: string;
}

export const TIER_LIMITS: Record<SubscriptionTier, { episodes: number; label: string; price: number }> = {
  free: { episodes: 2, label: 'Free Trial', price: 0 },
  starter: { episodes: 4, label: 'Starter', price: 39 },
  pro: { episodes: 999, label: 'Pro', price: 79 },
  elite: { episodes: 999, label: 'Elite', price: 149 },
};
