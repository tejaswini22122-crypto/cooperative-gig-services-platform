import React, { useState, useEffect, useCallback } from 'react';
import { UserRole, LanguageCode, Worker, Booking, ServiceCategory, BookingStatus, AppNotification } from './types';
import { MOCK_SERVICES, MOCK_WORKERS, MOCK_BOOKINGS, MOCK_NOTIFICATIONS } from './data/mockData';
import { Header } from './components/common/Header';
import { CustomerApp } from './components/customer/CustomerApp';
import { WorkerApp } from './components/worker/WorkerApp';
import { AdminApp } from './components/admin/AdminApp';
import { FederationAdminApp } from './components/federation/FederationAdminApp';
import { InstitutionalApp } from './components/institutional/InstitutionalApp';
import { WelfareOfficerApp } from './components/welfare/WelfareOfficerApp';
import { PrototypeDocumentationModal } from './components/docs/PrototypeDocumentationModal';
import { NotificationCenterModal } from './components/common/NotificationCenterModal';
import { LanguageProvider } from './context/LanguageContext';

// PWA Offline-First Infrastructure & UI
import { apiLayer } from './services/apiLayer';
import { syncManager } from './services/syncManager';
import { offlineStorage, DB_STORES } from './services/offlineStorage';
import { PWAInstallBanner } from './components/pwa/PWAInstallBanner';
import { ConnectionStatusDrawer } from './components/pwa/ConnectionStatusDrawer';
import { SyncQueueModal } from './components/pwa/SyncQueueModal';
import { ConflictResolutionModal } from './components/pwa/ConflictResolutionModal';
import { StorageManagementModal } from './components/pwa/StorageManagementModal';
import { DeveloperTestPanel } from './components/pwa/DeveloperTestPanel';
import { Wrench, Wifi, WifiOff, CloudUpload } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [currentLang, setCurrentLang] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('coopconnect_language') || localStorage.getItem('sahayogsetu_language');
      const validLangs: LanguageCode[] = ['en', 'kn', 'hi', 'te', 'ta', 'ml', 'mr', 'bn'];
      if (saved && validLangs.includes(saved as LanguageCode)) {
        return saved as LanguageCode;
      }
    } catch {
      // fallback
    }
    return 'en';
  });

  const handleLangChange = (lang: LanguageCode) => {
    setCurrentLang(lang);
    try {
      localStorage.setItem('coopconnect_language', lang);
      document.documentElement.lang = lang;
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = currentLang;
    } catch {
      // ignore
    }
  }, [currentLang]);

  const [workers, setWorkers] = useState<Worker[]>(MOCK_WORKERS);
  const [services, setServices] = useState<ServiceCategory[]>(MOCK_SERVICES);
  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  
  // Modals & Panels
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');

  // PWA UI Modals State
  const [isConnectionDrawerOpen, setIsConnectionDrawerOpen] = useState(false);
  const [isSyncQueueModalOpen, setIsSyncQueueModalOpen] = useState(false);
  const [isConflictModalOpen, setIsConflictModalOpen] = useState(false);
  const [isStorageModalOpen, setIsStorageModalOpen] = useState(false);
  const [isDevTestPanelOpen, setIsDevTestPanelOpen] = useState(false);
  const [activeConflictRecord, setActiveConflictRecord] = useState<any>(null);
  const [pendingQueueCount, setPendingQueueCount] = useState(0);

  // Load and subscribe to persistent offline storage
  const reloadBookings = useCallback(async () => {
    try {
      const localBookings = await apiLayer.getBookings();
      if (localBookings && localBookings.length > 0) {
        setBookings(localBookings);
      }
    } catch (err) {
      console.warn('[App] Local bookings load failed, using in-memory state', err);
    }
  }, []);

  useEffect(() => {
    reloadBookings();

    // Fetch initial workers and services from backend/Supabase with offline fallback
    apiLayer.getWorkers().then((liveWorkers) => {
      if (liveWorkers && liveWorkers.length > 0) setWorkers(liveWorkers);
    });
    apiLayer.getServices().then((liveServices) => {
      if (liveServices && liveServices.length > 0) setServices(liveServices);
    });

    const unsubQueue = syncManager.subscribeQueue((count) => {
      setPendingQueueCount(count);
      reloadBookings();
    });

    const unsubConflicts = syncManager.subscribeConflicts((record) => {
      setActiveConflictRecord(record);
      setIsConflictModalOpen(true);
    });

    return () => {
      unsubQueue();
      unsubConflicts();
    };
  }, [reloadBookings]);

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Handlers for state changes
  const handleAddNewBooking = async (newBooking: Partial<Booking>) => {
    const isOffline = !apiLayer.isOnline();
    const id = newBooking.id || `b-${Date.now()}`;
    const fullBookingWithId: Booking = {
      ...newBooking,
      id,
    } as Booking;

    // If online, immediately persist to Express -> Supabase
    if (!isOffline) {
      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullBookingWithId)
        });
        if (res.ok) {
          const data = await res.json();
          if (data.booking) {
            Object.assign(fullBookingWithId, data.booking);
          }
        }
      } catch (err) {
        console.warn('[App] Online booking submit failed, keeping local draft', err);
      }
    }

    // Save to IndexedDB via offline storage
    await offlineStorage.putOne(DB_STORES.BOOKINGS, {
      ...fullBookingWithId,
      localId: id,
      syncStatus: isOffline ? 'pending' : 'synced',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deviceTimestamp: Date.now()
    });

    if (isOffline) {
      await offlineStorage.enqueueAction({
        idempotencyKey: `idemp_create_booking_${id}`,
        actionType: 'CREATE_BOOKING',
        relatedEntityId: id,
        relatedEntityType: 'booking',
        payload: {
          booking: fullBookingWithId,
          deviceNote: 'Offline booking created by customer'
        }
      });
      await syncManager.notifyQueueChanged();
    }

    setBookings(prev => [fullBookingWithId, ...prev]);

    // Push instant notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: isOffline ? 'Booking Saved Offline' : 'Booking Confirmed',
      message: isOffline
        ? `Order ${fullBookingWithId.bookingCode} saved locally. Will sync automatically when connection restores.`
        : `Work order ${fullBookingWithId.bookingCode} for ${fullBookingWithId.serviceName} submitted to cooperative dispatch.`,
      timestamp: 'Just now',
      type: 'booking',
      read: false,
      channel: isOffline ? 'SMS' : 'Push',
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    if (!bookingId) {
      console.warn('[App] handleUpdateBookingStatus called with empty bookingId');
      return;
    }
    await apiLayer.updateBookingStatus(bookingId, status);

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const updatedTimeline = { ...b.timeline };
          if (status === 'assigned') updatedTimeline.assignedAt = 'Just Now';
          if (status === 'on_the_way') updatedTimeline.onTheWayAt = 'Just Now';
          if (status === 'service_started') updatedTimeline.startedAt = 'Just Now';
          if (status === 'completed') updatedTimeline.completedAt = 'Just Now';

          return {
            ...b,
            status,
            timeline: updatedTimeline,
            syncStatus: apiLayer.isOnline() ? 'synced' : 'pending'
          };
        }
        return b;
      })
    );
  };

  const handleCompletePayment = async (bookingId: string, paymentMethod: any) => {
    if (!bookingId) {
      console.warn('[App] handleCompletePayment called with empty bookingId');
      return;
    }

    const currentB = bookings.find(b => b.id === bookingId);
    const amount = currentB?.pricing?.total || 0;

    try {
      if (paymentMethod === 'Cash') {
        await apiLayer.recordCashPayment(bookingId, amount);
      } else {
        await apiLayer.processOnlinePayment(bookingId, paymentMethod, amount);
      }
    } catch (err) {
      console.warn('[App] Payment sync error:', err);
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              paymentStatus: paymentMethod === 'Cash' ? 'paid_cash' : 'paid_online',
              paymentMethod,
              status: 'completed',
              syncStatus: apiLayer.isOnline() ? 'synced' : 'pending'
            }
          : b
      )
    );

    const paidNotif: AppNotification = {
      id: `notif-pay-${Date.now()}`,
      title: 'Payment Recorded & Escrow Disbursed',
      message: `Payment completed via ${paymentMethod}. Worker wage credited directly with transparent welfare contribution.`,
      timestamp: 'Just now',
      type: 'payout',
      read: false,
      channel: 'SMS',
    };
    setNotifications(prev => [paidNotif, ...prev]);
  };

  const handleSubmitBookingRating = async (bookingId: string, ratingData: any) => {
    if (!bookingId) {
      return;
    }
    await apiLayer.addRating(
      bookingId, 
      ratingData.stars, 
      ratingData.feedback, 
      ratingData.tags || [], 
      ratingData.tipAmount || 0
    );
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              rating: ratingData.stars,
              reviewNotes: ratingData.feedback,
            }
          : b
      )
    );
  };

  const handleAddNewWorker = async (newWorker: Worker) => {
    try {
      const result = await apiLayer.createWorker(newWorker);
      setWorkers([result.worker, ...workers]);
    } catch (err) {
      console.warn('[App] Error saving new worker:', err);
      setWorkers([newWorker, ...workers]);
    }
  };

  const handleUpdateServiceRate = async (serviceId: string, newRate: number) => {
    try {
      await apiLayer.updateServiceRate(serviceId, newRate);
      setServices((prev) =>
        prev.map((s) => (s.id === serviceId ? { ...s, basePrice: newRate } : s))
      );
    } catch (err) {
      console.warn('[App] Error updating service rate:', err);
      setServices((prev) =>
        prev.map((s) => (s.id === serviceId ? { ...s, basePrice: newRate } : s))
      );
    }
  };

  const handleToggleWorkerAvailability = async (workerId: string, isAvailable: boolean) => {
    try {
      await apiLayer.updateWorkerAvailability(workerId, isAvailable);
      setWorkers((prev) =>
        prev.map((w) => (w.id === workerId ? { ...w, isAvailable } : w))
      );
    } catch (err) {
      console.warn('[App] Error toggling worker availability:', err);
      setWorkers((prev) =>
        prev.map((w) => (w.id === workerId ? { ...w, isAvailable } : w))
      );
    }
  };

  const handleUpdateWorkerProfile = async (updatedWorker: Worker) => {
    try {
      const res = await apiLayer.updateWorkerProfile(updatedWorker.id, updatedWorker);
      const workerToSet = res.worker || updatedWorker;
      setWorkers((prev) =>
        prev.map((w) => (w.id === updatedWorker.id ? { ...w, ...workerToSet } : w))
      );
    } catch (err) {
      console.warn('[App] Error updating worker profile:', err);
      setWorkers((prev) =>
        prev.map((w) => (w.id === updatedWorker.id ? updatedWorker : w))
      );
    }

    const notif: AppNotification = {
      id: `notif-prof-${Date.now()}`,
      title: 'Worker Profile & Skills Updated',
      message: `Profile skills and trade certifications updated for ${updatedWorker.name}.`,
      timestamp: 'Just now',
      type: 'approval',
      read: false,
      channel: 'Push',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleUpdateWorkerVerification = async (
    workerId: string, 
    verificationStatus: 'Pending' | 'Verified' | 'Rejected',
    badge?: string
  ) => {
    try {
      const res = await apiLayer.updateWorkerVerification(workerId, verificationStatus, badge);
      const isVerifiedBool = verificationStatus === 'Verified';
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                ...(res.worker || {}),
                verificationStatus,
                isVerified: isVerifiedBool,
                ...(badge ? { verificationBadge: badge as any } : {}),
              }
            : w
        )
      );
    } catch (err) {
      console.warn('[App] Error updating worker verification:', err);
      const isVerifiedBool = verificationStatus === 'Verified';
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId
            ? {
                ...w,
                verificationStatus,
                isVerified: isVerifiedBool,
                ...(badge ? { verificationBadge: badge as any } : {}),
              }
            : w
        )
      );
    }

    const notif: AppNotification = {
      id: `notif-verif-${Date.now()}`,
      title: `Worker Verification: ${verificationStatus}`,
      message: `Society admin reviewed verification status for worker ID ${workerId} to ${verificationStatus}.`,
      timestamp: 'Just now',
      type: 'approval',
      read: false,
      channel: 'Push',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleAcceptIncomingJob = async (acceptedBooking: Booking) => {
    await handleUpdateBookingStatus(acceptedBooking.id, 'assigned');
  };

  const handleRejectIncomingJob = (bookingId: string) => {
    // Keep booking for another cooperative worker member
  };

  return (
    <LanguageProvider initialLang={currentLang}>
      <div className={`min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-emerald-200 ${
        highContrast ? 'contrast-125 saturate-150' : ''
      } ${fontSize === 'large' ? 'text-base' : 'text-sm'}`}>
        
        {/* Global Universal Header with Integrated PWA Status Pill */}
        <Header
          currentRole={currentRole}
          currentLang={currentLang}
          onRoleChange={setCurrentRole}
          onLangChange={handleLangChange}
          onOpenDocs={() => setIsDocsOpen(true)}
          unreadNotificationsCount={unreadNotificationsCount}
          onOpenNotifications={() => setIsNotifOpen(true)}
          highContrast={highContrast}
          onToggleContrast={() => setHighContrast(!highContrast)}
          onOpenConnectionDrawer={() => setIsConnectionDrawerOpen(true)}
        />

        {/* PWA Floating Install Banner */}
        <PWAInstallBanner />

        {/* Main Dynamic View based on Active Role */}
        <main className="flex-1">
          {currentRole === 'customer' && (
            <CustomerApp
              services={services}
              workers={workers}
              bookings={bookings}
              currentLang={currentLang}
              onLangChange={handleLangChange}
              onAddNewBooking={handleAddNewBooking}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onCompletePayment={handleCompletePayment}
              onSubmitBookingRating={handleSubmitBookingRating}
            />
          )}

          {currentRole === 'worker' && (
            <WorkerApp
              worker={workers[0]} // Active logged-in worker: Ramesh Kumar (Senior Master Plumber)
              bookings={bookings}
              currentLang={currentLang}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onAcceptIncomingJob={handleAcceptIncomingJob}
              onRejectIncomingJob={handleRejectIncomingJob}
              onToggleAvailability={handleToggleWorkerAvailability}
              onUpdateProfile={handleUpdateWorkerProfile}
            />
          )}

          {(currentRole === 'society_admin' || currentRole === 'admin') && (
            <AdminApp
              workers={workers}
              bookings={bookings}
              services={services}
              currentLang={currentLang}
              onAddNewWorker={handleAddNewWorker}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onUpdateServiceRate={handleUpdateServiceRate}
              onUpdateWorkerVerification={handleUpdateWorkerVerification}
            />
          )}

          {currentRole === 'federation_admin' && (
            <FederationAdminApp
              currentLang={currentLang}
            />
          )}

          {currentRole === 'institutional' && (
            <InstitutionalApp
              currentLang={currentLang}
            />
          )}

          {currentRole === 'welfare_officer' && (
            <WelfareOfficerApp
              currentLang={currentLang}
            />
          )}
        </main>

        {/* Discrete Floating PWA Dev Simulation & Offline Lab Trigger (Bottom-Right) */}
        <div className="fixed bottom-3 right-3 z-40 flex items-center gap-2">
          {pendingQueueCount > 0 && (
            <button
              onClick={() => setIsSyncQueueModalOpen(true)}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-3 rounded-full shadow-lg flex items-center gap-1.5 transition active:scale-95 cursor-pointer animate-pulse"
              title="Pending Offline Sync Queue"
            >
              <CloudUpload className="w-4 h-4" />
              <span>{pendingQueueCount} Pending</span>
            </button>
          )}

          <button
            id="btn-open-dev-pwa-lab"
            onClick={() => setIsDevTestPanelOpen(true)}
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold py-2 px-3 rounded-full shadow-xl flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            title="Open PWA Offline Testing & Simulation Lab"
          >
            <Wrench className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">PWA Simulation Lab</span>
          </button>
        </div>

        {/* Global Platform Documentation & Cooperative Model Modal */}
        <PrototypeDocumentationModal
          isOpen={isDocsOpen}
          onClose={() => setIsDocsOpen(false)}
        />

        {/* Notification Center Modal */}
        <NotificationCenterModal
          isOpen={isNotifOpen}
          onClose={() => setIsNotifOpen(false)}
          notifications={notifications}
          onMarkAllAsRead={handleMarkAllNotificationsRead}
          currentLang={currentLang}
        />

        {/* PWA Connection Status & Sync Drawer */}
        <ConnectionStatusDrawer
          isOpen={isConnectionDrawerOpen}
          onClose={() => setIsConnectionDrawerOpen(false)}
          onOpenQueue={() => setIsSyncQueueModalOpen(true)}
          onOpenStorage={() => setIsStorageModalOpen(true)}
          onOpenConflict={() => setIsConflictModalOpen(true)}
        />

        {/* Detailed Sync Queue Modal */}
        <SyncQueueModal
          isOpen={isSyncQueueModalOpen}
          onClose={() => setIsSyncQueueModalOpen(false)}
        />

        {/* Conflict Resolution Modal */}
        <ConflictResolutionModal
          isOpen={isConflictModalOpen}
          onClose={() => {
            setIsConflictModalOpen(false);
            setActiveConflictRecord(null);
          }}
          conflictRecord={activeConflictRecord}
          onResolved={() => {
            reloadBookings();
            setIsConflictModalOpen(false);
            setActiveConflictRecord(null);
          }}
        />

        {/* Storage Management & Cache Cleanup Modal */}
        <StorageManagementModal
          isOpen={isStorageModalOpen}
          onClose={() => setIsStorageModalOpen(false)}
        />

        {/* Developer Offline Simulation Panel */}
        <DeveloperTestPanel
          isOpen={isDevTestPanelOpen}
          onClose={() => setIsDevTestPanelOpen(false)}
          onOpenQueue={() => setIsSyncQueueModalOpen(true)}
          onOpenStorage={() => setIsStorageModalOpen(true)}
        />
      </div>
    </LanguageProvider>
  );
}
