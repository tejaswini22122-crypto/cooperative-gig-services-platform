-- Co-op Connect Stage 1 Non-Destructive Schema Patch
-- Run this in Supabase SQL Editor

-- 8. WELFARE CLAIMS TABLE
CREATE TABLE IF NOT EXISTS welfare_claims (
  id TEXT PRIMARY KEY,
  claim_code TEXT NOT NULL UNIQUE,
  worker_id TEXT NOT NULL,
  worker_name TEXT NOT NULL,
  cooperative_society TEXT NOT NULL,
  claim_type TEXT NOT NULL,
  requested_amount NUMERIC NOT NULL,
  approved_amount NUMERIC DEFAULT 0,
  submission_date TEXT NOT NULL,
  status TEXT DEFAULT 'Under Review',
  assigned_officer TEXT NOT NULL,
  hospital_name TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. GRIEVANCES TABLE
CREATE TABLE IF NOT EXISTS grievances (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL,
  complainant_name TEXT NOT NULL,
  complainant_type TEXT NOT NULL,
  cooperative_society TEXT NOT NULL,
  issue_category TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_url TEXT,
  status TEXT DEFAULT 'open',
  priority TEXT DEFAULT 'Medium',
  created_at TEXT NOT NULL,
  assigned_officer TEXT NOT NULL,
  resolution_note TEXT,
  customer_response TEXT,
  worker_response TEXT
);

-- SEED WELFARE CLAIMS
INSERT INTO welfare_claims (id, claim_code, worker_id, worker_name, cooperative_society, claim_type, requested_amount, approved_amount, submission_date, status, assigned_officer, notes)
VALUES
  ('clm-001', 'CLM-2026-4412', 'w-ramesh-elec', 'Ramesh Kumar', 'Bengaluru Electrical Labour Cooperative Society', 'Children Education Scholarship', 15000, 15000, '01 Mar 2026', 'Approved & Disbursed', 'K. R. Venkatesh (Welfare Trustee)', 'Merit scholarship awarded for daughter pursuing B.Sc. Nursing with 88% distinction in PU-II.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO welfare_claims (id, claim_code, worker_id, worker_name, cooperative_society, claim_type, requested_amount, approved_amount, submission_date, status, assigned_officer, hospital_name, notes)
VALUES
  ('clm-002', 'CLM-2026-4489', 'w-abdul-plumb', 'Abdul Rahman', 'Mysuru General Labour & Services Cooperative', 'Hospitalization / Medical', 28000, 28000, '24 Feb 2026', 'Approved & Disbursed', 'Dr. Padmavathi (Medical Board)', 'Apollo BGS Hospital, Mysuru', 'Gallbladder laparoscopic surgery cashless reimbursement via cooperative health pool.'),
  ('clm-003', 'CLM-2026-4512', 'w-sunita-clean', 'Sunita Devi', 'Bengaluru Household Workers & Cleaners Society', 'Accident Cover', 12000, 12000, '04 Mar 2026', 'Approved & Disbursed', 'Shanti Mary', 'St. John’s Medical College, Bengaluru', 'Ankle sprain during transit covered under zero-deductible cooperative group accident cover.'),
  ('clm-004', 'CLM-2026-4601', 'w-mahesh-carp', 'Mahesh Patil', 'Belagavi Skilled Workers & Artisans Society', 'Emergency Hardship Loan', 20000, 20000, '08 Mar 2026', 'Under Review', 'Vilas Kulkarni', NULL, '0% interest emergency working capital advance for workshop tool upgrade.'),
  ('clm-005', 'CLM-2026-4620', 'w-lakshmi-care', 'Lakshmi N', 'Bengaluru Care Workers & Nursing Cooperative', 'Hospitalization / Medical', 18500, 0, '10 Mar 2026', 'Documents Verified', 'M. S. Nagaraj', 'Victoria Hospital, Bengaluru', 'Dependent mother cataract surgery discharge papers verified. Awaiting treasury disbursement.')
ON CONFLICT (id) DO NOTHING;

-- SEED GRIEVANCES
INSERT INTO grievances (id, booking_code, complainant_name, complainant_type, cooperative_society, issue_category, description, status, priority, created_at, assigned_officer, resolution_note)
VALUES
  ('grv-001', 'COOP-2026-8801', 'Rohit Kulkarni', 'customer', 'Bengaluru Plumbers & Pipefitters Guild Cooperative', 'Punctuality & Delay', 'Worker arrived 45 minutes past the agreed morning slot due to outer ring road metro traffic.', 'resolved', 'Medium', '10 Mar 2026', 'Suresh Gowda (Grievance Officer)', 'Worker apologized, cooperative credited ₹75 loyalty coupon to customer wallet, warning issued to worker dispatcher.'),
  ('grv-002', 'COOP-2026-8914', 'Ramesh Kumar', 'worker', 'Bengaluru Electrical Labour Cooperative Society', 'Pricing Dispute', 'Customer refused to pay for additional 30m heavy-gauge copper wiring purchased on-site.', 'under_review', 'High', '11 Mar 2026', 'Geetha Bai (Legal Mediator)', ''),
  ('grv-003', 'WO-GF-2026-001', 'Greenfield Apartment Association', 'institution', 'South Bengaluru Labour & Artisans Cooperative', 'Workmanship Rework', 'Block C overhead tank pressure pump seal leaking slightly after overhaul.', 'open', 'High', '12 Mar 2026', 'R. K. Nair (Quality Inspector)', '')
ON CONFLICT (id) DO NOTHING;

-- 10. INSTITUTIONAL WORK ORDERS TABLE
CREATE TABLE IF NOT EXISTS institutional_orders (
  id TEXT PRIMARY KEY,
  work_order_code TEXT NOT NULL UNIQUE,
  institution_id TEXT NOT NULL,
  institution_name TEXT NOT NULL,
  facility_type TEXT NOT NULL,
  city TEXT NOT NULL,
  location_address TEXT NOT NULL,
  service_category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  contract_type TEXT NOT NULL,
  assigned_society_id TEXT NOT NULL,
  assigned_society_name TEXT NOT NULL,
  assigned_worker_count INTEGER DEFAULT 2,
  sla_response_time_hours INTEGER DEFAULT 4,
  status TEXT DEFAULT 'In Progress',
  billing_amount NUMERIC NOT NULL,
  start_date TEXT NOT NULL,
  next_scheduled_date TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SEED INSTITUTIONAL ORDERS
INSERT INTO institutional_orders (
  id, work_order_code, institution_id, institution_name, facility_type, city,
  location_address, service_category, title, description, contract_type,
  assigned_society_id, assigned_society_name, assigned_worker_count,
  sla_response_time_hours, status, billing_amount, start_date, next_scheduled_date
) VALUES
  (
    'inst-wo-1', 'WO-GF-2026-001', 'inst-greenfield', 'Greenfield Apartment Association',
    'Apartment Complex', 'Bengaluru', 'Greenfield Residency, Sarjapur Road, Doddakannelli, Bengaluru 560035 (340 Units)',
    'Community Maintenance', 'Monthly Common Area Deep Sanitation Contract',
    'High-pressure wash of 4 elevator lobbies, basement parking P1 & P2, and club house recreation hall.',
    'Monthly Recurring', 'soc-blr-house', 'Bengaluru Household Workers & Cleaners Society',
    6, 4, 'Active', 48000, '01 Mar 2026', '15 Mar 2026'
  ),
  (
    'inst-wo-2', 'WO-GF-2026-002', 'inst-greenfield', 'Greenfield Apartment Association',
    'Apartment Complex', 'Bengaluru', 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    'Plumbing & Water Supply', 'Hydro-Pneumatic Pump Room Overhaul & Valve Servicing',
    'Quarterly overhaul of secondary booster pump set #2 and check valves for Blocks A and B.',
    'AMC Annual', 'soc-blr-plumb', 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
    3, 2, 'In Progress', 24000, '10 Mar 2026', '12 Mar 2026'
  ),
  (
    'inst-wo-3', 'WO-GF-2026-003', 'inst-greenfield', 'Greenfield Apartment Association',
    'Apartment Complex', 'Bengaluru', 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    'Electrical Utility', 'Common Area HT Transformer & DG Load Audit',
    'Statutory thermographic scan and load balancing inspection for 250 kVA diesel generator backup.',
    'Bulk One-Time', 'soc-blr-elec', 'Bengaluru Electrical Labour Cooperative Society',
    2, 6, 'Scheduled', 18500, '18 Mar 2026', '18 Mar 2026'
  ),
  (
    'inst-wo-4', 'WO-GF-2026-004', 'inst-greenfield', 'Greenfield Apartment Association',
    'Apartment Complex', 'Bengaluru', 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    'Plumbing & Drainage', 'Storm Water Drain Clearing & Parapet Desilt',
    'Pre-monsoon chamber cleaning and drain unclogging across 1.2 km internal layout road network.',
    'Bulk One-Time', 'soc-blr-plumb', 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
    4, 12, 'Pending Invoice', 32000, '02 Mar 2026', 'Completed'
  ),
  (
    'inst-wo-5', 'WO-GF-2026-005', 'inst-greenfield', 'Greenfield Apartment Association',
    'Apartment Complex', 'Bengaluru', 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    'Landscape & Greenery', 'Annual Horticulture & Lawn Maintenance',
    'Daily pruning, organic compost dressing, and sprinkler nozzle adjustments for 2.5 acres landscaped gardens.',
    'AMC Annual', 'soc-blr-green', 'Bengaluru Green Hands & Horticulture Cooperative',
    3, 24, 'Active', 36000, '01 Jan 2026', 'Daily Maintenance'
  )
ON CONFLICT (id) DO NOTHING;

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES FOR STAGE 1 TABLES
-- =========================================================================

ALTER TABLE welfare_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "welfare_claims_all" ON welfare_claims FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "grievances_all" ON grievances FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "institutional_orders_all" ON institutional_orders FOR ALL USING (true) WITH CHECK (true);
