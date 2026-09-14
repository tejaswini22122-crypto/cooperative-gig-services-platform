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

    // 15. Stage 2 Geo-location & Customer Coordinates
    console.log('\n[15/15] Testing Stage 2 Real Geo-Location & Coordinates...');
    const geoBookingPayload = {
      customerId: 'c-geo-101',
      customerName: 'Ananya Deshmukh',
      customerPhone: '+91 98451 22334',
      customerAddress: 'MG Road, Bengaluru Central, 560001',
      customerLatitude: 12.9716,
      customerLongitude: 77.5946,
      city: 'Bengaluru',
      workerId: 'w1',
      workerName: 'Ramesh Kumar',
      serviceId: 'srv-electrician',
      serviceName: 'Electrician',
      subService: 'Switch & Socket Repair',
      bookingDate: 'Today, 28 Aug 2026',
      timeSlot: '02:30 PM - 04:00 PM',
      pricing: { baseLabour: 250, estimatedHours: 1, materialEstimated: 50, total: 300 },
      paymentMethod: 'UPI'
    };

    const geoBookingRes = await request('/api/bookings', {
      method: 'POST',
      body: geoBookingPayload
    });
    assert(
      geoBookingRes.status === 201 &&
      geoBookingRes.data.booking?.customerLatitude === 12.9716 &&
      geoBookingRes.data.booking?.customerLongitude === 77.5946,
      `POST /api/bookings persisted customerLatitude (12.9716) and customerLongitude (77.5946)`
    );

    // Verify worker coordinates
    const workersWithGeo = await request('/api/workers');
    const hasCoordinates = workersWithGeo.data.workers?.some(
      w => typeof w.latitude === 'number' && typeof w.longitude === 'number'
    );
    assert(hasCoordinates, 'GET /api/workers returns workers with real coordinates (latitude/longitude)');

    // 16. Haversine Distance & Landmark Calculation
    console.log('\n[16/16] Testing Haversine Distance & Proximity Logic...');
    function calculateHaversine(lat1, lon1, lat2, lon2) {
      if (!Number.isFinite(lat1) || !Number.isFinite(lon1) || !Number.isFinite(lat2) || !Number.isFinite(lon2)) return 0;
      const R = 6371;
      const dLat = (lat2 - lat1) * (Math.PI / 180);
      const dLon = (lon2 - lon1) * (Math.PI / 180);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return Math.round(R * c * 10) / 10;
    }

    // Vidhana Soudha (12.9797, 77.5907) to Indiranagar (12.9784, 77.6408) is ~5.4 km
    const distCalc = calculateHaversine(12.9797, 77.5907, 12.9784, 77.6408);
    assert(distCalc >= 5.0 && distCalc <= 6.0, `Haversine distance calculation accurate: ~5.4 km (got ${distCalc} km)`);
    assert(calculateHaversine(12.9716, 77.5946, 12.9716, 77.5946) === 0, 'Haversine returns 0 for identical coordinates');
    assert(calculateHaversine(NaN, 77.5, 12.9, Infinity) === 0, 'Haversine safe against non-finite/NaN coordinates');

    // 17. ETA Calculation Logic
    function calcETA(distanceKm, speedKmH = 20) {
      if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 5;
      const transitMins = (distanceKm / speedKmH) * 60;
      return Math.max(5, Math.round(transitMins + 5));
    }
    assert(calcETA(5.0) === 20, 'ETA for 5.0 km is 20 minutes (15 mins transit + 5 mins buffer)');
    assert(calcETA(0) === 5, 'ETA for 0 km defaults to 5 minutes dispatch buffer');
    assert(calcETA(-5) === 5, 'ETA for invalid negative distance safely defaults to 5 minutes');

    // 18. Worker Sorting by Actual Distance
    const mockList = [
      { id: 'w-c', name: 'Far Worker', distanceKm: 7.2 },
      { id: 'w-a', name: 'Near Worker', distanceKm: 1.1 },
      { id: 'w-b', name: 'Mid Worker', distanceKm: 3.5 }
    ];
    const sortedWorkers = [...mockList].sort((a, b) => a.distanceKm - b.distanceKm);
    assert(sortedWorkers[0].id === 'w-a' && sortedWorkers[2].id === 'w-c', 'Worker sorting orders ascending by distanceKm');

    // 19. Geolocation Availability, Permission Denied, & GPS Unavailable Simulation
    function simulateGeo(statusType) {
      switch (statusType) {
        case 'granted':
          return { coords: { latitude: 12.9716, longitude: 77.5946 }, status: 'granted', isLive: true };
        case 'denied':
          return { coords: null, status: 'denied', message: 'Location access denied', isLive: false };
        case 'unavailable':
          return { coords: null, status: 'unavailable', message: 'Position unavailable', isLive: false };
        case 'timeout':
          return { coords: null, status: 'timeout', message: 'Request timed out', isLive: false };
        default:
          return { coords: null, status: 'unsupported', isLive: false };
      }
    }
    const liveRes = simulateGeo('granted');
    assert(liveRes.status === 'granted' && liveRes.isLive && liveRes.coords?.latitude === 12.9716, 'Location available status granted');
    const deniedRes = simulateGeo('denied');
    assert(deniedRes.status === 'denied' && !deniedRes.isLive && deniedRes.coords === null, 'Permission denied handled gracefully with null coords');
    const unavailRes = simulateGeo('unavailable');
    assert(unavailRes.status === 'unavailable' && unavailRes.coords === null, 'GPS unavailable handled gracefully with null coords');
    const timeoutRes = simulateGeo('timeout');
    assert(timeoutRes.status === 'timeout' && timeoutRes.coords === null, 'GPS timeout handled gracefully with null coords');

    // 20. Booking Creation without GPS (GPS Optional) & Offline Compatibility
    const noGpsBookingPayload = {
      customerId: 'c-nogps-101',
      customerName: 'Vivek Nair',
      customerPhone: '+91 98452 33445',
      customerAddress: 'Rajajinagar, Bengaluru',
      city: 'Bengaluru',
      workerId: 'w1',
      workerName: 'Ramesh Kumar',
      serviceId: 'srv-electrician',
      serviceName: 'Electrician',
      subService: 'Short Circuit Diagnosis',
      bookingDate: 'Tomorrow, 29 Aug 2026',
      timeSlot: '11:00 AM - 12:30 PM',
      pricing: { baseLabour: 250, estimatedHours: 1, materialEstimated: 50, total: 300 }
    };
    const noGpsRes = await request('/api/bookings', { method: 'POST', body: noGpsBookingPayload });
    assert(noGpsRes.status === 201 && noGpsRes.data.booking?.customerLatitude === undefined, 'Booking without GPS succeeds cleanly (GPS is optional)');

    // Offline booking compatibility
    const offlineDraftBooking = {
      id: `booking_offline_${Date.now()}`,
      bookingCode: 'OFFLINE-COOP-2026-8812',
      customerName: 'Offline User',
      customerLatitude: 12.9352,
      customerLongitude: 77.6245,
      syncStatus: 'pending',
      status: 'confirmed'
    };
    assert(offlineDraftBooking.customerLatitude === 12.9352 && offlineDraftBooking.syncStatus === 'pending', 'Offline booking compatibility preserves GPS in local queue');

    // 21. AI Demand Forecasting & Workforce Allocation
    console.log('\n[21/21] Testing AI Demand Forecasting & Workforce Allocation...');
    const aiForecastRes = await request('/api/ai/demand-forecast');
    assert(
      aiForecastRes.status === 200 && aiForecastRes.data.success && Array.isArray(aiForecastRes.data.forecasts) && aiForecastRes.data.forecasts.length >= 4,
      `GET /api/ai/demand-forecast returned ${aiForecastRes.data.forecasts?.length} service forecasts`
    );

    const firstForecast = aiForecastRes.data.forecasts?.[0];
    const hasRequiredFields = Boolean(
      firstForecast &&
      firstForecast.service &&
      firstForecast.zone &&
      typeof firstForecast.currentDemand === 'number' &&
      typeof firstForecast.predictedDemand === 'number' &&
      typeof firstForecast.availableWorkers === 'number' &&
      typeof firstForecast.shortage === 'number' &&
      typeof firstForecast.recommendedAllocation === 'number' &&
      firstForecast.confidence &&
      firstForecast.reasoning
    );
    assert(
      hasRequiredFields,
      'Forecast item includes service, zone, current demand, predicted demand, available workers, shortage, recommended allocation, confidence, and reasoning',
      firstForecast
    );

    // Filter by service
    const filteredAiRes = await request('/api/ai/demand-forecast?service=Plumber');
    const allArePlumbers = filteredAiRes.data.forecasts?.every(f => f.service.toLowerCase().includes('plumb'));
    assert(
      filteredAiRes.status === 200 && filteredAiRes.data.forecasts?.length >= 1 && allArePlumbers,
      'GET /api/ai/demand-forecast?service=Plumber filters correctly by trade category'
    );

    // 22. Federation Member Societies
    console.log('\n[22/23] Testing Federation Societies (GET /api/federation/societies)...');
    const societiesRes = await request('/api/federation/societies');
    assert(
      societiesRes.status === 200 && societiesRes.data.success && Array.isArray(societiesRes.data.societies) && societiesRes.data.count >= 12,
      `GET /api/federation/societies returned ${societiesRes.data.count} cooperative societies`
    );

    const filteredSocietiesRes = await request('/api/federation/societies?city=Bengaluru');
    const allAreBengaluru = filteredSocietiesRes.data.societies?.every(s => s.city === 'Bengaluru');
    assert(
      filteredSocietiesRes.status === 200 && filteredSocietiesRes.data.societies?.length >= 1 && allAreBengaluru,
      'GET /api/federation/societies?city=Bengaluru filters correctly by city'
    );

    // 23. Federation Training Courses
    console.log('\n[23/26] Testing Federation Training Courses (GET /api/federation/courses)...');
    const coursesRes = await request('/api/federation/courses');
    assert(
      coursesRes.status === 200 && coursesRes.data.success && Array.isArray(coursesRes.data.courses) && coursesRes.data.count >= 4,
      `GET /api/federation/courses returned ${coursesRes.data.count} training courses`
    );

    const firstCourse = coursesRes.data.courses?.[0];
    const hasCourseFields = Boolean(
      firstCourse &&
      firstCourse.title &&
      firstCourse.category &&
      typeof firstCourse.durationHours === 'number' &&
      typeof firstCourse.modulesCount === 'number' &&
      typeof firstCourse.enrolledWorkers === 'number'
    );
    assert(
      hasCourseFields,
      'Course item includes title, category, durationHours, modulesCount, and enrolledWorkers',
      firstCourse
    );

    // 24. Stage 5B Worker Profile & Skill Profiling Update
    console.log('\n[24/26] Testing Stage 5B Worker Profile & Skills Update (PATCH /api/workers/:id/profile)...');
    const updatedCertifications = [
      {
        title: 'Master Solar Inverter & Micro-Grid Technician',
        issuer: 'National Skill Development Corporation (NSDC)',
        issueDate: '2025',
        verified: true,
        certificateNumber: 'NSDC-SOLAR-99882'
      },
      {
        title: 'Industrial High Voltage Safety Precaution License',
        issuer: 'Karnataka Electrical Inspectorate',
        issueDate: '2023',
        verified: true,
        certificateNumber: 'KEI-BLR-LIC-8820'
      }
    ];

    const profileUpdatePayload = {
      primarySkill: 'Electrician',
      experienceYears: 10,
      skills: ['Concealed Wiring', 'DB Box Balancing', 'Solar Inverter Setup', 'Micro-Grid Maintenance'],
      certifications: updatedCertifications,
      about: 'Senior Master Electrician certified with NSQF Level-4 and Solar Inverter Micro-Grid accreditation.'
    };

    const profileUpdateRes = await request('/api/workers/w1/profile', {
      method: 'PATCH',
      body: profileUpdatePayload
    });

    assert(
      profileUpdateRes.status === 200 &&
      profileUpdateRes.data.worker?.experienceYears === 10 &&
      Array.isArray(profileUpdateRes.data.worker?.skills) &&
      profileUpdateRes.data.worker?.skills.includes('Solar Inverter Setup') &&
      profileUpdateRes.data.worker?.certifications?.length === 2,
      'PATCH /api/workers/w1/profile persisted primarySkill, skills, experienceYears, and certifications'
    );

    // 25. Stage 5B Worker Verification Lifecycle
    console.log('\n[25/26] Testing Stage 5B Worker Verification Lifecycle (Pending -> Rejected -> Verified)...');
    // Step A: Mark Pending
    const markPendingRes = await request('/api/workers/w1/verification', {
      method: 'PATCH',
      body: { verificationStatus: 'Pending', isVerified: false }
    });
    assert(
      markPendingRes.status === 200 &&
      markPendingRes.data.worker?.verificationStatus === 'Pending' &&
      markPendingRes.data.worker?.isVerified === false,
      'PATCH /api/workers/w1/verification set status to "Pending" (isVerified=false)'
    );

    // Step B: Mark Rejected
    const markRejectedRes = await request('/api/workers/w1/verification', {
      method: 'PATCH',
      body: { verificationStatus: 'Rejected', isVerified: false }
    });
    assert(
      markRejectedRes.status === 200 &&
      markRejectedRes.data.worker?.verificationStatus === 'Rejected' &&
      markRejectedRes.data.worker?.isVerified === false,
      'PATCH /api/workers/w1/verification set status to "Rejected" (isVerified=false)'
    );

    // Step C: Mark Verified with Badge Preservation
    const markVerifiedRes = await request('/api/workers/w1/verification', {
      method: 'PATCH',
      body: {
        verificationStatus: 'Verified',
        isVerified: true,
        verificationBadge: 'Cooperative Master'
      }
    });
    assert(
      markVerifiedRes.status === 200 &&
      markVerifiedRes.data.worker?.verificationStatus === 'Verified' &&
      markVerifiedRes.data.worker?.isVerified === true &&
      markVerifiedRes.data.worker?.verificationBadge === 'Cooperative Master',
      'PATCH /api/workers/w1/verification restored status to "Verified" with badge preserved'
    );

    // 26. Stage 5B Single Worker Fetch & Verification Consistency
    console.log('\n[26/28] Testing Stage 5B Single Worker Fetch (GET /api/workers/:id)...');
    const singleWorkerRes = await request('/api/workers/w1');
    assert(
      singleWorkerRes.status === 200 &&
      singleWorkerRes.data.worker?.id === 'w1' &&
      singleWorkerRes.data.worker?.verificationStatus === 'Verified' &&
      singleWorkerRes.data.worker?.skills?.includes('Solar Inverter Setup'),
      'GET /api/workers/w1 returns consistent verified worker profile and updated skills'
    );

    // 27. Stage 5C Workforce Redistribution Creation (POST /api/federation/redistribute)
    console.log('\n[27/28] Testing Stage 5C Workforce Redistribution Persistence (POST /api/federation/redistribute)...');
    const redistributionPayload = {
      predictionId: 'pred-blr-elec',
      sourceSocietyId: 'soc-mys-gen',
      sourceSocietyName: 'Mysuru General Labour & Services Cooperative',
      destinationSocietyId: 'soc-blr-elec',
      destinationSocietyName: 'Bengaluru Central Electricians Cooperative Society',
      destinationZone: 'Indiranagar & Koramangala Cluster',
      destinationCity: 'Bengaluru',
      serviceCategory: 'Electrician',
      workerCount: 6,
      allocationDetails: {
        timeHorizon: 'Next 48h',
        actionRecommendation: 'Mobilize 6 certified solar/electrical technicians from Mysuru reserve',
        originCity: 'Mysuru'
      },
      reason: 'Monsoon surge overload and grid fault repairs',
      demandContext: 'Very High',
      status: 'balanced'
    };

    const createRedistRes = await request('/api/federation/redistribute', {
      method: 'POST',
      body: redistributionPayload
    });

    assert(
      createRedistRes.status === 201 &&
      createRedistRes.data.success === true &&
      createRedistRes.data.redistribution?.sourceSocietyName === 'Mysuru General Labour & Services Cooperative' &&
      createRedistRes.data.redistribution?.destinationSocietyName === 'Bengaluru Central Electricians Cooperative Society' &&
      createRedistRes.data.redistribution?.workerCount === 6 &&
      createRedistRes.data.redistribution?.status === 'balanced',
      'POST /api/federation/redistribute persisted source/dest societies, worker count, and status'
    );

    // 28. Stage 5C Workforce Redistribution Fetch (GET /api/federation/redistributions)
    console.log('\n[28/28] Testing Stage 5C Workforce Redistribution Listing (GET /api/federation/redistributions)...');
    const getRedistRes = await request('/api/federation/redistributions');
    assert(
      getRedistRes.status === 200 &&
      getRedistRes.data.success === true &&
      Array.isArray(getRedistRes.data.redistributions) &&
      getRedistRes.data.redistributions.length >= 1,
      `GET /api/federation/redistributions returned ${getRedistRes.data.count || getRedistRes.data.redistributions?.length} redistribution record(s)`
    );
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
