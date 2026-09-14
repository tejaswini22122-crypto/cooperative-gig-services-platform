-- =========================================================================
-- Co-op Connect Stage 5B Schema Patch: Worker Profiling & Verification
-- =========================================================================

-- 1. ADD VERIFICATION STATUS COLUMN IF NOT PRESENT
ALTER TABLE workers ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'Verified';

-- 2. UPDATE EXISTING RECORDS TO DEFAULT VERIFIED STATUS
UPDATE workers SET verification_status = 'Verified' WHERE verification_status IS NULL;

-- 3. ENSURE CERTIFICATIONS AND SKILLS COLUMNS ARE CONFIGURED
COMMENT ON COLUMN workers.skills IS 'JSONB array of worker trade skills and specializations';
COMMENT ON COLUMN workers.certifications IS 'JSONB array of worker certification credentials';
COMMENT ON COLUMN workers.verification_status IS 'Worker verification lifecycle: Pending, Verified, or Rejected';
