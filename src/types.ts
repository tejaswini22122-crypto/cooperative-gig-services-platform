export type UserRole = 
  | 'customer' 
  | 'worker' 
  | 'society_admin' 
  | 'federation_admin' 
  | 'institutional' 
  | 'welfare_officer'
  | 'admin'; // backwards compatible alias for society_admin

export type LanguageCode = 'en' | 'kn' | 'hi' | 'te' | 'ta' | 'ml' | 'mr' | 'bn';

export type DeviceMode = 'mobile' | 'tablet' | 'desktop';

export interface ServiceCategory {
  id: string;
  name: string;
  nameHi: string;
  nameKn?: string;
  icon: string;
  description: string;
  basePrice: number;
  priceRange?: string; // e.g. "₹250 - ₹600"
  expectedDuration?: string; // e.g. "45 - 90 mins"
  warranty?: string; // e.g. "30 Days Cooperative Warranty"
  priceUnit: string;
  isPopular?: boolean;
  isEmergency?: boolean;
  workerCount: number;
  avgRating: number;
  subcategories: string[];
  commonTasks?: string[];
  requiredSkills?: string[];
  availableSlots?: string[];
}

export interface WorkerCertification {
  title: string;
  issuer: string; // e.g. "National Skill Training Institute, Bengaluru"
  issueDate: string;
  verified: boolean;
  certificateNumber: string;
  expiryDate?: string;
}

export interface WorkerWelfareInfo {
  insuranceActive: boolean;
  insuranceScheme: string; // "Comprehensive Cooperative Health Cover"
  policyNumber: string;
  validTill: string;
  cooperativeSociety: string;
  membershipId: string;
  welfareFundBalance: number; // e.g. ₹4,850
  accidentCoverage: string; // "₹5,00,000"
  pensionEnrolled: boolean; // "Cooperative Pension Plan"
  childrenScholarshipEligible: boolean;
  emergencyAssistanceAvailable?: boolean;
}

export interface WorkerReview {
  id: string;
  customerName: string;
  customerLocation: string;
  rating: number;
  date: string;
  comment: string;
  serviceCategory: string;
  tags?: string[];
  workerRatingOfCustomer?: number;
}

export interface Worker {
  id: string;
  name: string;
  nameHi: string;
  nameKn?: string;
  phone: string;
  avatar: string;
  gender: 'male' | 'female' | 'other';
  city: 'Bengaluru' | 'Mysuru' | 'Hubballi' | 'Belagavi';
  cooperativeSociety: string;
  societyRegNo: string;
  primarySkill: string;
  skills: string[];
  experienceYears: number;
  rating: number;
  totalReviews: number;
  completedJobs: number;
  distanceKm: number;
  latitude?: number;
  longitude?: number;
  etaMins: number;
  baseRatePerHour: number;
  isAvailable: boolean;
  isVerified: boolean;
  verificationStatus?: 'Pending' | 'Verified' | 'Rejected';
  verificationBadge: 'Verified Member' | 'Cooperative Master' | 'Certified Professional' | 'Government Verified' | 'Skill India Certified';
  languages: string[];
  serviceArea: string;
  about: string;
  certifications: WorkerCertification[];
  welfare: WorkerWelfareInfo;
  reviews: WorkerReview[];
  emergencyAvailable?: boolean;
  fairAllocationScores?: {
    skillScore: number;
    distanceScore: number;
    availabilityScore: number;
    reliabilityScore: number;
    fairOpportunityScore: number;
  };
  totalEarnings?: {
    today: number;
    week: number;
    month: number;
    pendingPayout: number;
    completedPayout: number;
  };
}

export type BookingStatus = 
  | 'confirmed'
  | 'assigned'
  | 'on_the_way'
  | 'arrived'
  | 'service_started'
  | 'additional_approval_pending'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface BookingPriceBreakdown {
  baseLabour: number;
  estimatedHours: number;
  materialEstimated: number;
  cooperativeSocietyShare?: number; // ₹60
  welfareFundContribution?: number; // ₹30
  cooperativeWelfareFund?: number; // alias
  technologyCost?: number; // ₹30
  emergencyReserve?: number; // ₹30
  workerWage?: number; // ₹450
  total: number; // ₹600 standard customer payment
  privateAppComparisonTotal?: number; // e.g. ₹950
  platformGovtFee?: number;
  gstTax?: number;
  workerExpectedPayout?: number;
}

export interface AdditionalWorkRequest {
  id: string;
  diagnosis: string;
  reason: string;
  beforePhotoUrl?: string;
  additionalLabourCost: number;
  materialCost: number;
  totalAdditional: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string; // e.g. "COOP-2026-8902"
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerLatitude?: number;
  customerLongitude?: number;
  city: 'Bengaluru' | 'Mysuru' | 'Hubballi' | 'Belagavi';
  workerId: string;
  workerName: string;
  workerPhone: string;
  workerAvatar: string;
  cooperativeSociety: string;
  serviceId: string;
  serviceName: string;
  subService: string;
  subServices?: string[];
  bookingDate: string;
  timeSlot: string;
  instructions?: string;
  problemDescription?: string;
  photoUrl?: string;
  audioNote?: boolean;
  isEmergency?: boolean;
  isRecurring?: boolean;
  recurringFrequency?: 'Daily' | 'Weekly' | 'Bi-Weekly' | 'Monthly';
  materialsOption?: 'Provide my own' | 'Worker brings cooperative certified parts';
  status: BookingStatus;
  otp: string; // 4-digit start OTP
  pricing: BookingPriceBreakdown;
  additionalWork?: AdditionalWorkRequest;
  paymentStatus: 'pending' | 'paid_online' | 'cash_on_delivery';
  paymentMethod?: 'UPI' | 'RuPay Card' | 'Net Banking' | 'Wallet' | 'Cash';
  transactionId?: string;
  timeline: {
    confirmedAt: string;
    assignedAt?: string;
    onTheWayAt?: string;
    arrivedAt?: string;
    startedAt?: string;
    completedAt?: string;
  };
  rating?: {
    stars: number;
    feedback: string;
    tags: string[];
    tipAmount?: number;
    photoUrl?: string;
    workerRatingOfCustomer?: number;
    createdAt: string;
  };
}

export interface CooperativeSociety {
  id: string;
  name: string;
  registrationNumber: string;
  city: 'Bengaluru' | 'Mysuru' | 'Hubballi' | 'Belagavi';
  address: string;
  presidentName: string;
  phone: string;
  email: string;
  totalWorkers: number;
  activeWorkers: number;
  verifiedWorkers: number;
  activeBookings: number;
  completedBookingsMonth: number;
  monthlyRevenue: number;
  welfarePoolBalance: number;
  avgRating: number;
  complaintRate: number; // %
  payoutDelayAvgHours: number;
  verificationRate: number; // %
  welfareCoverageRate: number; // %
}

export interface InstitutionalWorkOrder {
  id: string;
  workOrderCode: string;
  institutionId: string;
  institutionName: string;
  facilityType: 'Apartment Complex' | 'School' | 'Hospital' | 'Corporate Tech Park' | 'Gram Panchayat';
  city: 'Bengaluru' | 'Mysuru' | 'Hubballi' | 'Belagavi';
  locationAddress: string;
  serviceCategory: string;
  title: string;
  description: string;
  contractType: 'AMC Annual' | 'Monthly Recurring' | 'Bulk One-Time';
  assignedSocietyId: string;
  assignedSocietyName: string;
  assignedWorkerCount: number;
  slaResponseTimeHours: number;
  status: 'Active' | 'In Progress' | 'Scheduled' | 'Pending Invoice' | 'Completed';
  billingAmount: number;
  startDate: string;
  nextScheduledDate: string;
}

export interface WelfareClaim {
  id: string;
  claimCode: string;
  workerId: string;
  workerName: string;
  cooperativeSociety: string;
  claimType: 'Hospitalization / Medical' | 'Accident Cover' | 'Maternity / Paternity' | 'Children Education Scholarship' | 'Emergency Hardship Loan';
  requestedAmount: number;
  approvedAmount: number;
  submissionDate: string;
  status: 'Under Review' | 'Documents Verified' | 'Approved & Disbursed' | 'Needs Attention' | 'Rejected';
  assignedOfficer: string;
  hospitalName?: string;
  notes?: string;
}

export interface CooperativeGrievance {
  id: string;
  bookingCode: string;
  complainantName: string;
  complainantType: 'customer' | 'worker' | 'institution';
  cooperativeSociety: string;
  issueCategory: 'Punctuality & Delay' | 'Pricing Dispute' | 'Workmanship Rework' | 'Safety / Conduct' | 'Welfare Payout Delay';
  description: string;
  evidenceUrl?: string;
  status: 'open' | 'under_review' | 'resolved' | 'escalated_to_federation';
  priority: 'High' | 'Medium' | 'Low';
  createdAt: string;
  assignedOfficer: string;
  resolutionNote?: string;
  customerResponse?: string;
  workerResponse?: string;
}

export interface AIDemandPrediction {
  id: string;
  serviceCategory: string;
  service?: string;
  zone: string;
  city: 'Bengaluru' | 'Mysuru' | 'Hubballi' | 'Belagavi' | string;
  currentWorkersAvailable: number;
  availableWorkers?: number;
  predictedDemandIndex: 'High' | 'Very High' | 'Moderate' | 'Normal' | string;
  projectedBookingsNext48h: number;
  currentDemand?: number;
  predictedDemand?: number;
  recommendedWorkerAllocation: number;
  recommendedAllocation?: number;
  skillShortageCount: number;
  shortage?: number;
  confidence?: string;
  reasoning?: string;
  timeHorizon: 'Next 24h' | 'Next 48h' | 'Next 7 Days' | 'Next 30 Days' | string;
  reason: string;
  trainingRecommendation: string;
  actionStatus: 'recommended' | 'alert_sent' | 'balanced';
  demandLevel?: 'High' | 'Very High' | 'Moderate' | 'Normal' | string;
  locality?: string;
  timeframe?: string;
  predictedBookings?: number;
  surgePercentage?: number;
  recommendedWorkers?: number;
}

export interface TrainingCourse {
  id: string;
  title: string;
  category: string;
  durationHours: number;
  modulesCount: number;
  enrolledWorkers: number;
  completionRatePercent: number;
  level: 'Basic Safety' | 'Customer Etiquette' | 'Level-3 Advanced Trade' | 'Green Tech / Solar';
  validityYears: number;
  status: 'Mandatory' | 'Recommended' | 'Completed';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'booking' | 'payout' | 'welfare' | 'alert' | 'approval' | 'training';
  read: boolean;
  channel: 'Push' | 'SMS' | 'WhatsApp' | 'Email';
}

export interface WorkforceRedistribution {
  id: string;
  predictionId?: string;
  sourceSocietyId?: string;
  sourceSocietyName: string;
  destinationSocietyId?: string;
  destinationSocietyName: string;
  destinationZone?: string;
  destinationCity?: string;
  serviceCategory: string;
  workerCount: number;
  allocationDetails?: Record<string, any>;
  reason: string;
  demandContext?: string;
  status: 'dispatched' | 'in_transit' | 'balanced' | 'completed';
  createdAt: string;
}

