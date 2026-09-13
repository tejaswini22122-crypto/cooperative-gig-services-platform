// Co-op Connect — Phase 2 Backend & Supabase REST API Automated Test Suite
const http = require('http');

const BASE_URL = 'http://localhost:5000';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  console.log('==========================================================');
  console.log(' Co-op Connect: Phase 2 REST API Automated Test Suite');
  console.log('==========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, name, details) {
    if (condition) {
      console.log(`✅ PASS: ${name}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${name}`, details || '');
      failed++;
    }
  }

  try {
    // 1. Health Check
    console.log('[1/8] Testing Health Check & Supabase Connection...');
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.database?.connected, 'GET /api/health returns connected database', health.data);

    // 2. Services & Workers
    console.log('\n[2/8] Testing Reference Data (Services & Workers)...');
    const services = await request('/api/services');
    assert(services.status === 200 && services.data.count >= 4, `GET /api/services returned ${services.data.count} services`);

    const workers = await request('/api/workers');
    assert(workers.status === 200 && workers.data.count >= 3, `GET /api/workers returned ${workers.data.count} workers`);

    // 3. Create Booking
    console.log('\n[3/8] Testing POST /api/bookings (Create Customer Booking)...');
    const newBookingPayload = {
      customerId: 'c-test-101',
      customerName: 'Priya Sharma',
      customerPhone: '+91 98450 99999',
      customerAddress: 'Flat 301, Brigade Gateway, Malleshwaram, Bengaluru',
      city: 'Bengaluru',
      workerId: 'w1',
      workerName: 'Ramesh Kumar',
      serviceId: 'srv-plumber',
      serviceName: 'Plumber',
      subService: 'Tap Leakage & Pipeline Repair',
      bookingDate: 'Tomorrow, 29 Aug 2026',
      timeSlot: '11:00 AM - 12:30 PM',
      pricing: { baseLabour: 330, estimatedHours: 1.5, materialEstimated: 80, total: 425 },
      paymentMethod: 'UPI'
    };
    const createRes = await request('/api/bookings', { method: 'POST', body: newBookingPayload });
    assert(createRes.status === 201 && createRes.data.booking?.id, `POST /api/bookings created booking ${createRes.data.booking?.bookingCode}`, createRes.data);

    const testBookingId = createRes.data.booking?.id;
    const testOtp = createRes.data.booking?.otp;

    // 4. Status Progression
    console.log('\n[4/8] Testing PATCH /api/bookings/:id/status (Worker Status Progression)...');
    const assignRes = await request(`/api/bookings/${testBookingId}/status`, {
      method: 'PATCH',
      body: { status: 'assigned' }
    });
    assert(assignRes.status === 200 && assignRes.data.booking?.status === 'assigned', 'Status transitioned to "assigned"');

    const wayRes = await request(`/api/bookings/${testBookingId}/status`, {
      method: 'PATCH',
      body: { status: 'on_the_way' }
    });
    assert(wayRes.status === 200 && wayRes.data.booking?.status === 'on_the_way', 'Status transitioned to "on_the_way"');

    const arriveRes = await request(`/api/bookings/${testBookingId}/status`, {
      method: 'PATCH',
      body: { status: 'arrived' }
    });
    assert(arriveRes.status === 200 && arriveRes.data.booking?.status === 'arrived', 'Status transitioned to "arrived"');

    // 5. OTP Verification
    console.log('\n[5/8] Testing POST /api/bookings/:id/verify-otp (Safe-Start OTP Validation)...');
    const otpRes = await request(`/api/bookings/${testBookingId}/verify-otp`, {
      method: 'POST',
      body: { otp: testOtp }
    });
    assert(otpRes.status === 200 && otpRes.data.valid && otpRes.data.booking?.status === 'service_started', 'OTP verified and status moved to "service_started"');

    // 6. Photo Evidence Upload
    console.log('\n[6/8] Testing Photo Evidence (Before/After Photo Storage)...');
    const samplePhotoData = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP...';
    const photoUploadRes = await request(`/api/bookings/${testBookingId}/photos`, {
      method: 'POST',
      body: {
        photoType: 'before_photo',
        imageData: samplePhotoData,
        fileName: 'site_diagnostic_leak.jpg',
        uploaderRole: 'worker'
      }
    });
    assert(photoUploadRes.status === 201 && photoUploadRes.data.photo?.id, 'POST /api/bookings/:id/photos saved photo in Supabase');

    const getPhotosRes = await request(`/api/bookings/${testBookingId}/photos`);
    assert(getPhotosRes.status === 200 && getPhotosRes.data.photos.length >= 1, `GET /api/bookings/:id/photos returned ${getPhotosRes.data.photos.length} photo(s)`);

    // 7. Payment Recording (Demo Mode)
    console.log('\n[7/8] Testing POST /api/bookings/:id/payment (Settlement & Demo Gateway)...');
    const payRes = await request(`/api/bookings/${testBookingId}/payment`, {
      method: 'POST',
      body: {
        amount: 425,
        method: 'UPI',
        isSimulated: true
      }
    });
    assert(payRes.status === 200 && payRes.data.txnId && payRes.data.booking?.paymentStatus === 'paid_online', `Payment recorded with TXN ID: ${payRes.data.txnId}`);

    // 8. Rating Submission
    console.log('\n[8/8] Testing POST /api/bookings/:id/rating (5-Star Rating & Review)...');
    const rateRes = await request(`/api/bookings/${testBookingId}/rating`, {
      method: 'POST',
      body: {
        stars: 5,
        feedback: 'Excellent work by Ramesh! Fixed the concealed leakage in under an hour.',
        tags: ['Punctual & Courteous', 'Transparent Pricing'],
        tipAmount: 30
      }
    });
    assert(rateRes.status === 200 && rateRes.data.rating?.stars === 5, 'Rating 5 stars recorded in Supabase ratings table');

    // 9. Register Worker (Society Admin)
    console.log('\n[9/10] Testing POST /api/workers (Admin Register New Worker)...');
    const newWorkerRes = await request('/api/workers', {
      method: 'POST',
      body: {
        name: 'Kavitha Murthy',
        nameHi: 'कविता मूर्ति',
        nameKn: 'ಕವಿತಾ ಮೂರ್ತಿ',
        phone: '+91 98860 11990',
        gender: 'female',
        city: 'Bengaluru',
        primarySkill: 'Electrician',
        experienceYears: 4,
        baseRatePerHour: 240
      }
    });
    assert(newWorkerRes.status === 201 && newWorkerRes.data.worker?.name === 'Kavitha Murthy', 'POST /api/workers registered new worker in Supabase');

    // 10. Update Service Rate (Society Admin)
    console.log('\n[10/10] Testing PATCH /api/services/:id/rate (Admin Tariff Adjustment)...');
    const rateUpdateRes = await request('/api/services/srv-electrician/rate', {
      method: 'PATCH',
      body: {
        basePrice: 260
      }
    });
    assert(rateUpdateRes.status === 200 && rateUpdateRes.data.service?.basePrice === 260, 'PATCH /api/services/:id/rate updated base tariff in Supabase');

    // Reset service rate back to original 250 for clean idempotency
    await request('/api/services/srv-electrician/rate', {
      method: 'PATCH',
      body: { basePrice: 250 }
    });

    // 11. Worker Availability Toggle
    console.log('\n[11/11] Testing PATCH /api/workers/:id/availability (Worker Duty Toggle)...');
    const availOffRes = await request('/api/workers/w1/availability', {
      method: 'PATCH',
      body: { isAvailable: false }
    });
    assert(availOffRes.status === 200 && availOffRes.data.worker?.isAvailable === false, 'PATCH /api/workers/w1/availability set duty status to false');

    // Restore w1 back to available
    const availOnRes = await request('/api/workers/w1/availability', {
      method: 'PATCH',
      body: { isAvailable: true }
    });
    // 12. Welfare Claims
    console.log('\n[12/13] Testing Welfare Claims (GET & PATCH /api/welfare/claims)...');
    const claimsRes = await request('/api/welfare/claims');
    assert(claimsRes.status === 200 && claimsRes.data.count >= 5, `GET /api/welfare/claims returned ${claimsRes.data.count} claims`);

    const approveClaimRes = await request('/api/welfare/claims/clm-004', {
      method: 'PATCH',
      body: {
        status: 'Approved & Disbursed',
        approvedAmount: 20000,
        notes: '0% interest emergency working capital advance approved by Welfare Officer'
      }
    });
    assert(approveClaimRes.status === 200 && approveClaimRes.data.claim?.status === 'Approved & Disbursed', 'PATCH /api/welfare/claims/clm-004 approved claim');

    // 13. Grievances
    console.log('\n[13/13] Testing Grievances (GET & PATCH /api/welfare/grievances)...');
    const grvRes = await request('/api/welfare/grievances');
    assert(grvRes.status === 200 && grvRes.data.count >= 3, `GET /api/welfare/grievances returned ${grvRes.data.count} grievances`);
    const resolveGrvRes = await request('/api/welfare/grievances/grv-003', {
      method: 'PATCH',
      body: {
        status: 'resolved',
        resolutionNote: 'Replacement seal dispatched and installed under cooperative warranty.'
      }
    });
    assert(resolveGrvRes.status === 200 && resolveGrvRes.data.grievance?.status === 'resolved', 'PATCH /api/welfare/grievances/grv-003 marked as resolved');

    // 14. Institutional Work Orders
    console.log('\n[14/14] Testing Institutional Work Orders (GET & POST /api/institutional/orders)...');
    const instGetRes = await request('/api/institutional/orders');
    assert(instGetRes.status === 200 && instGetRes.data.count >= 5, `GET /api/institutional/orders returned ${instGetRes.data.count} orders`);

    const newInstOrderPayload = {
      institutionId: 'inst-greenfield',
      institutionName: 'Greenfield Apartment Association',
      facilityType: 'Apartment Complex',
      city: 'Bengaluru',
      locationAddress: 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
      serviceCategory: 'Electrical Utility',
      title: 'Transformer Substation Phase Load Calibration',
      description: 'Comprehensive annual thermographic audit and load testing for DG backup sets.',
      contractType: 'Bulk One-Time',
      assignedSocietyId: 'soc-blr-elec',
      assignedSocietyName: 'Bengaluru Electrical Labour Cooperative Society',
      assignedWorkerCount: 3,
      slaResponseTimeHours: 4,
      status: 'In Progress',
      billingAmount: 22000,
      startDate: '14 Sep 2026',
      nextScheduledDate: '15 Sep 2026'
    };

    const instPostRes = await request('/api/institutional/orders', {
      method: 'POST',
      body: newInstOrderPayload
    });
    assert(instPostRes.status === 201 && instPostRes.data.order?.workOrderCode, `POST /api/institutional/orders created order ${instPostRes.data.order?.workOrderCode}`);
  } catch (err) {
    console.error('Fatal test error:', err.message);
    failed++;
  }

  console.log('\n==========================================================');
  console.log(` RESULTS: ${passed} Passed, ${failed} Failed`);
  console.log('==========================================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
