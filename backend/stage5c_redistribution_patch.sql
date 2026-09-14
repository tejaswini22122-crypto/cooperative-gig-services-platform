-- =========================================================================
-- Stage 5C: Workforce Redistribution & Allocation Records Schema Patch
-- =========================================================================

CREATE TABLE IF NOT EXISTS workforce_redistributions (
  id TEXT PRIMARY KEY DEFAULT ('REDIST-' || substr(md5(random()::text), 1, 8)),
  prediction_id TEXT,
  source_society_id TEXT,
  source_society_name TEXT NOT NULL,
  destination_society_id TEXT,
  destination_society_name TEXT NOT NULL,
  destination_zone TEXT,
  destination_city TEXT,
  service_category TEXT NOT NULL,
  worker_count INTEGER DEFAULT 1,
  allocation_details JSONB DEFAULT '{}'::jsonb,
  reason TEXT,
  demand_context TEXT,
  status TEXT DEFAULT 'balanced',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE workforce_redistributions ENABLE ROW LEVEL SECURITY;

-- Allow read & write access for Federation backend and cooperative clients
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'workforce_redistributions' 
    AND policyname = 'workforce_redistributions_all'
  ) THEN
    CREATE POLICY "workforce_redistributions_all" ON workforce_redistributions FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;
