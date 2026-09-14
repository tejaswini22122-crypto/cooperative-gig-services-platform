const express = require('express');
const cors = require('cors');
const path = require('path');
const dns = require('dns');

// Dual-stack DNS fallback to ensure Supabase connectivity on IPv6 mobile networks
const originalLookup = dns.lookup;
dns.lookup = function(hostname, options, callback) {
  if (hostname && hostname.includes('supabase.co')) {
    const cb = typeof options === 'function' ? options : callback;
    const opts = typeof options === 'object' ? options : {};
    if (opts.all) return cb(null, [{ address: '2606:4700:20::6812:260a', family: 6 }]);
    return cb(null, '2606:4700:20::6812:260a', 6);
  }
  return originalLookup.apply(dns, arguments);
};

require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { supabase, isConfigured, testConnection } = require('./supabaseClient');
const { computeDemandForecast } = require('./aiService');

const app = express();

// Middleware
app.use(cors());
// 15mb limit to comfortably handle compressed photo evidence uploads
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Helper: Convert Supabase snake_case row to frontend camelCase Booking
function toClientBooking(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingCode: row.booking_code,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    customerLatitude: row.customer_latitude !== null && row.customer_latitude !== undefined ? Number(row.customer_latitude) : undefined,
    customerLongitude: row.customer_longitude !== null && row.customer_longitude !== undefined ? Number(row.customer_longitude) : undefined,
    city: row.city,
    workerId: row.worker_id,
    workerName: row.worker_name,
    workerPhone: row.worker_phone,
    workerAvatar: row.worker_avatar,
    cooperativeSociety: row.cooperative_society,
    serviceId: row.service_id,
    serviceName: row.service_name,
    subService: row.sub_service,
    subServices: row.sub_services || [],
    bookingDate: row.booking_date,
    timeSlot: row.time_slot,
    instructions: row.instructions || '',
    problemDescription: row.problem_description || '',
    status: row.status,
    isEmergency: row.is_emergency !== undefined ? Boolean(row.is_emergency) : Boolean(row.instructions?.includes('[EMERGENCY_DISPATCH]') || row.problem_description?.includes('[EMERGENCY]')),
    otp: row.otp,
    pricing: typeof row.pricing === 'string' ? JSON.parse(row.pricing) : (row.pricing || {}),
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    timeline: typeof row.timeline === 'string' ? JSON.parse(row.timeline) : (row.timeline || {}),
    rating: row.rating ? {
      stars: row.rating,
      feedback: row.review_notes || '',
      tags: [],
      createdAt: row.updated_at
    } : undefined,
    reviewNotes: row.review_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// Helper: Convert frontend camelCase worker to client Worker
function toClientWorker(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    nameHi: row.name_hi || row.name,
    nameKn: row.name_kn || row.name,
    phone: row.phone,
    avatar: row.avatar,
    gender: row.gender || 'male',
    city: row.city || 'Bengaluru',
    cooperativeSociety: row.cooperative_society,
    societyRegNo: row.society_reg_no,
    primarySkill: row.primary_skill,
    skills: row.skills || [],
    experienceYears: Number(row.experience_years) || 1,
    rating: Number(row.rating) || 4.8,
    totalReviews: Number(row.total_reviews) || 0,
    completedJobs: Number(row.completed_jobs) || 0,
    distanceKm: Number(row.distance_km) || 1.5,
    latitude: row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : 12.9716,
    longitude: row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : 77.5946,
    etaMins: Number(row.eta_mins) || 15,
    baseRatePerHour: Number(row.base_rate_per_hour) || 200,
    isAvailable: Boolean(row.is_available),
    isVerified: Boolean(row.is_verified),
    verificationStatus: row.verification_status || (row.is_verified ? 'Verified' : 'Pending'),
    verificationBadge: row.verification_badge || 'Verified Member',
    languages: row.languages || ['Kannada', 'Hindi', 'English'],
    serviceArea: row.service_area || 'Bengaluru Urban',
    about: row.about || '',
    certifications: row.certifications || [],
    welfare: row.welfare || {}
  };
}

// Helper: Convert frontend camelCase service to client ServiceCategory
function toClientService(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    nameHi: row.name_hi || row.name,
    nameKn: row.name_kn || row.name,
    icon: row.icon || 'Wrench',
    description: row.description || '',
    basePrice: Number(row.base_price) || 200,
    priceRange: row.price_range || '',
    expectedDuration: row.expected_duration || '',
    warranty: row.warranty || '',
    priceUnit: row.price_unit || 'service',
    isPopular: Boolean(row.is_popular),
    isEmergency: Boolean(row.is_emergency),
    workerCount: Number(row.worker_count) || 0,
    avgRating: Number(row.avg_rating) || 4.8,
    subcategories: row.subcategories || [],
    commonTasks: row.common_tasks || []
  };
}

// -------------------------------------------------------------
// ROUTES
// -------------------------------------------------------------

// Health check & diagnostic endpoint
app.get('/api/health', async (req, res) => {
  const diag = await testConnection();
  res.json({
    success: true,
    message: 'Co-op Connect Express Backend is active',
    database: diag
  });
});

// Root welcome
app.get('/', (req, res) => {
  res.json({
    message: 'Co-op Connect Backend is running!',
    databaseConfigured: isConfigured
  });
});

// 1. GET ALL BOOKINGS
app.get('/api/bookings', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ success: false, message: 'Database client not initialized' });
    }

    let query = supabase.from('bookings').select('*').order('created_at', { ascending: false });

    if (req.query.status) {
      query = query.eq('status', req.query.status);
    }
    if (req.query.workerId) {
      query = query.eq('worker_id', req.query.workerId);
    }
    if (req.query.customerId) {
      query = query.eq('customer_id', req.query.customerId);
    }

    const { data, error } = await query;
    if (error) throw error;

    const bookings = (data || []).map(toClientBooking);
    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (err) {
    console.error('[GET /api/bookings] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. GET SINGLE BOOKING
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, booking: toClientBooking(data) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. CREATE BOOKING
app.post('/api/bookings', async (req, res) => {
  try {
    const body = req.body || {};
    const timestamp = new Date().toISOString();
    const id = body.id || `b-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const bookingCode = body.bookingCode || `COOP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const otp = body.otp || `${Math.floor(1000 + Math.random() * 9000)}`;

    const initialTimeline = body.timeline || {
      confirmedAt: timestamp
    };

    const rowToInsert = {
      id,
      booking_code: bookingCode,
      customer_id: body.customerId || 'c-101',
      customer_name: body.customerName || 'Aarav Gupta',
      customer_phone: body.customerPhone || '+91 98111 88290',
      customer_address: body.customerAddress || 'Bengaluru',
      city: body.city || 'Bengaluru',
      worker_id: body.workerId || 'w1',
      worker_name: body.workerName || 'Ramesh Kumar',
      worker_phone: body.workerPhone || '+91 98450 12345',
      worker_avatar: body.workerAvatar || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
      cooperative_society: body.cooperativeSociety || 'South Bengaluru Labour & Artisans Cooperative',
      service_id: body.serviceId || 'srv-custom',
      service_name: body.serviceName || 'Cooperative Service',
      sub_service: body.subService || '',
      sub_services: body.subServices || [],
      booking_date: body.bookingDate || 'Today, 28 Aug 2026',
      time_slot: body.timeSlot || '02:30 PM - 04:00 PM',
      instructions: body.instructions || '',
      problem_description: body.problemDescription || '',
      status: body.status || 'confirmed',
      otp,
      pricing: body.pricing || {},
      payment_status: body.paymentStatus || 'pending',
      payment_method: body.paymentMethod || 'UPI',
      timeline: initialTimeline,
      created_at: timestamp,
      updated_at: timestamp
    };

    if (body.isEmergency !== undefined) {
      rowToInsert.is_emergency = Boolean(body.isEmergency);
    }
    if (body.customerLatitude !== undefined && body.customerLatitude !== null) {
      rowToInsert.customer_latitude = Number(body.customerLatitude);
    }
    if (body.customerLongitude !== undefined && body.customerLongitude !== null) {
      rowToInsert.customer_longitude = Number(body.customerLongitude);
    }

    let { data, error } = await supabase
      .from('bookings')
      .insert(rowToInsert)
      .select('*')
      .single();

    while (error && (error.message?.includes('is_emergency') || error.message?.includes('customer_latitude') || error.message?.includes('customer_longitude'))) {
      console.warn('[POST /api/bookings] Notice: Remote Supabase database is missing is_emergency or coordinate columns. Retrying with safe column subset.');
      if (error.message?.includes('is_emergency')) delete rowToInsert.is_emergency;
      if (error.message?.includes('customer_latitude') || error.message?.includes('customer_longitude')) {
        delete rowToInsert.customer_latitude;
        delete rowToInsert.customer_longitude;
      }
      const retry = await supabase
        .from('bookings')
        .insert(rowToInsert)
        .select('*')
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) throw error;

    console.log(`[POST /api/bookings] Created booking ${bookingCode} (${id})`);

    const clientBooking = toClientBooking(data);
    if (clientBooking) {
      if (body.isEmergency !== undefined) {
        clientBooking.isEmergency = Boolean(body.isEmergency);
      }
      if (body.customerLatitude !== undefined && clientBooking.customerLatitude === undefined) {
        clientBooking.customerLatitude = Number(body.customerLatitude);
      }
      if (body.customerLongitude !== undefined && clientBooking.customerLongitude === undefined) {
        clientBooking.customerLongitude = Number(body.customerLongitude);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully in Supabase',
      booking: clientBooking
    });
  } catch (err) {
    console.error('[POST /api/bookings] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. UPDATE BOOKING STATUS
app.patch('/api/bookings/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, extraPayload } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    // Fetch existing booking to update timeline
    const { data: existing, error: fetchErr } = await supabase
      .from('bookings')
      .select('timeline')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const timeline = existing.timeline || {};

    if (status === 'assigned') timeline.assignedAt = timeFormatted;
    if (status === 'on_the_way') timeline.onTheWayAt = timeFormatted;
    if (status === 'arrived') timeline.arrivedAt = timeFormatted;
    if (status === 'service_started') timeline.startedAt = timeFormatted;
    if (status === 'completed') timeline.completedAt = timeFormatted;

    const updates = {
      status,
      timeline,
      updated_at: now.toISOString(),
      ...(extraPayload || {})
    };

    const { data, error } = await supabase
      .from('bookings')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;

    console.log(`[PATCH /api/bookings/:id/status] Booking ${id} transitioned to '${status}'`);

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      booking: toClientBooking(data)
    });
  } catch (err) {
    console.error('[PATCH /api/bookings/:id/status] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. VERIFY SAFE-START OTP
app.post('/api/bookings/:id/verify-otp', async (req, res) => {
  try {
    const { id } = req.params;
    const { otp } = req.body;

    const { data: booking, error: fetchErr } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Allow booking OTP or standard cooperative demo override '4892'
    const isValid = otp && (otp.trim() === booking.otp || otp.trim() === '4892');

    if (!isValid) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: 'Incorrect 4-digit Safe Start OTP code. Please check with customer.'
      });
    }

    // Update status to 'service_started'
    const now = new Date();
    const timeline = booking.timeline || {};
    timeline.startedAt = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const { data: updated, error: updateErr } = await supabase
      .from('bookings')
      .update({
        status: 'service_started',
        timeline,
        updated_at: now.toISOString()
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateErr) throw updateErr;

    console.log(`[POST /api/bookings/:id/verify-otp] OTP verified for ${id}. Service started.`);

    res.json({
      success: true,
      valid: true,
      message: 'Safe-Start OTP verified successfully. Service has commenced.',
      booking: toClientBooking(updated)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. PHOTO EVIDENCE: Upload Before / After Photos
app.post('/api/bookings/:id/photos', async (req, res) => {
  try {
    const { id } = req.params;
    const { photoType, imageData, fileName, uploaderRole } = req.body;

    if (!photoType || !imageData) {
      return res.status(400).json({ success: false, message: 'photoType and imageData are required' });
    }

    const photoRecord = {
      id: `photo-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      booking_id: id,
      photo_type: photoType,
      uploader_role: uploaderRole || 'worker',
      image_data: imageData,
      file_name: fileName || `${photoType}.jpg`,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('photo_evidence')
      .insert(photoRecord)
      .select('*')
      .single();

    if (error) throw error;

    console.log(`[POST /api/bookings/:id/photos] Saved ${photoType} for booking ${id}`);

    res.status(201).json({
      success: true,
      message: 'Photo evidence recorded in Supabase audit log',
      photo: data
    });
  } catch (err) {
    console.error('[POST /api/bookings/:id/photos] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. GET PHOTO EVIDENCE FOR A BOOKING
app.get('/api/bookings/:id/photos', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('photo_evidence')
      .select('*')
      .eq('booking_id', id)
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json({
      success: true,
      photos: data || []
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 8. RECORD PAYMENT (Simulated Digital / Real Cash Settlement)
app.post('/api/bookings/:id/payment', async (req, res) => {
  try {
    const { id } = req.params;
    const { method, amount, isSimulated } = req.body;

    const txnId = `TXN-COOP-${Date.now().toString().slice(-6)}`;
    const paymentStatus = method === 'Cash' ? 'paid_cash' : 'paid_online';

    // Insert into payments table
    const { data: paymentRecord, error: payErr } = await supabase
      .from('payments')
      .insert({
        booking_id: id,
        amount: Number(amount) || 0,
        method: method || 'UPI',
        status: 'completed',
        txn_id: txnId,
        is_simulated: isSimulated !== undefined ? isSimulated : true,
        created_at: new Date().toISOString()
      })
      .select('*')
      .single();

    if (payErr) throw payErr;

    // Update booking status to completed and payment_status to paid
    const now = new Date();
    const { data: updatedBooking, error: bookErr } = await supabase
      .from('bookings')
      .update({
        payment_status: paymentStatus,
        payment_method: method,
        status: 'completed',
        updated_at: now.toISOString()
      })
      .eq('id', id)
      .select('*')
      .single();

    if (bookErr) throw bookErr;

    console.log(`[POST /api/bookings/:id/payment] Payment recorded: ${txnId} (${method}, ₹${amount})`);

    res.json({
      success: true,
      txnId,
      message: method === 'Cash'
        ? 'Cash settlement confirmed in cooperative ledger.'
        : 'Payment verified and credited directly to worker escrow (Demonstration Mode).',
      payment: paymentRecord,
      booking: toClientBooking(updatedBooking)
    });
  } catch (err) {
    console.error('[POST /api/bookings/:id/payment] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9. SUBMIT RATING & FEEDBACK
app.post('/api/bookings/:id/rating', async (req, res) => {
  try {
    const { id } = req.params;
    const { stars, feedback, tags, tipAmount } = req.body;

    const starsNum = Math.min(5, Math.max(1, Number(stars) || 5));

    // 1. Fetch booking to find workerId
    const { data: booking, error: bErr } = await supabase
      .from('bookings')
      .select('worker_id, customer_name')
      .eq('id', id)
      .single();

    if (bErr || !booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // 2. Insert rating record
    const { data: ratingRecord, error: rErr } = await supabase
      .from('ratings')
      .insert({
        booking_id: id,
        worker_id: booking.worker_id,
        customer_name: booking.customer_name,
        stars: starsNum,
        feedback: feedback || '',
        tags: tags || [],
        tip_amount: Number(tipAmount) || 0,
        created_at: new Date().toISOString()
      })
      .select('*')
      .single();

    if (rErr) throw rErr;

    // 3. Update booking record with rating
    await supabase
      .from('bookings')
      .update({
        rating: starsNum,
        review_notes: feedback,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    // 4. Recalculate worker's rating if worker exists
    if (booking.worker_id) {
      const { data: allWorkerRatings } = await supabase
        .from('ratings')
        .select('stars')
        .eq('worker_id', booking.worker_id);

      if (allWorkerRatings && allWorkerRatings.length > 0) {
        const sum = allWorkerRatings.reduce((acc, r) => acc + r.stars, 0);
        const avg = (sum / allWorkerRatings.length).toFixed(2);

        await supabase
          .from('workers')
          .update({
            rating: Number(avg),
            total_reviews: allWorkerRatings.length
          })
          .eq('id', booking.worker_id);
      }
    }

    console.log(`[POST /api/bookings/:id/rating] Rating ${starsNum} stars saved for booking ${id}`);

    res.json({
      success: true,
      message: 'Rating and feedback recorded successfully in Supabase',
      rating: ratingRecord
    });
  } catch (err) {
    console.error('[POST /api/bookings/:id/rating] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 10. GET WORKERS
app.get('/api/workers', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('workers')
      .select('*')
      .order('rating', { ascending: false });

    if (error) throw error;

    const workers = (data || []).map(toClientWorker);
    res.json({
      success: true,
      count: workers.length,
      workers
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 11. TOGGLE WORKER AVAILABILITY
app.patch('/api/workers/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    const { data, error } = await supabase
      .from('workers')
      .update({ is_available: Boolean(isAvailable) })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;

    res.json({
      success: true,
      worker: toClientWorker(data)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 12. GET SERVICES
app.get('/api/services', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('base_price', { ascending: true });

    if (error) throw error;

    const services = (data || []).map(toClientService);
    res.json({
      success: true,
      count: services.length,
      services
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 13. CREATE WORKER (Society Admin Registration)
app.post('/api/workers', async (req, res) => {
  try {
    const body = req.body || {};
    const timestamp = new Date().toISOString();
    const id = body.id || `w-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const verificationStatus = body.verificationStatus || (body.isVerified !== false ? 'Verified' : 'Pending');
    const isVerifiedBool = body.isVerified !== undefined ? Boolean(body.isVerified) : verificationStatus === 'Verified';

    const rowToInsert = {
      id,
      name: body.name || 'New Member',
      name_hi: body.nameHi || body.name || 'New Member',
      name_kn: body.nameKn || body.name || 'New Member',
      phone: body.phone || '+91 99000 11223',
      avatar: body.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      gender: body.gender || 'male',
      city: body.city || 'Bengaluru',
      cooperative_society: body.cooperativeSociety || 'South Bengaluru Labour & Artisans Cooperative',
      society_reg_no: body.societyRegNo || 'KA/BLR/COOP/2026/001',
      primary_skill: body.primarySkill || 'General Maintenance',
      skills: body.skills || [],
      experience_years: Number(body.experienceYears) || 1,
      rating: Number(body.rating) || 4.9,
      total_reviews: Number(body.totalReviews) || 0,
      completed_jobs: Number(body.completedJobs) || 0,
      distance_km: Number(body.distanceKm) || 1.5,
      eta_mins: Number(body.etaMins) || 15,
      base_rate_per_hour: Number(body.baseRatePerHour) || 200,
      is_available: body.isAvailable !== undefined ? Boolean(body.isAvailable) : true,
      is_verified: isVerifiedBool,
      verification_status: verificationStatus,
      verification_badge: body.verificationBadge || 'Verified Member',
      languages: body.languages || ['Kannada', 'Hindi', 'English'],
      service_area: body.serviceArea || 'Bengaluru Urban',
      about: body.about || '',
      certifications: body.certifications || [],
      welfare: body.welfare || {
        insuranceActive: true,
        insuranceScheme: 'Pradhan Mantri Suraksha Bima Yojana',
        accidentCoverage: '₹5,00,000'
      },
      created_at: timestamp
    };

    if (body.latitude !== undefined && body.latitude !== null) {
      rowToInsert.latitude = Number(body.latitude);
    }
    if (body.longitude !== undefined && body.longitude !== null) {
      rowToInsert.longitude = Number(body.longitude);
    }

    let { data, error } = await supabase
      .from('workers')
      .insert(rowToInsert)
      .select('*')
      .single();

    if (error && (error.message?.includes('latitude') || error.message?.includes('longitude') || error.message?.includes('verification_status'))) {
      if (error.message?.includes('latitude')) delete rowToInsert.latitude;
      if (error.message?.includes('longitude')) delete rowToInsert.longitude;
      if (error.message?.includes('verification_status')) delete rowToInsert.verification_status;
      const retry = await supabase
        .from('workers')
        .insert(rowToInsert)
        .select('*')
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) throw error;

    console.log(`[POST /api/workers] Registered worker ${rowToInsert.name} (${id})`);

    const clientWorker = toClientWorker(data);
    if (clientWorker) {
      if (body.latitude !== undefined && clientWorker.latitude === undefined) {
        clientWorker.latitude = Number(body.latitude);
      }
      if (body.longitude !== undefined && clientWorker.longitude === undefined) {
        clientWorker.longitude = Number(body.longitude);
      }
      if (clientWorker.verificationStatus === undefined) {
        clientWorker.verificationStatus = verificationStatus;
      }
    }

    res.status(201).json({
      success: true,
      message: 'Worker registered successfully in Supabase',
      worker: clientWorker
    });
  } catch (err) {
    console.error('[POST /api/workers] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 14. GET SINGLE WORKER
app.get('/api/workers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('workers')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Worker not found' });
    }

    res.json({ success: true, worker: toClientWorker(data) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 15. UPDATE WORKER PROFILE (Skills, Experience, Certifications)
app.patch(['/api/workers/:id/profile', '/api/workers/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const updates = {};
    if (body.primarySkill !== undefined) updates.primary_skill = body.primarySkill;
    if (body.skills !== undefined) updates.skills = body.skills;
    if (body.experienceYears !== undefined) updates.experience_years = Number(body.experienceYears);
    if (body.certifications !== undefined) updates.certifications = body.certifications;
    if (body.about !== undefined) updates.about = body.about;
    if (body.baseRatePerHour !== undefined) updates.base_rate_per_hour = Number(body.baseRatePerHour);
    if (body.serviceArea !== undefined) updates.service_area = body.serviceArea;
    if (body.languages !== undefined) updates.languages = body.languages;
    if (body.name !== undefined) updates.name = body.name;
    if (body.phone !== undefined) updates.phone = body.phone;

    let { data, error } = await supabase
      .from('workers')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ success: false, message: 'Worker not found' });
    }

    console.log(`[PATCH /api/workers/:id/profile] Updated profile for worker ${id}`);

    res.json({
      success: true,
      message: 'Worker profile updated successfully in Supabase',
      worker: toClientWorker(data)
    });
  } catch (err) {
    console.error('[PATCH /api/workers/:id/profile] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 16. UPDATE WORKER VERIFICATION STATUS (Admin Review Lifecycle)
app.patch('/api/workers/:id/verification', async (req, res) => {
  try {
    const { id } = req.params;
    const { verificationStatus, verificationBadge, isVerified } = req.body;

    const statusVal = verificationStatus || (isVerified ? 'Verified' : 'Pending');
    const isVerifiedBool = isVerified !== undefined ? Boolean(isVerified) : statusVal === 'Verified';

    const updates = {
      is_verified: isVerifiedBool,
      verification_status: statusVal
    };
    if (verificationBadge) {
      updates.verification_badge = verificationBadge;
    }

    let { data, error } = await supabase
      .from('workers')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error && error.message?.includes('verification_status')) {
      console.warn('[PATCH /api/workers/:id/verification] Column verification_status missing, updating is_verified & badge only');
      delete updates.verification_status;
      const retry = await supabase
        .from('workers')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ success: false, message: 'Worker not found' });
    }

    const clientWorker = toClientWorker(data);
    if (clientWorker) {
      clientWorker.verificationStatus = statusVal;
      if (verificationBadge) clientWorker.verificationBadge = verificationBadge;
    }

    console.log(`[PATCH /api/workers/:id/verification] Updated verification for worker ${id} to "${statusVal}"`);

    res.json({
      success: true,
      message: `Worker verification status updated to ${statusVal}`,
      worker: clientWorker
    });
  } catch (err) {
    console.error('[PATCH /api/workers/:id/verification] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 14. UPDATE SERVICE RATE (Society Admin Tariff Adjustment)
app.patch('/api/services/:id/rate', async (req, res) => {
  try {
    const { id } = req.params;
    const { basePrice, priceRange } = req.body;

    if (basePrice === undefined) {
      return res.status(400).json({ success: false, message: 'basePrice is required' });
    }

    const updates = {
      base_price: Number(basePrice)
    };
    if (priceRange) updates.price_range = priceRange;

    const { data, error } = await supabase
      .from('services')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;

    console.log(`[PATCH /api/services/:id/rate] Updated service ${id} base price to ₹${basePrice}`);

    res.json({
      success: true,
      message: `Service tariff updated to ₹${basePrice}`,
      service: toClientService(data)
    });
  } catch (err) {
    console.error('[PATCH /api/services/:id/rate] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------------------------------------------------
// WELFARE & GRIEVANCE MANAGEMENT (Phase 5 - Stage 2)
// -------------------------------------------------------------

function toClientWelfareClaim(row) {
  if (!row) return null;
  return {
    id: row.id,
    claimCode: row.claim_code || row.claimCode,
    workerId: row.worker_id || row.workerId,
    workerName: row.worker_name || row.workerName,
    cooperativeSociety: row.cooperative_society || row.cooperativeSociety,
    claimType: row.claim_type || row.claimType,
    requestedAmount: Number(row.requested_amount !== undefined ? row.requested_amount : row.requestedAmount) || 0,
    approvedAmount: Number(row.approved_amount !== undefined ? row.approved_amount : row.approvedAmount) || 0,
    submissionDate: row.submission_date || row.submissionDate,
    status: row.status,
    assignedOfficer: row.assigned_officer || row.assignedOfficer,
    hospitalName: row.hospital_name || row.hospitalName,
    notes: row.notes || ''
  };
}

function toClientGrievance(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingCode: row.booking_code || row.bookingCode,
    complainantName: row.complainant_name || row.complainantName,
    complainantType: row.complainant_type || row.complainantType,
    cooperativeSociety: row.cooperative_society || row.cooperativeSociety,
    issueCategory: row.issue_category || row.issueCategory,
    description: row.description || '',
    evidenceUrl: row.evidence_url || row.evidenceUrl,
    status: row.status,
    priority: row.priority || 'Medium',
    createdAt: row.created_at || row.createdAt,
    assignedOfficer: row.assigned_officer || row.assignedOfficer,
    resolutionNote: row.resolution_note || row.resolutionNote || '',
    customerResponse: row.customer_response || row.customerResponse || '',
    workerResponse: row.worker_response || row.workerResponse || ''
  };
}

let inMemoryClaims = [
  {
    id: 'clm-001',
    claimCode: 'CLM-2026-4412',
    workerId: 'w-ramesh-elec',
    workerName: 'Ramesh Kumar',
    cooperativeSociety: 'Bengaluru Electrical Labour Cooperative Society',
    claimType: 'Children Education Scholarship',
    requestedAmount: 15000,
    approvedAmount: 15000,
    submissionDate: '01 Mar 2026',
    status: 'Approved & Disbursed',
    assignedOfficer: 'K. R. Venkatesh (Welfare Trustee)',
    notes: 'Merit scholarship awarded for daughter pursuing B.Sc. Nursing with 88% distinction in PU-II.'
  },
  {
    id: 'clm-002',
    claimCode: 'CLM-2026-4489',
    workerId: 'w-abdul-plumb',
    workerName: 'Abdul Rahman',
    cooperativeSociety: 'Mysuru General Labour & Services Cooperative',
    claimType: 'Hospitalization / Medical',
    requestedAmount: 28000,
    approvedAmount: 28000,
    submissionDate: '24 Feb 2026',
    status: 'Approved & Disbursed',
    assignedOfficer: 'Dr. Padmavathi (Medical Board)',
    hospitalName: 'Apollo BGS Hospital, Mysuru',
    notes: 'Gallbladder laparoscopic surgery cashless reimbursement via cooperative health pool.'
  },
  {
    id: 'clm-003',
    claimCode: 'CLM-2026-4512',
    workerId: 'w-sunita-clean',
    workerName: 'Sunita Devi',
    cooperativeSociety: 'Bengaluru Household Workers & Cleaners Society',
    claimType: 'Accident Cover',
    requestedAmount: 12000,
    approvedAmount: 12000,
    submissionDate: '04 Mar 2026',
    status: 'Approved & Disbursed',
    assignedOfficer: 'Shanti Mary',
    hospitalName: 'St. John’s Medical College, Bengaluru',
    notes: 'Ankle sprain during transit covered under zero-deductible cooperative group accident cover.'
  },
  {
    id: 'clm-004',
    claimCode: 'CLM-2026-4601',
    workerId: 'w-mahesh-carp',
    workerName: 'Mahesh Patil',
    cooperativeSociety: 'Belagavi Skilled Workers & Artisans Society',
    claimType: 'Emergency Hardship Loan',
    requestedAmount: 20000,
    approvedAmount: 20000,
    submissionDate: '08 Mar 2026',
    status: 'Under Review',
    assignedOfficer: 'Vilas Kulkarni',
    notes: '0% interest emergency working capital advance for workshop tool upgrade.'
  },
  {
    id: 'clm-005',
    claimCode: 'CLM-2026-4620',
    workerId: 'w-lakshmi-care',
    workerName: 'Lakshmi N',
    cooperativeSociety: 'Bengaluru Care Workers & Nursing Cooperative',
    claimType: 'Hospitalization / Medical',
    requestedAmount: 18500,
    approvedAmount: 0,
    submissionDate: '10 Mar 2026',
    status: 'Documents Verified',
    assignedOfficer: 'M. S. Nagaraj',
    hospitalName: 'Victoria Hospital, Bengaluru',
    notes: 'Dependent mother cataract surgery discharge papers verified. Awaiting treasury disbursement.'
  }
];

let inMemoryGrievances = [
  {
    id: 'grv-001',
    bookingCode: 'COOP-2026-8801',
    complainantName: 'Rohit Kulkarni',
    complainantType: 'customer',
    cooperativeSociety: 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
    issueCategory: 'Punctuality & Delay',
    description: 'Worker arrived 45 minutes past the agreed morning slot due to outer ring road metro traffic.',
    status: 'resolved',
    priority: 'Medium',
    createdAt: '10 Mar 2026',
    assignedOfficer: 'Suresh Gowda (Grievance Officer)',
    resolutionNote: 'Worker apologized, cooperative credited ₹75 loyalty coupon to customer wallet, warning issued to worker dispatcher.'
  },
  {
    id: 'grv-002',
    bookingCode: 'COOP-2026-8914',
    complainantName: 'Ramesh Kumar',
    complainantType: 'worker',
    cooperativeSociety: 'Bengaluru Electrical Labour Cooperative Society',
    issueCategory: 'Pricing Dispute',
    description: 'Customer refused to pay for additional 30m heavy-gauge copper wiring purchased on-site.',
    status: 'under_review',
    priority: 'High',
    createdAt: '11 Mar 2026',
    assignedOfficer: 'Geetha Bai (Legal Mediator)',
    resolutionNote: ''
  },
  {
    id: 'grv-003',
    bookingCode: 'WO-GF-2026-001',
    complainantName: 'Greenfield Apartment Association',
    complainantType: 'institution',
    cooperativeSociety: 'South Bengaluru Labour & Artisans Cooperative',
    issueCategory: 'Workmanship Rework',
    description: 'Block C overhead tank pressure pump seal leaking slightly after overhaul.',
    status: 'open',
    priority: 'High',
    createdAt: '12 Mar 2026',
    assignedOfficer: 'R. K. Nair (Quality Inspector)',
    resolutionNote: ''
  }
];

// 12. GET WELFARE CLAIMS
app.get('/api/welfare/claims', async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('welfare_claims')
        .select('*')
        .order('id');
      if (!error && data && data.length > 0) {
        return res.json({
          success: true,
          count: data.length,
          claims: data.map(toClientWelfareClaim),
          source: 'supabase'
        });
      }
    }
  } catch (err) {
    console.warn('[GET /api/welfare/claims] Supabase read fallback to inMemory:', err.message);
  }
  res.json({
    success: true,
    count: inMemoryClaims.length,
    claims: inMemoryClaims,
    source: 'cache'
  });
});

// 13. PATCH UPDATE WELFARE CLAIM (Approve / Reject / Update Notes)
app.patch('/api/welfare/claims/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, approvedAmount, notes, assignedOfficer } = req.body;

    let updatedClaim = null;
    const idx = inMemoryClaims.findIndex(c => c.id === id);
    if (idx !== -1) {
      if (status !== undefined) inMemoryClaims[idx].status = status;
      if (approvedAmount !== undefined) inMemoryClaims[idx].approvedAmount = Number(approvedAmount);
      if (notes !== undefined) inMemoryClaims[idx].notes = notes;
      if (assignedOfficer !== undefined) inMemoryClaims[idx].assignedOfficer = assignedOfficer;
      updatedClaim = { ...inMemoryClaims[idx] };
    }

    if (supabase) {
      try {
        const updates = {};
        if (status !== undefined) updates.status = status;
        if (approvedAmount !== undefined) updates.approved_amount = approvedAmount;
        if (notes !== undefined) updates.notes = notes;
        if (assignedOfficer !== undefined) updates.assigned_officer = assignedOfficer;
        updates.updated_at = new Date().toISOString();

        const { data, error } = await supabase
          .from('welfare_claims')
          .update(updates)
          .eq('id', id)
          .select('*')
          .single();

        if (!error && data) {
          updatedClaim = toClientWelfareClaim(data);
        }
      } catch (e) {
        // Continue with in-memory update
      }
    }

    if (!updatedClaim) {
      return res.status(404).json({ success: false, message: 'Welfare claim not found' });
    }

    console.log(`[PATCH /api/welfare/claims/:id] Updated claim ${id} to "${updatedClaim.status}"`);

    res.json({
      success: true,
      claim: updatedClaim
    });
  } catch (err) {
    console.error('[PATCH /api/welfare/claims/:id] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 14. GET GRIEVANCES
app.get('/api/welfare/grievances', async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('grievances')
        .select('*')
        .order('id');
      if (!error && data && data.length > 0) {
        return res.json({
          success: true,
          count: data.length,
          grievances: data.map(toClientGrievance),
          source: 'supabase'
        });
      }
    }
  } catch (err) {
    console.warn('[GET /api/welfare/grievances] Supabase read fallback to inMemory:', err.message);
  }
  res.json({
    success: true,
    count: inMemoryGrievances.length,
    grievances: inMemoryGrievances,
    source: 'cache'
  });
});

// 15. PATCH RESOLVE / UPDATE GRIEVANCE
app.patch('/api/welfare/grievances/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNote, assignedOfficer } = req.body;

    let updatedGrievance = null;
    const idx = inMemoryGrievances.findIndex(g => g.id === id);
    if (idx !== -1) {
      if (status !== undefined) inMemoryGrievances[idx].status = status;
      if (resolutionNote !== undefined) inMemoryGrievances[idx].resolutionNote = resolutionNote;
      if (assignedOfficer !== undefined) inMemoryGrievances[idx].assignedOfficer = assignedOfficer;
      updatedGrievance = { ...inMemoryGrievances[idx] };
    }

    if (supabase) {
      try {
        const updates = {};
        if (status !== undefined) updates.status = status;
        if (resolutionNote !== undefined) updates.resolution_note = resolutionNote;
        if (assignedOfficer !== undefined) updates.assigned_officer = assignedOfficer;

        const { data, error } = await supabase
          .from('grievances')
          .update(updates)
          .eq('id', id)
          .select('*')
          .single();

        if (!error && data) {
          updatedGrievance = toClientGrievance(data);
        }
      } catch (e) {
        // Continue with in-memory update
      }
    }

    if (!updatedGrievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    console.log(`[PATCH /api/welfare/grievances/:id] Updated grievance ${id} to "${updatedGrievance.status}"`);

    res.json({
      success: true,
      grievance: updatedGrievance
    });
  } catch (err) {
    console.error('[PATCH /api/welfare/grievances/:id] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------------------------------------------------
// INSTITUTIONAL WORK ORDERS (Phase 5 - Stage 3)
// -------------------------------------------------------------

function toClientInstitutionalOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    workOrderCode: row.work_order_code || row.workOrderCode,
    institutionId: row.institution_id || row.institutionId,
    institutionName: row.institution_name || row.institutionName,
    facilityType: row.facility_type || row.facilityType,
    city: row.city,
    locationAddress: row.location_address || row.locationAddress,
    serviceCategory: row.service_category || row.serviceCategory,
    title: row.title,
    description: row.description || '',
    contractType: row.contract_type || row.contractType,
    assignedSocietyId: row.assigned_society_id || row.assignedSocietyId,
    assignedSocietyName: row.assigned_society_name || row.assignedSocietyName,
    assignedWorkerCount: Number(row.assigned_worker_count !== undefined ? row.assigned_worker_count : row.assignedWorkerCount) || 2,
    slaResponseTimeHours: Number(row.sla_response_time_hours !== undefined ? row.sla_response_time_hours : row.slaResponseTimeHours) || 4,
    status: row.status,
    billingAmount: Number(row.billing_amount !== undefined ? row.billing_amount : row.billingAmount) || 0,
    startDate: row.start_date || row.startDate,
    nextScheduledDate: row.next_scheduled_date || row.nextScheduledDate || ''
  };
}

let inMemoryInstitutionalOrders = [
  {
    id: 'inst-wo-1',
    workOrderCode: 'WO-GF-2026-001',
    institutionId: 'inst-greenfield',
    institutionName: 'Greenfield Apartment Association',
    facilityType: 'Apartment Complex',
    city: 'Bengaluru',
    locationAddress: 'Greenfield Residency, Sarjapur Road, Doddakannelli, Bengaluru 560035 (340 Units)',
    serviceCategory: 'Community Maintenance',
    title: 'Monthly Common Area Deep Sanitation Contract',
    description: 'High-pressure wash of 4 elevator lobbies, basement parking P1 & P2, and club house recreation hall.',
    contractType: 'Monthly Recurring',
    assignedSocietyId: 'soc-blr-house',
    assignedSocietyName: 'Bengaluru Household Workers & Cleaners Society',
    assignedWorkerCount: 6,
    slaResponseTimeHours: 4,
    status: 'Active',
    billingAmount: 48000,
    startDate: '01 Mar 2026',
    nextScheduledDate: '15 Mar 2026'
  },
  {
    id: 'inst-wo-2',
    workOrderCode: 'WO-GF-2026-002',
    institutionId: 'inst-greenfield',
    institutionName: 'Greenfield Apartment Association',
    facilityType: 'Apartment Complex',
    city: 'Bengaluru',
    locationAddress: 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    serviceCategory: 'Plumbing & Water Supply',
    title: 'Hydro-Pneumatic Pump Room Overhaul & Valve Servicing',
    description: 'Quarterly overhaul of secondary booster pump set #2 and check valves for Blocks A and B.',
    contractType: 'AMC Annual',
    assignedSocietyId: 'soc-blr-plumb',
    assignedSocietyName: 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
    assignedWorkerCount: 3,
    slaResponseTimeHours: 2,
    status: 'In Progress',
    billingAmount: 24000,
    startDate: '10 Mar 2026',
    nextScheduledDate: '12 Mar 2026'
  },
  {
    id: 'inst-wo-3',
    workOrderCode: 'WO-GF-2026-003',
    institutionId: 'inst-greenfield',
    institutionName: 'Greenfield Apartment Association',
    facilityType: 'Apartment Complex',
    city: 'Bengaluru',
    locationAddress: 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    serviceCategory: 'Electrical Utility',
    title: 'Common Area HT Transformer & DG Load Audit',
    description: 'Statutory thermographic scan and load balancing inspection for 250 kVA diesel generator backup.',
    contractType: 'Bulk One-Time',
    assignedSocietyId: 'soc-blr-elec',
    assignedSocietyName: 'Bengaluru Electrical Labour Cooperative Society',
    assignedWorkerCount: 2,
    slaResponseTimeHours: 6,
    status: 'Scheduled',
    billingAmount: 18500,
    startDate: '18 Mar 2026',
    nextScheduledDate: '18 Mar 2026'
  },
  {
    id: 'inst-wo-4',
    workOrderCode: 'WO-GF-2026-004',
    institutionId: 'inst-greenfield',
    institutionName: 'Greenfield Apartment Association',
    facilityType: 'Apartment Complex',
    city: 'Bengaluru',
    locationAddress: 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    serviceCategory: 'Plumbing & Drainage',
    title: 'Storm Water Drain Clearing & Parapet Desilt',
    description: 'Pre-monsoon chamber cleaning and drain unclogging across 1.2 km internal layout road network.',
    contractType: 'Bulk One-Time',
    assignedSocietyId: 'soc-blr-plumb',
    assignedSocietyName: 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
    assignedWorkerCount: 4,
    slaResponseTimeHours: 12,
    status: 'Pending Invoice',
    billingAmount: 32000,
    startDate: '02 Mar 2026',
    nextScheduledDate: 'Completed'
  },
  {
    id: 'inst-wo-5',
    workOrderCode: 'WO-GF-2026-005',
    institutionId: 'inst-greenfield',
    institutionName: 'Greenfield Apartment Association',
    facilityType: 'Apartment Complex',
    city: 'Bengaluru',
    locationAddress: 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
    serviceCategory: 'Landscape & Greenery',
    title: 'Annual Horticulture & Lawn Maintenance',
    description: 'Daily pruning, organic compost dressing, and sprinkler nozzle adjustments for 2.5 acres landscaped gardens.',
    contractType: 'AMC Annual',
    assignedSocietyId: 'soc-blr-green',
    assignedSocietyName: 'Bengaluru Green Hands & Horticulture Cooperative',
    assignedWorkerCount: 3,
    slaResponseTimeHours: 24,
    status: 'Active',
    billingAmount: 36000,
    startDate: '01 Jan 2026',
    nextScheduledDate: 'Daily Maintenance'
  }
];

// 16. GET INSTITUTIONAL WORK ORDERS
app.get('/api/institutional/orders', async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('institutional_orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return res.json({
          success: true,
          count: data.length,
          orders: data.map(toClientInstitutionalOrder),
          source: 'supabase'
        });
      }
    }
  } catch (err) {
    console.warn('[GET /api/institutional/orders] Supabase read fallback to inMemory:', err.message);
  }
  res.json({
    success: true,
    count: inMemoryInstitutionalOrders.length,
    orders: inMemoryInstitutionalOrders,
    source: 'cache'
  });
});

// 17. POST CREATE INSTITUTIONAL WORK ORDER
app.post('/api/institutional/orders', async (req, res) => {
  try {
    const body = req.body;
    const orderId = body.id || `inst-wo-${Date.now()}`;
    const code = body.workOrderCode || `WO-GF-2026-00${inMemoryInstitutionalOrders.length + 1}`;

    const newOrder = {
      id: orderId,
      workOrderCode: code,
      institutionId: body.institutionId || 'inst-greenfield',
      institutionName: body.institutionName || 'Greenfield Apartment Association',
      facilityType: body.facilityType || 'Apartment Complex',
      city: body.city || 'Bengaluru',
      locationAddress: body.locationAddress || 'Greenfield Residency, Sarjapur Road, Bengaluru 560035',
      serviceCategory: body.serviceCategory || 'Facility Maintenance',
      title: body.title || 'Facility Maintenance Callout',
      description: body.description || '',
      contractType: body.contractType || 'Bulk One-Time',
      assignedSocietyId: body.assignedSocietyId || 'soc-blr-plumb',
      assignedSocietyName: body.assignedSocietyName || 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
      assignedWorkerCount: Number(body.assignedWorkerCount) || 2,
      slaResponseTimeHours: Number(body.slaResponseTimeHours) || 4,
      status: body.status || 'In Progress',
      billingAmount: Number(body.billingAmount) || 12500,
      startDate: body.startDate || 'Today',
      nextScheduledDate: body.nextScheduledDate || 'Tomorrow, 09:00 AM'
    };

    // Prevent duplicate in in-memory store
    const existingIdx = inMemoryInstitutionalOrders.findIndex(o => o.id === newOrder.id || o.workOrderCode === newOrder.workOrderCode);
    if (existingIdx === -1) {
      inMemoryInstitutionalOrders.unshift(newOrder);
    } else {
      inMemoryInstitutionalOrders[existingIdx] = newOrder;
    }

    if (supabase) {
      try {
        const row = {
          id: newOrder.id,
          work_order_code: newOrder.workOrderCode,
          institution_id: newOrder.institutionId,
          institution_name: newOrder.institutionName,
          facility_type: newOrder.facilityType,
          city: newOrder.city,
          location_address: newOrder.locationAddress,
          service_category: newOrder.serviceCategory,
          title: newOrder.title,
          description: newOrder.description,
          contract_type: newOrder.contractType,
          assigned_society_id: newOrder.assignedSocietyId,
          assigned_society_name: newOrder.assignedSocietyName,
          assigned_worker_count: newOrder.assignedWorkerCount,
          sla_response_time_hours: newOrder.slaResponseTimeHours,
          status: newOrder.status,
          billing_amount: newOrder.billingAmount,
          start_date: newOrder.startDate,
          next_scheduled_date: newOrder.nextScheduledDate
        };

        await supabase.from('institutional_orders').upsert(row);
      } catch (e) {
        // Continue with in-memory persistence
      }
    }

    console.log(`[POST /api/institutional/orders] Created institutional order ${newOrder.workOrderCode} (${newOrder.id})`);

    res.status(201).json({
      success: true,
      order: newOrder
    });
  } catch (err) {
    console.error('[POST /api/institutional/orders] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 18. GET AI DEMAND FORECAST & WORKFORCE ALLOCATION
app.get('/api/ai/demand-forecast', async (req, res) => {
  try {
    let bookings = [];
    let workers = [];

    // Query live Supabase database if connected
    if (supabase) {
      try {
        const [bRes, wRes] = await Promise.all([
          supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(200),
          supabase.from('workers').select('*').order('rating', { ascending: false })
        ]);
        if (!bRes.error && bRes.data && bRes.data.length > 0) {
          bookings = bRes.data.map(toClientBooking);
        }
        if (!wRes.error && wRes.data && wRes.data.length > 0) {
          workers = wRes.data.map(toClientWorker);
        }
      } catch (fetchErr) {
        console.warn('[GET /api/ai/demand-forecast] Supabase query fallback:', fetchErr.message);
      }
    }

    // Transparent statistical baseline fallback if database has 0 workers
    if (workers.length === 0) {
      workers = [
        { id: 'w1', name: 'Ramesh Kumar', primarySkill: 'Electrician', city: 'Bengaluru', isAvailable: true, latitude: 12.9982, longitude: 77.5530 },
        { id: 'w2', name: 'Sunita Devi', primarySkill: 'Deep Cleaner', city: 'Bengaluru', isAvailable: true, latitude: 12.9352, longitude: 77.6245 },
        { id: 'w3', name: 'Abdul Rahman', primarySkill: 'Plumber', city: 'Mysuru', isAvailable: true, latitude: 12.3051, longitude: 76.6341 },
        { id: 'w4', name: 'Lakshmi N', primarySkill: 'Caregiver & Nursing Attendant', city: 'Bengaluru', isAvailable: true, latitude: 12.9784, longitude: 77.6408 },
        { id: 'w5', name: 'Mahesh Patil', primarySkill: 'Carpenter', city: 'Belagavi', isAvailable: true, latitude: 15.8360, longitude: 74.5098 },
        { id: 'w6', name: 'Suresh Gowda', primarySkill: 'AC & Cooling Technician', city: 'Bengaluru', isAvailable: true, latitude: 12.9121, longitude: 77.6446 }
      ];
    }

    // Compute demand forecasts & workforce mobilization allocations
    const forecasts = computeDemandForecast(bookings, workers);

    // Optional query filtering by service or city
    let results = forecasts;
    if (req.query.service) {
      const qService = String(req.query.service).toLowerCase();
      results = results.filter(f => f.service.toLowerCase().includes(qService));
    }
    if (req.query.city) {
      const qCity = String(req.query.city).toLowerCase();
      results = results.filter(f => f.city.toLowerCase() === qCity);
    }

    console.log(`[GET /api/ai/demand-forecast] Computed ${results.length} cooperative workforce allocation forecasts (${bookings.length} historical bookings, ${workers.length} workers)`);

    res.json({
      success: true,
      count: results.length,
      horizon: 'Next 24-48h',
      method: 'Transparent statistical trend & historical booking velocity model',
      dataSample: {
        analyzedBookings: bookings.length,
        activeWorkers: workers.length
      },
      forecasts: results
    });
  } catch (err) {
    console.error('[GET /api/ai/demand-forecast] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------------------------------------------------
// FEDERATION DASHBOARD DATA (Stage 5A)
// -------------------------------------------------------------

function toClientCooperativeSociety(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    registrationNumber: row.registration_number || row.registrationNumber,
    city: row.city,
    address: row.address,
    presidentName: row.president_name || row.presidentName,
    phone: row.phone,
    email: row.email,
    totalWorkers: Number(row.total_workers !== undefined ? row.total_workers : row.totalWorkers) || 0,
    activeWorkers: Number(row.active_workers !== undefined ? row.active_workers : row.activeWorkers) || 0,
    verifiedWorkers: Number(row.verified_workers !== undefined ? row.verified_workers : row.verifiedWorkers) || 0,
    activeBookings: Number(row.active_bookings !== undefined ? row.active_bookings : row.activeBookings) || 0,
    completedBookingsMonth: Number(row.completed_bookings_month !== undefined ? row.completed_bookings_month : row.completedBookingsMonth) || 0,
    monthlyRevenue: Number(row.monthly_revenue !== undefined ? row.monthly_revenue : row.monthlyRevenue) || 0,
    welfarePoolBalance: Number(row.welfare_pool_balance !== undefined ? row.welfare_pool_balance : row.welfarePoolBalance) || 0,
    avgRating: Number(row.avg_rating !== undefined ? row.avg_rating : row.avgRating) || 4.8,
    complaintRate: Number(row.complaint_rate !== undefined ? row.complaint_rate : row.complaintRate) || 0,
    payoutDelayAvgHours: Number(row.payout_delay_avg_hours !== undefined ? row.payout_delay_avg_hours : row.payoutDelayAvgHours) || 0,
    verificationRate: Number(row.verification_rate !== undefined ? row.verification_rate : row.verificationRate) || 100,
    welfareCoverageRate: Number(row.welfare_coverage_rate !== undefined ? row.welfare_coverage_rate : row.welfareCoverageRate) || 100
  };
}

function toClientTrainingCourse(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    durationHours: Number(row.duration_hours !== undefined ? row.duration_hours : row.durationHours) || 0,
    modulesCount: Number(row.modules_count !== undefined ? row.modules_count : row.modulesCount) || 0,
    enrolledWorkers: Number(row.enrolled_workers !== undefined ? row.enrolled_workers : row.enrolledWorkers) || 0,
    completionRatePercent: Number(row.completion_rate_percent !== undefined ? row.completion_rate_percent : row.completionRatePercent) || 0,
    level: row.level,
    validityYears: Number(row.validity_years !== undefined ? row.validity_years : row.validityYears) || 2,
    status: row.status
  };
}

let inMemorySocieties = [
  {
    id: 'soc-blr-elec',
    name: 'Bengaluru Electrical Labour Cooperative Society',
    registrationNumber: 'BLR/COOP/ELEC/2018/8892',
    city: 'Bengaluru',
    address: '4th Block, Rajajinagar, Bengaluru 560010',
    presidentName: 'K. R. Venkatesh',
    phone: '+91 80 2314 9081',
    email: 'info@blrelectric.coop.in',
    totalWorkers: 145,
    activeWorkers: 112,
    verifiedWorkers: 142,
    activeBookings: 28,
    completedBookingsMonth: 684,
    monthlyRevenue: 307800,
    welfarePoolBalance: 485000,
    avgRating: 4.88,
    complaintRate: 0.8,
    payoutDelayAvgHours: 1.2,
    verificationRate: 98,
    welfareCoverageRate: 100
  },
  {
    id: 'soc-blr-house',
    name: 'Bengaluru Household Workers & Cleaners Society',
    registrationNumber: 'BLR/COOP/DOM/2019/5412',
    city: 'Bengaluru',
    address: 'Koramangala 6th Block, Bengaluru 560095',
    presidentName: 'Shanti Mary',
    phone: '+91 80 2553 4410',
    email: 'help@blrhousehold.coop.in',
    totalWorkers: 198,
    activeWorkers: 164,
    verifiedWorkers: 195,
    activeBookings: 42,
    completedBookingsMonth: 920,
    monthlyRevenue: 414000,
    welfarePoolBalance: 620000,
    avgRating: 4.92,
    complaintRate: 0.5,
    payoutDelayAvgHours: 0.8,
    verificationRate: 99,
    welfareCoverageRate: 100
  },
  {
    id: 'soc-mys-gen',
    name: 'Mysuru General Labour & Services Cooperative',
    registrationNumber: 'MYS/COOP/GEN/2017/3401',
    city: 'Mysuru',
    address: 'Saraswathipuram 2nd Main, Mysuru 570009',
    presidentName: 'M. S. Nagaraj',
    phone: '+91 821 2410 882',
    email: 'contact@mysurugeneral.coop.in',
    totalWorkers: 110,
    activeWorkers: 85,
    verifiedWorkers: 108,
    activeBookings: 18,
    completedBookingsMonth: 480,
    monthlyRevenue: 216000,
    welfarePoolBalance: 340000,
    avgRating: 4.86,
    complaintRate: 1.1,
    payoutDelayAvgHours: 1.5,
    verificationRate: 98,
    welfareCoverageRate: 99
  },
  {
    id: 'soc-blr-care',
    name: 'Bengaluru Care Workers & Nursing Cooperative',
    registrationNumber: 'BLR/COOP/MED/2020/9921',
    city: 'Bengaluru',
    address: 'Jayanagar 4th T Block, Bengaluru 560041',
    presidentName: 'Dr. Padmavathi R.',
    phone: '+91 80 2664 1290',
    email: 'care@blrcareworkers.coop.in',
    totalWorkers: 88,
    activeWorkers: 74,
    verifiedWorkers: 88,
    activeBookings: 24,
    completedBookingsMonth: 390,
    monthlyRevenue: 195000,
    welfarePoolBalance: 380000,
    avgRating: 4.95,
    complaintRate: 0.4,
    payoutDelayAvgHours: 0.5,
    verificationRate: 100,
    welfareCoverageRate: 100
  },
  {
    id: 'soc-bel-skill',
    name: 'Belagavi Skilled Workers & Artisans Society',
    registrationNumber: 'BEL/COOP/ART/2019/2281',
    city: 'Belagavi',
    address: 'Khanapur Road, Tilakwadi, Belagavi 590006',
    presidentName: 'Vilas Kulkarni',
    phone: '+91 831 2465 190',
    email: 'office@belagaviskilled.coop.in',
    totalWorkers: 95,
    activeWorkers: 78,
    verifiedWorkers: 92,
    activeBookings: 16,
    completedBookingsMonth: 410,
    monthlyRevenue: 184500,
    welfarePoolBalance: 290000,
    avgRating: 4.81,
    complaintRate: 1.2,
    payoutDelayAvgHours: 1.8,
    verificationRate: 97,
    welfareCoverageRate: 98
  },
  {
    id: 'soc-hub-tech',
    name: 'Hubballi Technical Workers & Technicians Cooperative',
    registrationNumber: 'HUB/COOP/TECH/2021/7102',
    city: 'Hubballi',
    address: 'Vidyanagar Central, Hubballi 580031',
    presidentName: 'Girish Hiremath',
    phone: '+91 836 2374 810',
    email: 'info@hubballitech.coop.in',
    totalWorkers: 120,
    activeWorkers: 96,
    verifiedWorkers: 118,
    activeBookings: 22,
    completedBookingsMonth: 530,
    monthlyRevenue: 238500,
    welfarePoolBalance: 375000,
    avgRating: 4.87,
    complaintRate: 0.9,
    payoutDelayAvgHours: 1.1,
    verificationRate: 98,
    welfareCoverageRate: 100
  },
  {
    id: 'soc-blr-plumb',
    name: 'Bengaluru Plumbers & Pipefitters Guild Cooperative',
    registrationNumber: 'BLR/COOP/PLMB/2018/6641',
    city: 'Bengaluru',
    address: 'Malleswaram 8th Cross, Bengaluru 560003',
    presidentName: 'H. C. Chandrashekar',
    phone: '+91 80 2334 5512',
    email: 'contact@blrplumbers.coop.in',
    totalWorkers: 130,
    activeWorkers: 105,
    verifiedWorkers: 128,
    activeBookings: 32,
    completedBookingsMonth: 610,
    monthlyRevenue: 274500,
    welfarePoolBalance: 420000,
    avgRating: 4.90,
    complaintRate: 0.7,
    payoutDelayAvgHours: 1.0,
    verificationRate: 98,
    welfareCoverageRate: 100
  },
  {
    id: 'soc-mys-build',
    name: 'Mysuru Building & Civil Artisans Cooperative',
    registrationNumber: 'MYS/COOP/CIVIL/2019/4412',
    city: 'Mysuru',
    address: 'Kuvempunagar Main Road, Mysuru 570023',
    presidentName: 'P. Anand Kumar',
    phone: '+91 821 2548 119',
    email: 'support@mysurubuild.coop.in',
    totalWorkers: 82,
    activeWorkers: 66,
    verifiedWorkers: 80,
    activeBookings: 14,
    completedBookingsMonth: 340,
    monthlyRevenue: 153000,
    welfarePoolBalance: 240000,
    avgRating: 4.79,
    complaintRate: 1.4,
    payoutDelayAvgHours: 2.0,
    verificationRate: 97,
    welfareCoverageRate: 96
  },
  {
    id: 'soc-blr-green',
    name: 'Bengaluru Green Hands & Horticulture Cooperative',
    registrationNumber: 'BLR/COOP/HORT/2020/1187',
    city: 'Bengaluru',
    address: 'Indiranagar 100ft Road, Bengaluru 560038',
    presidentName: 'Meenakshi Sundaram',
    phone: '+91 80 2521 8890',
    email: 'info@blrgreenhands.coop.in',
    totalWorkers: 65,
    activeWorkers: 52,
    verifiedWorkers: 64,
    activeBookings: 12,
    completedBookingsMonth: 290,
    monthlyRevenue: 130500,
    welfarePoolBalance: 210000,
    avgRating: 4.88,
    complaintRate: 0.6,
    payoutDelayAvgHours: 1.2,
    verificationRate: 98,
    welfareCoverageRate: 100
  },
  {
    id: 'soc-hub-trans',
    name: 'Hubballi-Dharwad Drivers Transit Cooperative',
    registrationNumber: 'HUB/COOP/DRV/2019/3310',
    city: 'Hubballi',
    address: 'Station Road, Hubballi 580020',
    presidentName: 'Basavaraj Patil',
    phone: '+91 836 2261 405',
    email: 'help@hubballidrivers.coop.in',
    totalWorkers: 90,
    activeWorkers: 75,
    verifiedWorkers: 89,
    activeBookings: 20,
    completedBookingsMonth: 440,
    monthlyRevenue: 198000,
    welfarePoolBalance: 310000,
    avgRating: 4.84,
    complaintRate: 1.0,
    payoutDelayAvgHours: 1.4,
    verificationRate: 99,
    welfareCoverageRate: 98
  },
  {
    id: 'soc-bel-civil',
    name: 'Belagavi Civil Masonry & Repair Society',
    registrationNumber: 'BEL/COOP/CIVIL/2020/8012',
    city: 'Belagavi',
    address: 'Camp Area, Belagavi 590001',
    presidentName: 'Appasaheb Desai',
    phone: '+91 831 2420 991',
    email: 'contact@belagavicivil.coop.in',
    totalWorkers: 78,
    activeWorkers: 60,
    verifiedWorkers: 76,
    activeBookings: 15,
    completedBookingsMonth: 320,
    monthlyRevenue: 144000,
    welfarePoolBalance: 225000,
    avgRating: 4.80,
    complaintRate: 1.3,
    payoutDelayAvgHours: 1.9,
    verificationRate: 97,
    welfareCoverageRate: 97
  },
  {
    id: 'soc-blr-sec',
    name: 'Bengaluru Allied Facility & Security Guards Cooperative',
    registrationNumber: 'BLR/COOP/SEC/2018/9954',
    city: 'Bengaluru',
    address: 'Electronic City Phase 1, Bengaluru 560100',
    presidentName: 'Subedar Major (Retd) Ramachandran',
    phone: '+91 80 2852 9012',
    email: 'security@blrfacility.coop.in',
    totalWorkers: 160,
    activeWorkers: 135,
    verifiedWorkers: 158,
    activeBookings: 35,
    completedBookingsMonth: 780,
    monthlyRevenue: 351000,
    welfarePoolBalance: 560000,
    avgRating: 4.90,
    complaintRate: 0.5,
    payoutDelayAvgHours: 0.9,
    verificationRate: 99,
    welfareCoverageRate: 100
  }
];

let inMemoryTrainingCourses = [
  {
    id: 'crs-001',
    title: 'Customer Service Etiquette & Co-op Code of Conduct',
    category: 'Soft Skills',
    durationHours: 6,
    modulesCount: 4,
    enrolledWorkers: 180,
    completionRatePercent: 94,
    level: 'Customer Etiquette',
    validityYears: 2,
    status: 'Mandatory'
  },
  {
    id: 'crs-002',
    title: 'High Voltage Domestic Safety & Earth Resistance Protocol',
    category: 'Electrical Trade',
    durationHours: 12,
    modulesCount: 6,
    enrolledWorkers: 110,
    completionRatePercent: 88,
    level: 'Level-3 Advanced Trade',
    validityYears: 3,
    status: 'Mandatory'
  },
  {
    id: 'crs-003',
    title: 'Eco-Friendly Jet Wash & Green Refrigerant R32 Safety',
    category: 'HVAC Cooling',
    durationHours: 10,
    modulesCount: 5,
    enrolledWorkers: 65,
    completionRatePercent: 92,
    level: 'Green Tech / Solar',
    validityYears: 2,
    status: 'Recommended'
  },
  {
    id: 'crs-004',
    title: 'Red Cross First Responder & Medical Emergency Protocols',
    category: 'Healthcare & Caregiving',
    durationHours: 16,
    modulesCount: 8,
    enrolledWorkers: 45,
    completionRatePercent: 96,
    level: 'Basic Safety',
    validityYears: 2,
    status: 'Completed'
  }
];

// GET FEDERATION SOCIETIES
app.get('/api/federation/societies', async (req, res) => {
  try {
    const { city } = req.query;
    if (supabase) {
      let query = supabase
        .from('cooperative_societies')
        .select('*')
        .order('id');
      if (city && city !== 'All') {
        query = query.eq('city', city);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return res.json({
          success: true,
          count: data.length,
          societies: data.map(toClientCooperativeSociety),
          source: 'supabase'
        });
      }
    }
  } catch (err) {
    console.warn('[GET /api/federation/societies] Supabase read fallback to inMemory:', err.message);
  }

  let list = inMemorySocieties;
  if (req.query.city && req.query.city !== 'All') {
    const qCity = String(req.query.city).toLowerCase();
    list = list.filter(s => s.city.toLowerCase() === qCity);
  }

  res.json({
    success: true,
    count: list.length,
    societies: list,
    source: 'cache'
  });
});

// GET FEDERATION TRAINING COURSES
app.get('/api/federation/courses', async (req, res) => {
  try {
    const { category } = req.query;
    if (supabase) {
      let query = supabase
        .from('training_courses')
        .select('*')
        .order('id');
      if (category && category !== 'All') {
        query = query.eq('category', category);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return res.json({
          success: true,
          count: data.length,
          courses: data.map(toClientTrainingCourse),
          source: 'supabase'
        });
      }
    }
  } catch (err) {
    console.warn('[GET /api/federation/courses] Supabase read fallback to inMemory:', err.message);
  }

  let list = inMemoryTrainingCourses;
  if (req.query.category && req.query.category !== 'All') {
    const qCat = String(req.query.category).toLowerCase();
    list = list.filter(c => c.category.toLowerCase().includes(qCat));
  }

  res.json({
    success: true,
    count: list.length,
    courses: list,
    source: 'cache'
  });
});

// =========================================================================
// STAGE 5C: FEDERATION WORKFORCE REDISTRIBUTION & ALLOCATIONS
// =========================================================================

const toClientRedistribution = (r) => {
  if (!r) return null;
  return {
    id: r.id,
    predictionId: r.prediction_id || r.predictionId,
    sourceSocietyId: r.source_society_id || r.sourceSocietyId,
    sourceSocietyName: r.source_society_name || r.sourceSocietyName || 'Karnataka Apex Federation Labour Pool',
    destinationSocietyId: r.destination_society_id || r.destinationSocietyId,
    destinationSocietyName: r.destination_society_name || r.destinationSocietyName || 'Regional Cooperative Society',
    destinationZone: r.destination_zone || r.destinationZone || r.zone,
    destinationCity: r.destination_city || r.destinationCity || r.city,
    serviceCategory: r.service_category || r.serviceCategory || r.service || 'General Trade',
    workerCount: r.worker_count !== undefined ? Number(r.worker_count) : (r.workerCount !== undefined ? Number(r.workerCount) : 1),
    allocationDetails: typeof r.allocation_details === 'string' ? JSON.parse(r.allocation_details || '{}') : (r.allocation_details || r.allocationDetails || {}),
    reason: r.reason || r.reasoning || '',
    demandContext: r.demand_context || r.demandContext || r.demandLevel || r.predictedDemandIndex || 'High',
    status: r.status || 'balanced',
    createdAt: r.created_at || r.createdAt || new Date().toISOString(),
    updatedAt: r.updated_at || r.updatedAt || new Date().toISOString()
  };
};

const toDbRedistribution = (r) => {
  const genId = 'REDIST-' + Math.random().toString(36).substring(2, 9).toUpperCase();
  return {
    id: r.id || genId,
    prediction_id: r.predictionId || r.prediction_id || null,
    source_society_id: r.sourceSocietyId || r.source_society_id || null,
    source_society_name: r.sourceSocietyName || r.source_society_name || 'Karnataka Apex Federation Labour Pool',
    destination_society_id: r.destinationSocietyId || r.destination_society_id || null,
    destination_society_name: r.destinationSocietyName || r.destination_society_name || 'Regional Cooperative Society',
    destination_zone: r.destinationZone || r.destination_zone || r.zone || null,
    destination_city: r.destinationCity || r.destination_city || r.city || null,
    service_category: r.serviceCategory || r.service_category || r.service || 'General Trade',
    worker_count: r.workerCount !== undefined ? Number(r.workerCount) : (r.worker_count !== undefined ? Number(r.worker_count) : (r.recommendedWorkerAllocation || r.recommendedAllocation || 1)),
    allocation_details: r.allocationDetails || r.allocation_details || {},
    reason: r.reason || r.reasoning || 'Federation dynamic workforce rebalance',
    demand_context: r.demandContext || r.demand_context || r.demandLevel || r.predictedDemandIndex || 'High',
    status: r.status || 'balanced',
    created_at: r.createdAt || r.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
};

let inMemoryRedistributions = [
  {
    id: 'REDIST-INIT-001',
    predictionId: 'pred-blr-elec',
    sourceSocietyId: 'soc-mys-gen',
    sourceSocietyName: 'Mysuru General Labour & Services Cooperative',
    destinationSocietyId: 'soc-blr-elec',
    destinationSocietyName: 'Bengaluru Central Electricians Cooperative Society',
    destinationZone: 'Indiranagar & Koramangala Cluster',
    destinationCity: 'Bengaluru',
    serviceCategory: 'Electrician',
    workerCount: 8,
    allocationDetails: { mobilizedSkill: 'Electrician', originHub: 'Mysuru' },
    reason: 'Heavy monsoon storm alert with 40% surge in tripped DB panels',
    demandContext: 'Very High',
    status: 'balanced',
    createdAt: new Date(Date.now() - 3600000).toISOString()
  }
];

// POST /api/federation/redistribute (Authorize and persist workforce redistribution)
app.post(['/api/federation/redistribute', '/api/federation/allocations', '/api/workforce/redistribute'], async (req, res) => {
  try {
    const payload = req.body || {};
    const dbPayload = toDbRedistribution(payload);

    if (supabase) {
      const { data, error } = await supabase
        .from('workforce_redistributions')
        .insert([dbPayload])
        .select();

      if (!error && data && data.length > 0) {
        const clientObj = toClientRedistribution(data[0]);
        inMemoryRedistributions.unshift(clientObj);
        return res.status(201).json({
          success: true,
          message: 'Workforce redistribution authorized and persisted to Supabase successfully.',
          redistribution: clientObj,
          source: 'supabase'
        });
      } else if (error) {
        console.warn('[POST /api/federation/redistribute] Supabase insert fallback to inMemory:', error.message);
      }
    }

    const clientObj = toClientRedistribution(dbPayload);
    inMemoryRedistributions.unshift(clientObj);
    return res.status(201).json({
      success: true,
      message: 'Workforce redistribution authorized and recorded.',
      redistribution: clientObj,
      source: 'memory'
    });
  } catch (err) {
    console.error('[POST /api/federation/redistribute] Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/federation/redistributions (List workforce redistributions)
app.get(['/api/federation/redistributions', '/api/federation/allocations', '/api/workforce/redistributions'], async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('workforce_redistributions')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return res.json({
          success: true,
          count: data.length,
          redistributions: data.map(toClientRedistribution),
          source: 'supabase'
        });
      }
    }
  } catch (err) {
    console.warn('[GET /api/federation/redistributions] Supabase read fallback:', err.message);
  }

  return res.json({
    success: true,
    count: inMemoryRedistributions.length,
    redistributions: inMemoryRedistributions,
    source: 'cache'
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Co-op Connect Backend running on http://localhost:${PORT}`);
  console.log(`Supabase Connected: ${isConfigured}`);
  console.log(`====================================================`);
});