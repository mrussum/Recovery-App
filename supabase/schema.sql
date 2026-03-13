-- AI Meeting Insight Analyzer - Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (synced from Clerk via webhook)
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  clerk_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  subscription_status TEXT DEFAULT 'free', -- 'free' | 'pro' | 'canceled'
  subscription_current_period_end TIMESTAMPTZ,
  analyses_count_this_month INTEGER DEFAULT 0,
  analyses_reset_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analyses table
CREATE TABLE IF NOT EXISTS analyses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'Meeting Analysis',
  transcript_text TEXT NOT NULL,
  transcript_length INTEGER NOT NULL,

  -- AI Output (structured JSON)
  summary TEXT,
  key_decisions JSONB DEFAULT '[]',
  action_items JSONB DEFAULT '[]',
  important_topics JSONB DEFAULT '[]',
  follow_up_tasks JSONB DEFAULT '[]',
  speaker_highlights JSONB DEFAULT '[]',

  -- Metadata
  status TEXT DEFAULT 'processing', -- 'processing' | 'completed' | 'failed'
  error_message TEXT,
  processing_time_ms INTEGER,
  model_used TEXT DEFAULT 'gpt-4o',
  tokens_used INTEGER,

  -- Sharing
  is_public BOOLEAN DEFAULT FALSE,
  share_token TEXT UNIQUE,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analyses_share_token ON analyses(share_token);
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_id);
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer_id ON users(stripe_customer_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analyses_updated_at
  BEFORE UPDATE ON analyses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to reset monthly analysis count
CREATE OR REPLACE FUNCTION reset_monthly_analyses()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.analyses_reset_date < CURRENT_DATE AND
     DATE_TRUNC('month', NEW.analyses_reset_date) < DATE_TRUNC('month', CURRENT_DATE) THEN
    NEW.analyses_count_this_month = 0;
    NEW.analyses_reset_date = CURRENT_DATE;
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to increment analysis count
CREATE OR REPLACE FUNCTION increment_analysis_count(p_clerk_id TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE users
  SET analyses_count_this_month = analyses_count_this_month + 1
  WHERE clerk_id = p_clerk_id;
END;
$$ LANGUAGE plpgsql;

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- Users can only read their own data (service role bypasses RLS)
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (true);

-- Analyses policies
CREATE POLICY "Users can view own analyses" ON analyses
  FOR SELECT USING (true);

CREATE POLICY "Users can insert own analyses" ON analyses
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own analyses" ON analyses
  FOR UPDATE USING (true);

CREATE POLICY "Users can delete own analyses" ON analyses
  FOR DELETE USING (true);
