// PWA & Offline Engine Types

export type NetworkStatusType = 
  | 'online' 
  | 'weak_connection' 
  | 'offline' 
  | 'syncing' 
  | 'sync_complete' 
  | 'sync_failed';

export type SyncItemStatus = 'synced' | 'pending' | 'syncing' | 'failed' | 'conflict';

export type OfflineActionType =
  | 'CREATE_BOOKING'
  | 'UPDATE_BOOKING_STATUS'
  | 'ACCEPT_JOB'
  | 'REJECT_JOB'
  | 'START_TRAVEL'
  | 'MARK_ARRIVED'
  | 'START_WORK'
  | 'ADD_DIAGNOSIS'
  | 'REQUEST_EXTRA_WORK'
  | 'UPLOAD_BEFORE_PHOTO'
  | 'UPLOAD_AFTER_PHOTO'
  | 'MARK_WORK_COMPLETE'
  | 'ADD_RATING'
  | 'SUBMIT_CUSTOMER_FEEDBACK'
  | 'SUBMIT_WORKER_FEEDBACK'
  | 'RAISE_COMPLAINT'
  | 'UPDATE_WORKER_AVAILABILITY'
  | 'SUBMIT_LEAVE_REQUEST'
  | 'SAVE_DRAFT_WELFARE_CLAIM'
  | 'UPDATE_WELFARE_CLAIM'
  | 'RESOLVE_GRIEVANCE'
  | 'SAVE_DRAFT_INSTITUTIONAL_REQUEST'
  | 'RECORD_CASH_PAYMENT'
  | 'CREATE_WORKER'
  | 'UPDATE_WORKER_PROFILE'
  | 'UPDATE_WORKER_VERIFICATION'
  | 'UPDATE_SERVICE_RATE'
  | 'CREATE_WORKFORCE_REDISTRIBUTION';

export interface OfflineActionRecord {
  localId: string;
  serverId?: string;
  idempotencyKey: string;
  actionType: OfflineActionType;
  relatedEntityId: string; // e.g. bookingId, jobId, claimId
  relatedEntityType: 'booking' | 'job' | 'photo' | 'worker' | 'service' | 'welfare' | 'institution' | 'federation';
  payload: Record<string, any>;
  syncStatus: SyncItemStatus;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt?: string;
  retryCount: number;
  deviceTimestamp: number;
  errorReason?: string;
  conflictDetails?: {
    serverVersion?: Record<string, any>;
    localVersion?: Record<string, any>;
    explanation?: string;
  };
}

export interface PendingPhotoUpload {
  localId: string;
  bookingOrJobId: string;
  photoType: 'before_photo' | 'after_photo' | 'complaint_evidence' | 'issue_photo';
  userRole: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string; // compressed base64 data url
  createdAt: string;
  syncStatus: SyncItemStatus;
  retryCount: number;
  errorReason?: string;
}

export interface SyncHistoryEntry {
  id: string;
  timestamp: string;
  actionType: OfflineActionType | 'BATCH_SYNC' | 'CONFLICT_RESOLVED';
  relatedEntityId: string;
  status: 'success' | 'failed' | 'conflict_detected';
  summary: string;
  details?: string;
}

export interface StorageBreakdown {
  totalEstimatedBytes: number;
  totalEstimatedFormatted: string;
  cachedBookingsCount: number;
  cachedWorkerJobsCount: number;
  pendingPhotosCount: number;
  pendingActionsCount: number;
  cachedCategoriesCount: number;
  cachedTrainingCount: number;
  syncHistoryCount: number;
}
