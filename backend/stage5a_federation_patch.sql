-- Co-op Connect Stage 5A Non-Destructive Schema Patch
-- Federation Administration Persistence: Cooperative Societies & Training Courses
-- Run this in Supabase SQL Editor

-- 1. COOPERATIVE SOCIETIES TABLE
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

-- 2. TRAINING COURSES TABLE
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

-- 3. SEED COOPERATIVE SOCIETIES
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

-- 4. SEED TRAINING COURSES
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

-- 5. ROW LEVEL SECURITY (RLS)
ALTER TABLE cooperative_societies ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cooperative_societies_all" ON cooperative_societies FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "training_courses_all" ON training_courses FOR ALL USING (true) WITH CHECK (true);
