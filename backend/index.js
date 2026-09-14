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
      is_verified: body.isVerified !== undefined ? Boolean(body.isVerified) : true,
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

    if (error && (error.message?.includes('latitude') || error.message?.includes('longitude'))) {
      console.warn('[POST /api/workers] Notice: Remote Supabase database is missing latitude/longitude columns. Retrying without coordinate columns. Run backend/stage2_geolocation_patch.sql to enable persistence.');
      delete rowToInsert.latitude;
      delete rowToInsert.longitude;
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

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Co-op Connect Backend running on http://localhost:${PORT}`);
  console.log(`Supabase Connected: ${isConfigured}`);
  console.log(`====================================================`);
});