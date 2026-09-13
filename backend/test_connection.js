// Co-op Connect — Supabase Connection Diagnostic Tool
const { testConnection, isConfigured, SUPABASE_URL } = require('./supabaseClient');

async function runDiagnostic() {
  console.log('====================================================');
  console.log(' Co-op Connect: Supabase Connection Verification');
  console.log('====================================================');

  if (!isConfigured) {
    console.log('\n❌ STATUS: Credentials Missing in backend/.env');
    console.log('\n👉 Next steps for you (Easy 3-step setup):');
    console.log(' 1. Go to https://supabase.com and open/create your project.');
    console.log(' 2. Go to Project Settings -> API.');
    console.log(' 3. Copy your "Project URL" and "anon" / "service_role" API Key.');
    console.log(' 4. Open backend/.env and paste:');
    console.log('    SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co');
    console.log('    SUPABASE_KEY=your_key_here');
    console.log(' 5. Run backend/supabase_schema.sql in your Supabase SQL Editor.');
    console.log('\n====================================================\n');
    return;
  }

  console.log(`\nTesting connection to: ${SUPABASE_URL}...`);
  const result = await testConnection();

  if (result.connected) {
    console.log('\n✅ STATUS: Successfully Connected to Supabase!');
    console.log('ℹ️ Message:', result.message);
    if (result.sampleData) {
      console.log('📦 Sample Data Retrieved:', JSON.stringify(result.sampleData));
    }
    console.log('\n🎉 Phase 1 is 100% complete and ready for Phase 2 API integration!');
  } else {
    console.log('\n⚠️ STATUS: Connection Attempt Incomplete');
    console.log('ℹ️ Reason:', result.message);
    if (result.status === 'QUERY_ERROR') {
      console.log('\n💡 Tip: You connected to Supabase, but the tables do not exist yet.');
      console.log('   Open Supabase Dashboard -> SQL Editor -> New Query -> Paste backend/supabase_schema.sql -> Click "Run".');
    }
  }
  console.log('====================================================\n');
}

runDiagnostic();
