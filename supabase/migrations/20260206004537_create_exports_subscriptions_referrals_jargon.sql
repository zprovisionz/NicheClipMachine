/*
  # Create exports, subscriptions, referrals, and jargon_dictionary tables

  1. New Tables
    - `exports` - tracks exported clip files
    - `subscriptions` - Stripe subscription tracking
    - `referrals` - referral program tracking
    - `jargon_dictionary` - FIRE terminology with definitions

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data
    - Jargon dictionary: users can read all system terms + their own custom terms

  3. Seed Data
    - 30+ core FIRE jargon terms seeded into jargon_dictionary
*/

-- Exports table
CREATE TABLE IF NOT EXISTS exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id uuid NOT NULL REFERENCES clips(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  format text NOT NULL DEFAULT '',
  file_path text NOT NULL DEFAULT '',
  downloaded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE exports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own exports"
  ON exports FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exports"
  ON exports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_subscription_id text,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'starter', 'pro', 'elite')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL DEFAULT now() + interval '30 days',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own subscriptions"
  ON subscriptions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Referrals table
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_id uuid REFERENCES profiles(id),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  reward_applied boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own referrals"
  ON referrals FOR SELECT TO authenticated
  USING (auth.uid() = referrer_id);

-- Jargon dictionary table
CREATE TABLE IF NOT EXISTS jargon_dictionary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term text NOT NULL,
  definition text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'fire' CHECK (category IN ('fire', 'investing', 'tax', 'insurance', 'budgeting', 'retirement')),
  is_custom boolean NOT NULL DEFAULT false,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE jargon_dictionary ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read system jargon terms"
  ON jargon_dictionary FOR SELECT TO authenticated
  USING (is_custom = false OR auth.uid() = user_id);

CREATE POLICY "Users can insert custom jargon"
  ON jargon_dictionary FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND is_custom = true);

CREATE POLICY "Users can update own custom jargon"
  ON jargon_dictionary FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND is_custom = true)
  WITH CHECK (auth.uid() = user_id AND is_custom = true);

CREATE POLICY "Users can delete own custom jargon"
  ON jargon_dictionary FOR DELETE TO authenticated
  USING (auth.uid() = user_id AND is_custom = true);

-- Seed FIRE jargon terms
INSERT INTO jargon_dictionary (term, definition, category, is_custom) VALUES
  ('FIRE', 'Financial Independence, Retire Early - a movement focused on aggressive saving and investing to achieve financial freedom', 'fire', false),
  ('Lean FIRE', 'Achieving FIRE with a minimalist budget, typically under $40k/year in expenses', 'fire', false),
  ('Fat FIRE', 'Achieving FIRE with a higher spending budget, typically $100k+/year in expenses', 'fire', false),
  ('Barista FIRE', 'Semi-retirement where part-time work covers expenses while investments grow', 'fire', false),
  ('Coast FIRE', 'Having enough invested that compounding alone will fund retirement without additional contributions', 'fire', false),
  ('FI Number', 'The total investment amount needed to sustain your desired lifestyle indefinitely, typically 25x annual expenses', 'fire', false),
  ('4% Rule', 'The safe withdrawal rate guideline suggesting you can withdraw 4% of your portfolio annually without running out', 'retirement', false),
  ('SWR', 'Safe Withdrawal Rate - the percentage of portfolio you can safely spend each year in retirement', 'retirement', false),
  ('Trinity Study', 'The 1998 academic study that established the 4% rule as a sustainable withdrawal rate', 'retirement', false),
  ('Sequence of Returns Risk', 'The danger that poor market returns early in retirement can permanently damage your portfolio', 'retirement', false),
  ('Asset Allocation', 'The strategic mix of stocks, bonds, and other assets in your investment portfolio', 'investing', false),
  ('Index Fund', 'A mutual fund or ETF designed to track a specific market index like the S&P 500', 'investing', false),
  ('VTSAX', 'Vanguard Total Stock Market Index Fund - a popular choice in the FIRE community', 'investing', false),
  ('Expense Ratio', 'The annual fee charged by a fund, expressed as a percentage of assets', 'investing', false),
  ('Dollar Cost Averaging', 'Investing a fixed amount at regular intervals regardless of market price', 'investing', false),
  ('Roth IRA', 'A retirement account funded with after-tax dollars, offering tax-free growth and withdrawals', 'retirement', false),
  ('Traditional IRA', 'A retirement account offering tax-deductible contributions with taxes owed on withdrawal', 'retirement', false),
  ('401(k)', 'An employer-sponsored retirement savings plan with tax advantages', 'retirement', false),
  ('Roth Conversion Ladder', 'A strategy to access retirement funds early by converting traditional IRA to Roth over time', 'retirement', false),
  ('HSA', 'Health Savings Account - a triple-tax-advantaged account for medical expenses', 'tax', false),
  ('Tax Loss Harvesting', 'Selling investments at a loss to offset capital gains taxes', 'tax', false),
  ('Capital Gains', 'Profit from selling an investment, taxed at different rates based on holding period', 'tax', false),
  ('Savings Rate', 'The percentage of income saved and invested, a key metric in the FIRE community', 'fire', false),
  ('Net Worth', 'Total assets minus total liabilities, the primary measure of financial progress', 'fire', false),
  ('Emergency Fund', 'Cash reserves covering 3-6 months of expenses for unexpected situations', 'budgeting', false),
  ('Debt Snowball', 'Debt payoff strategy that targets smallest balances first for psychological wins', 'budgeting', false),
  ('Debt Avalanche', 'Debt payoff strategy that targets highest interest rate debts first to minimize total interest', 'budgeting', false),
  ('Side Hustle', 'Additional income streams beyond primary employment to accelerate savings', 'fire', false),
  ('Geo Arbitrage', 'Moving to a lower cost-of-living area to stretch your money further', 'fire', false),
  ('HCOL', 'High Cost of Living - areas with above-average living expenses', 'fire', false),
  ('LCOL', 'Low Cost of Living - areas with below-average living expenses', 'fire', false),
  ('Backdoor Roth', 'A strategy to contribute to a Roth IRA when income exceeds direct contribution limits', 'retirement', false),
  ('Mega Backdoor Roth', 'A strategy using after-tax 401(k) contributions converted to Roth for higher contribution limits', 'retirement', false);
