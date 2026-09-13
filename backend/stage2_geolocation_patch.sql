-- Co-op Connect Stage 2 Non-Destructive Schema Patch
-- Run this in Supabase SQL Editor

ALTER TABLE workers ADD COLUMN IF NOT EXISTS latitude NUMERIC DEFAULT 12.9716;
ALTER TABLE workers ADD COLUMN IF NOT EXISTS longitude NUMERIC DEFAULT 77.5946;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS customer_latitude NUMERIC;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS customer_longitude NUMERIC;

-- Update existing seeded workers with demo coordinates if null
UPDATE workers SET latitude = 12.9308, longitude = 77.5838 WHERE id = 'w1' AND (latitude IS NULL OR latitude = 12.9716);
UPDATE workers SET latitude = 12.9352, longitude = 77.6245 WHERE id = 'w2' AND (latitude IS NULL OR latitude = 12.9716);
UPDATE workers SET latitude = 12.9784, longitude = 77.6408 WHERE id = 'w3' AND (latitude IS NULL OR latitude = 12.9716);
