-- =========================================================================
-- Co-op Connect — Cooperative Gig Services Platform
-- Supabase Database Schema & Initial Seed Data
-- =========================================================================

-- 1. DROP EXISTING TABLES (IF RE-RUNNING)
DROP TABLE IF EXISTS photo_evidence CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS ratings CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS workers CASCADE;
DROP TABLE IF EXISTS services CASCADE;

-- 2. SERVICES TABLE
CREATE TABLE services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_hi TEXT,
  name_kn TEXT,
  icon TEXT,
  description TEXT,
  base_price NUMERIC NOT NULL,
  price_range TEXT,
  expected_duration TEXT,
  warranty TEXT,
  price_unit TEXT DEFAULT 'service',
  is_popular BOOLEAN DEFAULT false,
  is_emergency BOOLEAN DEFAULT false,
  worker_count INTEGER DEFAULT 0,
  avg_rating NUMERIC DEFAULT 4.85,
  subcategories JSONB DEFAULT '[]'::jsonb,
  common_tasks JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. WORKERS TABLE
CREATE TABLE workers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_hi TEXT,
  name_kn TEXT,
  phone TEXT NOT NULL,
  avatar TEXT,
  gender TEXT DEFAULT 'male',
  city TEXT DEFAULT 'Bengaluru',
  cooperative_society TEXT NOT NULL,
  society_reg_no TEXT,
  primary_skill TEXT NOT NULL,
  skills JSONB DEFAULT '[]'::jsonb,
  experience_years INTEGER DEFAULT 5,
  rating NUMERIC DEFAULT 4.88,
  total_reviews INTEGER DEFAULT 0,
  completed_jobs INTEGER DEFAULT 0,
  distance_km NUMERIC DEFAULT 1.5,
  latitude NUMERIC DEFAULT 12.9716,
  longitude NUMERIC DEFAULT 77.5946,
  eta_mins INTEGER DEFAULT 15,
  base_rate_per_hour NUMERIC NOT NULL,
  is_available BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT true,
  verification_status TEXT DEFAULT 'Verified',
  verification_badge TEXT DEFAULT 'Verified Member',
  languages JSONB DEFAULT '["Kannada", "Hindi", "English"]'::jsonb,
  service_area TEXT,
  about TEXT,
  certifications JSONB DEFAULT '[]'::jsonb,
  welfare JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BOOKINGS TABLE
CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  customer_id TEXT DEFAULT 'c-101',
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  customer_latitude NUMERIC,
  customer_longitude NUMERIC,
  city TEXT DEFAULT 'Bengaluru',
  worker_id TEXT,
  worker_name TEXT,
  worker_phone TEXT,
  worker_avatar TEXT,
  cooperative_society TEXT,
  service_id TEXT,
  service_name TEXT NOT NULL,
  sub_service TEXT,
  sub_services JSONB DEFAULT '[]'::jsonb,
  booking_date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  instructions TEXT,
  problem_description TEXT,
  status TEXT DEFAULT 'confirmed',
  otp TEXT DEFAULT '4892',
  pricing JSONB NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  payment_method TEXT DEFAULT 'UPI',
  timeline JSONB DEFAULT '{}'::jsonb,
  rating NUMERIC,
  review_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. RATINGS TABLE
CREATE TABLE ratings (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  booking_id TEXT REFERENCES bookings(id) ON DELETE CASCADE,
  worker_id TEXT,
  customer_name TEXT,
  stars INTEGER NOT NULL CHECK (stars >= 1 AND stars <= 5),
  feedback TEXT,
  tags JSONB DEFAULT '[]'::jsonb,
  tip_amount NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PAYMENTS TABLE (Demonstration / Recorded Payments)
CREATE TABLE payments (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  booking_id TEXT REFERENCES bookings(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  method TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  txn_id TEXT NOT NULL,
  is_simulated BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. PHOTO EVIDENCE TABLE
CREATE TABLE photo_evidence (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  booking_id TEXT REFERENCES bookings(id) ON DELETE CASCADE,
  photo_type TEXT NOT NULL, -- 'before_photo' or 'after_photo'
  uploader_role TEXT DEFAULT 'worker',
  image_data TEXT NOT NULL, -- Base64 data URL
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Permissive policies for hackathon backend integration
-- =========================================================================

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE photo_evidence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "services_all" ON services FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "workers_all" ON workers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "bookings_all" ON bookings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "ratings_all" ON ratings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "payments_all" ON payments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "photo_evidence_all" ON photo_evidence FOR ALL USING (true) WITH CHECK (true);

-- =========================================================================
-- SEED DATA: Realistic Indian Cooperative Services & Workers
-- =========================================================================

-- SEED SERVICES
INSERT INTO services (id, name, name_hi, name_kn, icon, description, base_price, price_range, expected_duration, warranty, price_unit, is_popular, is_emergency, worker_count, avg_rating, subcategories, common_tasks)
VALUES
(
  'srv-electrician',
  'Electrician',
  'बिजली मिस्त्री (इलेक्ट्रीशियन)',
  'ಎಲೆಕ್ಟ್ರಿಷಿಯನ್ (ವಿದ್ಯುತ್ ಕೆಲಸಗಾರ)',
  'Zap',
  'Certified electrical repairs, circuit troubleshooting, DB board wiring, and appliance connections.',
  250,
  '₹250 - ₹550',
  '45 - 90 mins',
  '30 Days Cooperative Workmanship Warranty',
  'service',
  true,
  true,
  38,
  4.88,
  '["Switch & Socket Repair", "MCB / Fuse Tripping Fix", "Fan & Chandelier Installation", "Full House Rewiring", "Short Circuit Diagnosis"]'::jsonb,
  '["Check short circuit with multimeter", "Replace faulty MCB/Switch", "Load balance phase connections", "Earthing safety verification"]'::jsonb
),
(
  'srv-plumber',
  'Plumber',
  'नलसाज (प्लंबर)',
  'ಪ್ಲಂಬರ್ (ಕೊಳವೆ ಕೆಲಸಗಾರ)',
  'Wrench',
  'Expert pipe leakage repairs, bathroom fixture fittings, water tank cleaning, and sanitary drainage.',
  220,
  '₹220 - ₹600',
  '40 - 80 mins',
  '30 Days Cooperative Workmanship Warranty',
  'visit',
  true,
  true,
  42,
  4.91,
  '["Concealed Leakage Detection", "Tap & Mixer Replacement", "Toilet Flush Cistern Repair", "Overhead Tank Cleaning", "Drainage Unclogging"]'::jsonb,
  '["Replace washer or cartridge", "Pressure test concealed line", "Clear stubborn trap blockage", "Install water purifier inlet line"]'::jsonb
),
(
  'srv-carpenter',
  'Carpenter',
  'बढ़ई (कारपेंटर)',
  'ಬಡಗಿ (ಮರಗೆಲಸದ ಕುಶಲಕರ್ಮಿ)',
  'Hammer',
  'Furniture repair, custom woodwork, door locks, modular kitchen hinges, and bespoke carpentry.',
  280,
  '₹280 - ₹750',
  '60 - 120 mins',
  '45 Days Cooperative Workmanship Warranty',
  'task',
  true,
  false,
  29,
  4.82,
  '["Door & Lock Repair", "Furniture Assembly / Polish", "Sliding Wardrobe Channel Alignment", "Modular Kitchen Repair", "Custom Shelving"]'::jsonb,
  '["Fit Godrej/Yale deadbolt", "Re-align soft close hydraulic hinges", "Plane swollen wooden doors", "Plywood laminate edge-banding"]'::jsonb
),
(
  'srv-cleaner',
  'Deep Cleaner',
  'गहन स्वच्छता (डीप क्लीनिंग)',
  'ಆಳವಾದ ಸ್ವಚ್ಛತೆ (ಡೀಪ್ ಕ್ಲೀನಿಂಗ್)',
  'Sparkles',
  'Full home deep sanitization, kitchen de-greasing, bathroom scrubbing, and sofa shampooing.',
  350,
  '₹350 - ₹1200',
  '90 - 180 mins',
  'Quality Assurance Re-clean Guarantee',
  'room',
  true,
  false,
  51,
  4.93,
  '["Bathroom Acid-Free Deep Scrub", "Kitchen Chimney & Tile De-greasing", "Sofa & Mattress Vacuum Shampoo", "Full Apartment Move-in Clean"]'::jsonb,
  '["High-pressure steam sanitization", "Eco-friendly tile descaling", "Fabric injection-extraction cleaning"]'::jsonb
);

-- SEED WORKERS
INSERT INTO workers (id, name, name_hi, name_kn, phone, avatar, gender, city, cooperative_society, society_reg_no, primary_skill, skills, experience_years, rating, total_reviews, completed_jobs, distance_km, eta_mins, base_rate_per_hour, is_available, is_verified, verification_badge, languages, service_area, about, certifications, welfare)
VALUES
(
  'w1',
  'Ramesh Kumar',
  'रमेश कुमार',
  'ರಮೇಶ್ ಕುಮಾರ್',
  '+91 98450 12345',
  'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
  'male',
  'Bengaluru',
  'South Bengaluru Labour & Artisans Cooperative',
  'KA/BLR/COOP/2021/4891',
  'Plumber',
  '["Concealed Leakage Detection", "Tap & Mixer Replacement", "Toilet Flush Cistern Repair", "Pressure Pump Installation"]'::jsonb,
  8,
  4.92,
  248,
  312,
  1.4,
  15,
  220,
  true,
  true,
  'Cooperative Master',
  '["Kannada", "Hindi", "English", "Telugu"]'::jsonb,
  'Jayanagar, JP Nagar, BTM Layout & Banashankari',
  'Senior Master Plumber with over 8 years experience in sanitary plumbing, CPVC welding, and leak detection.',
  '[{"title": "Master Plumbing Craftsmanship", "issuer": "National Skill Development Corporation", "issueDate": "2021", "verified": true, "certificateNumber": "NSDC-MP-8921"}]'::jsonb,
  '{"insuranceActive": true, "insuranceScheme": "Pradhan Mantri Suraksha Bima Yojana", "policyNumber": "PMSBY-KA-88910", "validTill": "31 May 2027", "cooperativeSociety": "South Bengaluru Labour & Artisans Cooperative", "membershipId": "SBLAC-2021-042", "welfareFundBalance": 4850, "accidentCoverage": "₹5,00,000", "pensionEnrolled": true, "childrenScholarshipEligible": true}'::jsonb
),
(
  'w2',
  'Suresh Patel',
  'सुरेश पटेल',
  'ಸುರೇಶ್ ಪಟೇಲ್',
  '+91 98860 54321',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  'male',
  'Bengaluru',
  'South Bengaluru Labour & Artisans Cooperative',
  'KA/BLR/COOP/2021/4891',
  'Electrician',
  '["Switch & Socket Repair", "MCB / Fuse Tripping Fix", "Short Circuit Diagnosis", "Inverter Installation"]'::jsonb,
  6,
  4.87,
  189,
  230,
  2.1,
  20,
  250,
  true,
  true,
  'Certified Professional',
  '["Kannada", "Hindi", "English"]'::jsonb,
  'Koramangala, HSR Layout & Bellandur',
  'Licensed wireman certified by Government Technical Board with 6 years experience in domestic and commercial electrical repairs.',
  '[{"title": "Wireman License Grade 1", "issuer": "Karnataka Electrical Inspectorate", "issueDate": "2022", "verified": true, "certificateNumber": "KEI-WL-4421"}]'::jsonb,
  '{"insuranceActive": true, "insuranceScheme": "Pradhan Mantri Suraksha Bima Yojana", "policyNumber": "PMSBY-KA-99120", "validTill": "31 May 2027", "cooperativeSociety": "South Bengaluru Labour & Artisans Cooperative", "membershipId": "SBLAC-2022-108", "welfareFundBalance": 3600, "accidentCoverage": "₹5,00,000", "pensionEnrolled": true, "childrenScholarshipEligible": false}'::jsonb
),
(
  'w3',
  'Anita Sharma',
  'अनिता शर्मा',
  'ಅನಿತಾ ಶರ್ಮಾ',
  '+91 98765 43210',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
  'female',
  'Bengaluru',
  'Mahila Shramik Sahakari Sangha Ltd.',
  'KA/BLR/COOP/2020/3310',
  'Deep Cleaner',
  '["Bathroom Acid-Free Deep Scrub", "Kitchen Chimney & Tile De-greasing", "Sofa & Mattress Vacuum Shampoo"]'::jsonb,
  5,
  4.94,
  310,
  390,
  1.8,
  18,
  350,
  true,
  true,
  'Cooperative Master',
  '["Hindi", "English", "Kannada"]'::jsonb,
  'Indiranagar, Domlur & Ulsoor',
  'Professional sanitation and hygiene specialist with green-cleaning chemical safety training.',
  '[{"title": "Industrial Sanitation Specialist", "issuer": "Skill India Mission", "issueDate": "2023", "verified": true, "certificateNumber": "SIM-IS-7712"}]'::jsonb,
  '{"insuranceActive": true, "insuranceScheme": "Comprehensive Cooperative Health Cover", "policyNumber": "CCHC-KA-3321", "validTill": "15 Dec 2026", "cooperativeSociety": "Mahila Shramik Sahakari Sangha Ltd.", "membershipId": "MSSS-2020-019", "welfareFundBalance": 6200, "accidentCoverage": "₹5,00,000", "pensionEnrolled": true, "childrenScholarshipEligible": true}'::jsonb
);

-- SEED SAMPLE BASELINE BOOKING
INSERT INTO bookings (
  id, booking_code, customer_id, customer_name, customer_phone, customer_address, city,
  worker_id, worker_name, worker_phone, worker_avatar, cooperative_society,
  service_id, service_name, sub_service, sub_services,
  booking_date, time_slot, instructions, status, otp, pricing, payment_status, payment_method, timeline
) VALUES (
  'b-initial-101',
  'COOP-2026-8902',
  'c-101',
  'Aarav Gupta',
  '+91 98111 88290',
  'Flat 402, Neelkanth Heights, Sector 12, Bengaluru 560034',
  'Bengaluru',
  'w1',
  'Ramesh Kumar',
  '+91 98450 12345',
  'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
  'South Bengaluru Labour & Artisans Cooperative',
  'srv-plumber',
  'Plumber',
  'Tap Leakage & Concealed Line Inspection',
  '["Concealed Leakage Detection", "Tap & Mixer Replacement"]'::jsonb,
  'Today, 28 Aug 2026',
  '02:30 PM - 04:00 PM',
  'Please check main bathroom mixer valve and slow drain.',
  'confirmed',
  '4892',
  '{"baseLabour": 330, "estimatedHours": 1.5, "materialEstimated": 115, "cooperativeWelfareFund": 15, "platformGovtFee": 0, "gstTax": 0, "total": 460, "workerExpectedPayout": 445, "privateAppComparisonTotal": 720}'::jsonb,
  'pending',
  'UPI',
  '{"confirmedAt": "28 Aug 2026, 01:15 PM"}'::jsonb
);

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

-- =========================================================================
-- STAGE 5A: FEDERATION COOPERATIVE SOCIETIES & TRAINING COURSES
-- =========================================================================

-- 11. COOPERATIVE SOCIETIES TABLE
CREATE TABLE IF NOT EXISTS cooperative_societies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  registration_number TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  president_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  total_workers INTEGER DEFAULT 0,
  active_workers INTEGER DEFAULT 0,
  verified_workers INTEGER DEFAULT 0,
  active_bookings INTEGER DEFAULT 0,
  completed_bookings_month INTEGER DEFAULT 0,
  monthly_revenue NUMERIC DEFAULT 0,
  welfare_pool_balance NUMERIC DEFAULT 0,
  avg_rating NUMERIC DEFAULT 4.8,
  complaint_rate NUMERIC DEFAULT 0,
  payout_delay_avg_hours NUMERIC DEFAULT 0,
  verification_rate NUMERIC DEFAULT 100,
  welfare_coverage_rate NUMERIC DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TRAINING COURSES TABLE
CREATE TABLE IF NOT EXISTS training_courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  duration_hours INTEGER NOT NULL,
  modules_count INTEGER NOT NULL,
  enrolled_workers INTEGER DEFAULT 0,
  completion_rate_percent INTEGER DEFAULT 0,
  level TEXT NOT NULL,
  validity_years INTEGER DEFAULT 2,
  status TEXT DEFAULT 'Mandatory',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SEED COOPERATIVE SOCIETIES
INSERT INTO cooperative_societies (
  id, name, registration_number, city, address, president_name, phone, email,
  total_workers, active_workers, verified_workers, active_bookings,
  completed_bookings_month, monthly_revenue, welfare_pool_balance, avg_rating,
  complaint_rate, payout_delay_avg_hours, verification_rate, welfare_coverage_rate
) VALUES
  (
    'soc-blr-elec', 'Bengaluru Electrical Labour Cooperative Society', 'BLR/COOP/ELEC/2018/8892',
    'Bengaluru', '4th Block, Rajajinagar, Bengaluru 560010', 'K. R. Venkatesh', '+91 80 2314 9081',
    'info@blrelectric.coop.in', 145, 112, 142, 28, 684, 307800, 485000, 4.88, 0.8, 1.2, 98, 100
  ),
  (
    'soc-blr-house', 'Bengaluru Household Workers & Cleaners Society', 'BLR/COOP/DOM/2019/5412',
    'Bengaluru', 'Koramangala 6th Block, Bengaluru 560095', 'Shanti Mary', '+91 80 2553 4410',
    'help@blrhousehold.coop.in', 198, 164, 195, 42, 920, 414000, 620000, 4.92, 0.5, 0.8, 99, 100
  ),
  (
    'soc-mys-gen', 'Mysuru General Labour & Services Cooperative', 'MYS/COOP/GEN/2017/3401',
    'Mysuru', 'Saraswathipuram 2nd Main, Mysuru 570009', 'M. S. Nagaraj', '+91 821 2410 882',
    'contact@mysurugeneral.coop.in', 110, 85, 108, 18, 480, 216000, 340000, 4.86, 1.1, 1.5, 98, 99
  ),
  (
    'soc-blr-care', 'Bengaluru Care Workers & Nursing Cooperative', 'BLR/COOP/MED/2020/9921',
    'Bengaluru', 'Jayanagar 4th T Block, Bengaluru 560041', 'Dr. Padmavathi R.', '+91 80 2664 1290',
    'care@blrcareworkers.coop.in', 88, 74, 88, 24, 390, 195000, 380000, 4.95, 0.4, 0.5, 100, 100
  ),
  (
    'soc-bel-skill', 'Belagavi Skilled Workers & Artisans Society', 'BEL/COOP/ART/2019/2281',
    'Belagavi', 'Khanapur Road, Tilakwadi, Belagavi 590006', 'Vilas Kulkarni', '+91 831 2465 190',
    'office@belagaviskilled.coop.in', 95, 78, 92, 16, 410, 184500, 290000, 4.81, 1.2, 1.8, 97, 98
  ),
  (
    'soc-hub-tech', 'Hubballi Technical Workers & Technicians Cooperative', 'HUB/COOP/TECH/2021/7102',
    'Hubballi', 'Vidyanagar Central, Hubballi 580031', 'Girish Hiremath', '+91 836 2374 810',
    'info@hubballitech.coop.in', 120, 96, 118, 22, 530, 238500, 375000, 4.87, 0.9, 1.1, 98, 100
  ),
  (
    'soc-blr-plumb', 'Bengaluru Plumbers & Pipefitters Guild Cooperative', 'BLR/COOP/PLMB/2018/6641',
    'Bengaluru', 'Malleswaram 8th Cross, Bengaluru 560003', 'H. C. Chandrashekar', '+91 80 2334 5512',
    'contact@blrplumbers.coop.in', 130, 105, 128, 32, 610, 274500, 420000, 4.90, 0.7, 1.0, 98, 100
  ),
  (
    'soc-mys-build', 'Mysuru Building & Civil Artisans Cooperative', 'MYS/COOP/CIVIL/2019/4412',
    'Mysuru', 'Kuvempunagar Main Road, Mysuru 570023', 'P. Anand Kumar', '+91 821 2548 119',
    'support@mysurubuild.coop.in', 82, 66, 80, 14, 340, 153000, 240000, 4.79, 1.4, 2.0, 97, 96
  ),
  (
    'soc-blr-green', 'Bengaluru Green Hands & Horticulture Cooperative', 'BLR/COOP/HORT/2020/1187',
    'Bengaluru', 'Indiranagar 100ft Road, Bengaluru 560038', 'Meenakshi Sundaram', '+91 80 2521 8890',
    'info@blrgreenhands.coop.in', 65, 52, 64, 12, 290, 130500, 210000, 4.88, 0.6, 1.2, 98, 100
  ),
  (
    'soc-hub-trans', 'Hubballi-Dharwad Drivers Transit Cooperative', 'HUB/COOP/DRV/2019/3310',
    'Hubballi', 'Station Road, Hubballi 580020', 'Basavaraj Patil', '+91 836 2261 405',
    'help@hubballidrivers.coop.in', 90, 75, 89, 20, 440, 198000, 310000, 4.84, 1.0, 1.4, 99, 98
  ),
  (
    'soc-bel-civil', 'Belagavi Civil Masonry & Repair Society', 'BEL/COOP/CIVIL/2020/8012',
    'Belagavi', 'Camp Area, Belagavi 590001', 'Appasaheb Desai', '+91 831 2420 991',
    'contact@belagavicivil.coop.in', 78, 60, 76, 15, 320, 144000, 225000, 4.80, 1.3, 1.9, 97, 97
  ),
  (
    'soc-blr-sec', 'Bengaluru Allied Facility & Security Guards Cooperative', 'BLR/COOP/SEC/2018/9954',
    'Bengaluru', 'Electronic City Phase 1, Bengaluru 560100', 'Subedar Major (Retd) Ramachandran', '+91 80 2852 9012',
    'security@blrfacility.coop.in', 160, 135, 158, 35, 780, 351000, 560000, 4.90, 0.5, 0.9, 99, 100
  )
ON CONFLICT (id) DO NOTHING;

-- SEED TRAINING COURSES
INSERT INTO training_courses (
  id, title, category, duration_hours, modules_count, enrolled_workers,
  completion_rate_percent, level, validity_years, status
) VALUES
  (
    'crs-001', 'Customer Service Etiquette & Co-op Code of Conduct', 'Soft Skills',
    6, 4, 180, 94, 'Customer Etiquette', 2, 'Mandatory'
  ),
  (
    'crs-002', 'High Voltage Domestic Safety & Earth Resistance Protocol', 'Electrical Trade',
    12, 6, 110, 88, 'Level-3 Advanced Trade', 3, 'Mandatory'
  ),
  (
    'crs-003', 'Eco-Friendly Jet Wash & Green Refrigerant R32 Safety', 'HVAC Cooling',
    10, 5, 65, 92, 'Green Tech / Solar', 2, 'Recommended'
  ),
  (
    'crs-004', 'Red Cross First Responder & Medical Emergency Protocols', 'Healthcare & Caregiving',
    16, 8, 45, 96, 'Basic Safety', 2, 'Completed'
  )
ON CONFLICT (id) DO NOTHING;

ALTER TABLE cooperative_societies ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cooperative_societies_all" ON cooperative_societies FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "training_courses_all" ON training_courses FOR ALL USING (true) WITH CHECK (true);

-- 12. WORKFORCE REDISTRIBUTIONS TABLE (Stage 5C Federation Inter-Society Allocations)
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

ALTER TABLE workforce_redistributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workforce_redistributions_all" ON workforce_redistributions FOR ALL USING (true) WITH CHECK (true);


