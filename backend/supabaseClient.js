// Co-op Connect Backend — Supabase Client Module
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL ? process.env.SUPABASE_URL.trim() : '';
const SUPABASE_KEY = process.env.SUPABASE_KEY ? process.env.SUPABASE_KEY.trim() : '';

const isConfigured = Boolean(
  SUPABASE_URL && 
  SUPABASE_KEY && 
  !SUPABASE_URL.includes('your-project-id') &&
  !SUPABASE_KEY.includes('your-supabase')
);

let supabase = null;

if (isConfigured) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      }
    });
  } catch (err) {
    console.error('[Supabase] Failed to initialize client:', err.message);
  }
}

/**
 * Diagnostic helper to test the live connection to Supabase
 */
async function testConnection() {
  if (!isConfigured || !supabase) {
    return {
      connected: false,
      status: 'MISSING_CREDENTIALS',
      message: 'Supabase credentials are not yet configured in backend/.env. Please add SUPABASE_URL and SUPABASE_KEY.'
    };
  }

  try {
    // Attempt a lightweight read to verify credentials & table accessibility
    const { data, error } = await supabase
      .from('services')
      .select('id, name')
      .limit(1);

    if (error) {
      return {
        connected: false,
        status: 'QUERY_ERROR',
        message: `Connected to Supabase URL, but query returned an error: ${error.message} (Code: ${error.code}). Ensure you ran backend/supabase_schema.sql in the Supabase SQL Editor.`,
        error
      };
    }

    return {
      connected: true,
      status: 'CONNECTED',
      message: `Successfully connected to Supabase project! Found ${data.length > 0 ? 'seeded services' : 'table ready (0 rows)'}.`,
      sampleData: data
    };
  } catch (err) {
    return {
      connected: false,
      status: 'NETWORK_ERROR',
      message: `Network failure connecting to ${SUPABASE_URL}: ${err.message}`,
      error: err
    };
  }
}

module.exports = {
  supabase,
  isConfigured,
  testConnection,
  SUPABASE_URL,
};
