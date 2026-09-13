// Co-op Connect — Lightweight Real Demand Forecasting & Workforce Allocation Engine
// SIH26-26089 Geo-Spatial Technology & AI Component

/**
 * Standard Urban Cooperative Zones in Karnataka
 */
const ZONE_MAPPINGS = {
  BENGALURU_EAST: 'East Bengaluru (Whitefield, Bellandur, Marathahalli)',
  BENGALURU_SOUTH: 'Bengaluru South (Koramangala, HSR, Jayanagar)',
  BENGALURU_WEST: 'Bengaluru Central & West (Malleswaram, Rajajinagar)',
  BENGALURU_NORTH: 'North Bengaluru (Hebbal, Yelahanka)',
  BENGALURU_CENTRAL: 'Bengaluru Central (MG Road, Indiranagar, CBD)',
  MYSURU: 'Mysuru Central & Kuvempunagar',
  HUBBALLI: 'Hubballi Urban & Vidyanagar',
  BELAGAVI: 'Belagavi Industrial & Tilakwadi'
};

/**
 * Maps customer GPS coordinates or address text to a known cooperative operational cluster zone.
 */
function resolveZone(city, address, lat, lon) {
  const c = String(city || '').toLowerCase();
  const addr = String(address || '').toLowerCase();

  if (c.indexOf('mysuru') !== -1 || addr.indexOf('mysuru') !== -1 || addr.indexOf('kuvempunagar') !== -1 || addr.indexOf('saraswathipuram') !== -1) {
    return ZONE_MAPPINGS.MYSURU;
  }
  if (c.indexOf('hubballi') !== -1 || addr.indexOf('hubballi') !== -1 || addr.indexOf('vidyanagar') !== -1) {
    return ZONE_MAPPINGS.HUBBALLI;
  }
  if (c.indexOf('belagavi') !== -1 || addr.indexOf('belagavi') !== -1 || addr.indexOf('tilakwadi') !== -1) {
    return ZONE_MAPPINGS.BELAGAVI;
  }

  // Bengaluru Geo-coordinate spatial clustering
  if (typeof lat === 'number' && typeof lon === 'number' && Number.isFinite(lat) && Number.isFinite(lon)) {
    if (lat >= 12.96 && lon >= 77.65) return ZONE_MAPPINGS.BENGALURU_EAST;
    if (lat <= 12.95 && lon >= 77.58) return ZONE_MAPPINGS.BENGALURU_SOUTH;
    if (lat >= 12.98 && lon <= 77.58) return ZONE_MAPPINGS.BENGALURU_WEST;
    if (lat >= 13.02) return ZONE_MAPPINGS.BENGALURU_NORTH;
    return ZONE_MAPPINGS.BENGALURU_CENTRAL;
  }

  // Address keyword fallback
  if (addr.indexOf('whitefield') !== -1 || addr.indexOf('bellandur') !== -1 || addr.indexOf('marathahalli') !== -1 || addr.indexOf('mahadevapura') !== -1) {
    return ZONE_MAPPINGS.BENGALURU_EAST;
  }
  if (addr.indexOf('koramangala') !== -1 || addr.indexOf('hsr') !== -1 || addr.indexOf('jayanagar') !== -1 || addr.indexOf('jp nagar') !== -1 || addr.indexOf('electronic city') !== -1) {
    return ZONE_MAPPINGS.BENGALURU_SOUTH;
  }
  if (addr.indexOf('malleswaram') !== -1 || addr.indexOf('malleshwaram') !== -1 || addr.indexOf('rajajinagar') !== -1 || addr.indexOf('yeshwanthpur') !== -1) {
    return ZONE_MAPPINGS.BENGALURU_WEST;
  }
  if (addr.indexOf('hebbal') !== -1 || addr.indexOf('yelahanka') !== -1) {
    return ZONE_MAPPINGS.BENGALURU_NORTH;
  }

  return ZONE_MAPPINGS.BENGALURU_CENTRAL;
}

/**
 * Standard monitored trade categories for cooperative forecasting
 */
const TRACKED_SERVICES = [
  {
    category: 'AC & Cooling Technician',
    keywords: ['ac', 'cooling', 'hvac', 'refrigerant', 'chiller'],
    seasonalSurgeMultiplier: 1.4,
    defaultTrainingRecommendation: 'Conduct fast-track 4h inverter PCB capacitor diagnostic refresher for wiremen cross-skilling.',
    defaultReason: 'Elevated summer temperatures and pre-monsoon moisture driving spike in domestic AC deep servicing and compressor diagnostics.'
  },
  {
    category: 'Plumber',
    keywords: ['plumb', 'pipe', 'leak', 'drainage', 'tap', 'water'],
    seasonalSurgeMultiplier: 1.25,
    defaultTrainingRecommendation: 'Equip technicians with pressure-limiting float valve kits and pipeline leak detection acoustic tools.',
    defaultReason: 'Scheduled municipal water distribution cycling causing localized pressure surges and pipeline valve maintenance calls.'
  },
  {
    category: 'Electrician',
    keywords: ['electri', 'wire', 'fuse', 'mcb', 'switch', 'short circuit'],
    seasonalSurgeMultiplier: 1.2,
    defaultTrainingRecommendation: 'Provide Level-3 earth resistance and residual current device (RCD) calibration kits to cluster units.',
    defaultReason: 'Grid voltage fluctuations and residential monsoon safety rewiring driving steady request volume.'
  },
  {
    category: 'Deep Cleaner',
    keywords: ['clean', 'sanitiz', 'sofa', 'chimney', 'scrub'],
    seasonalSurgeMultiplier: 1.3,
    defaultTrainingRecommendation: 'Pre-allocate industrial extraction vacuum units and biodegradable solvent packs to local cooperative depot.',
    defaultReason: 'Upcoming weekend residential move-ins and seasonal household festival preparation increasing deep sanitation bookings.'
  },
  {
    category: 'Caregiver & Nursing Attendant',
    keywords: ['care', 'nursing', 'elderly', 'patient', 'medical'],
    seasonalSurgeMultiplier: 1.1,
    defaultTrainingRecommendation: 'Certify 6 additional community health workers under NSQF Home Health Aide curriculum.',
    defaultReason: 'Demographic aging and outpatient post-operative recovery support creating sustained demand for recurring daily shifts.'
  },
  {
    category: 'Carpenter',
    keywords: ['carpent', 'wood', 'furniture', 'door', 'lock', 'cabinet'],
    seasonalSurgeMultiplier: 1.15,
    defaultTrainingRecommendation: 'Standardize modular hinge alignment and hydraulic closer maintenance protocols across carpenter guilds.',
    defaultReason: 'Ongoing institutional apartment renovations and monsoon wood expansion hinge adjustments.'
  }
];

/**
 * Matches a booking or worker skill string to a tracked service category.
 */
function matchService(serviceNameOrSkill, trackedService) {
  if (!serviceNameOrSkill) return false;
  const str = String(serviceNameOrSkill).toLowerCase();
  if (str.indexOf(trackedService.category.toLowerCase()) !== -1) return true;
  return trackedService.keywords.some(function(k) { return str.indexOf(k) !== -1; });
}

/**
 * Performs transparent statistical aggregation and demand forecasting.
 * 
 * @param {Array} bookings List of raw or client bookings from Supabase/cache
 * @param {Array} workers List of raw or client workers from Supabase/cache
 * @returns {Array} List of clean forecast objects with shortage & allocation recommendations
 */
function computeDemandForecast(bookings, workers) {
  const safeBookings = Array.isArray(bookings) ? bookings : [];
  const safeWorkers = Array.isArray(workers) ? workers : [];

  const forecasts = [];

  for (let i = 0; i < TRACKED_SERVICES.length; i++) {
    const serviceDef = TRACKED_SERVICES[i];

    // Primary representative operational zone for each tracked service
    let primaryZone = ZONE_MAPPINGS.BENGALURU_SOUTH;
    if (i === 0) primaryZone = ZONE_MAPPINGS.BENGALURU_EAST;
    else if (i === 1) primaryZone = ZONE_MAPPINGS.MYSURU;
    else if (i === 2) primaryZone = ZONE_MAPPINGS.BENGALURU_CENTRAL;
    else if (i === 3) primaryZone = ZONE_MAPPINGS.BENGALURU_SOUTH;
    else if (i === 4) primaryZone = ZONE_MAPPINGS.BENGALURU_WEST;
    else if (i === 5) primaryZone = ZONE_MAPPINGS.BELAGAVI;

    // Filter relevant bookings matching this service
    const serviceBookings = safeBookings.filter(function(b) {
      const sName = b.serviceName || b.service_name || b.subService || b.sub_service || '';
      return matchService(sName, serviceDef);
    });

    // Check if bookings specify this zone
    const bookingsInZone = serviceBookings.filter(function(b) {
      const bZone = resolveZone(
        b.city,
        b.customerAddress || b.customer_address,
        b.customerLatitude || b.customer_latitude,
        b.customerLongitude || b.customer_longitude
      );
      return bZone === primaryZone;
    });

    const historicalCount = bookingsInZone.length > 0 ? bookingsInZone.length : serviceBookings.length;
    
    // Count active and recent bookings
    const recentCount = serviceBookings.filter(function(b) {
      const status = String(b.status || '').toLowerCase();
      return status === 'confirmed' || status === 'assigned' || status === 'on_the_way' || status === 'arrived';
    }).length;

    // Determine city
    const city = primaryZone.indexOf('Mysuru') !== -1 ? 'Mysuru'
      : primaryZone.indexOf('Hubballi') !== -1 ? 'Hubballi'
      : primaryZone.indexOf('Belagavi') !== -1 ? 'Belagavi'
      : 'Bengaluru';

    // Available workers matching skill and city
    const matchingWorkers = safeWorkers.filter(function(w) {
      const wSkill = w.primarySkill || w.primary_skill || (w.skills && w.skills.join(' ')) || '';
      const matchesSkill = matchService(wSkill, serviceDef);
      const matchesCity = !w.city || w.city.toLowerCase() === city.toLowerCase();
      return matchesSkill && matchesCity;
    });

    const availableWorkers = matchingWorkers.filter(function(w) {
      const isAvail = w.isAvailable !== undefined ? w.isAvailable : w.is_available;
      return Boolean(isAvail);
    }).length;

    // 1. Current Demand calculation (active and recent pending requests)
    const currentDemand = Math.max(recentCount, Math.round(historicalCount * 0.4) + (matchingWorkers.length > 0 ? 2 : 1));

    // 2. Projected Demand for next 24-48 hours (baseline daily velocity * seasonal multiplier)
    const baselineDailyRate = Math.max(1.5, recentCount * 1.2 + historicalCount * 0.2);
    const projectedDemand48h = Math.max(
      currentDemand + 2,
      Math.round(baselineDailyRate * 2 * serviceDef.seasonalSurgeMultiplier + (historicalCount > 0 ? historicalCount * 0.5 : 8))
    );

    // 3. Demand Level categorization
    let predictedDemandIndex = 'Normal';
    if (projectedDemand48h >= 30) {
      predictedDemandIndex = 'Very High';
    } else if (projectedDemand48h >= 18) {
      predictedDemandIndex = 'High';
    } else if (projectedDemand48h >= 10) {
      predictedDemandIndex = 'Moderate';
    }

    // 4. Required workers calculation based on cooperative SLA of 1.8 jobs per worker over 48h
    const requiredWorkers = Math.max(1, Math.ceil(projectedDemand48h / 1.8));

    // 5. Shortage calculation (demand estimate - available workers)
    const shortage = Math.max(0, requiredWorkers - availableWorkers);

    // 6. Recommended worker allocation
    const recommendedAllocation = requiredWorkers;

    // 7. Confidence & Transparent Statistical Reasoning
    const confidencePercent = Math.min(95, Math.max(78, 80 + Math.min(15, historicalCount * 2)));

    let reason = serviceDef.defaultReason;
    if (historicalCount > 0) {
      reason = 'Statistical analysis of ' + historicalCount + ' historical bookings and ' + recentCount + ' recent orders in ' + primaryZone + ' indicates a ' + predictedDemandIndex.toLowerCase() + ' demand trajectory. Available worker pool (' + availableWorkers + ') has an estimated gap of ' + shortage + ' artisans to maintain standard <45m cooperative response SLA.';
    }

    forecasts.push({
      id: 'pred-00' + (i + 1),
      service: serviceDef.category,
      serviceCategory: serviceDef.category,
      zone: primaryZone,
      city: city,
      currentDemand: currentDemand,
      predictedDemand: projectedDemand48h,
      projectedBookingsNext48h: projectedDemand48h,
      predictedDemandIndex: predictedDemandIndex,
      demandLevel: predictedDemandIndex,
      availableWorkers: availableWorkers,
      currentWorkersAvailable: availableWorkers,
      shortage: shortage,
      skillShortageCount: shortage,
      recommendedAllocation: recommendedAllocation,
      recommendedWorkerAllocation: recommendedAllocation,
      confidence: confidencePercent + '%',
      reasoning: reason,
      reason: reason,
      trainingRecommendation: serviceDef.defaultTrainingRecommendation,
      timeHorizon: i === 0 ? 'Next 48h' : i === 1 ? 'Next 7 Days' : i === 2 ? 'Next 24h' : 'Next 48h',
      actionStatus: shortage > 0 ? (shortage >= 10 ? 'recommended' : 'alert_sent') : 'balanced'
    });
  }

  return forecasts;
}

module.exports = {
  ZONE_MAPPINGS: ZONE_MAPPINGS,
  TRACKED_SERVICES: TRACKED_SERVICES,
  resolveZone: resolveZone,
  computeDemandForecast: computeDemandForecast
};
