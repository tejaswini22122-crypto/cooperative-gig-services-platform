import React, { useState } from 'react';
import { ServiceCategory, Worker, Booking, BookingStatus, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { CustomerHome } from './CustomerHome';
import { ServiceCatalog } from './ServiceCatalog';
import { WorkerList } from './WorkerList';
import { WorkerProfileView } from './WorkerProfileView';
import { BookingFlow } from './BookingFlow';
import { LiveTrackingView } from './LiveTrackingView';
import { PaymentView } from './PaymentView';
import { RatingModal } from './RatingModal';
import { CustomerBookings } from './CustomerBookings';
import { CustomerProfile } from './CustomerProfile';
import { CustomerOnboarding } from './CustomerOnboarding';
import { EmergencyBookingModal } from './EmergencyBookingModal';
import { BookingReceiptModal } from './BookingReceiptModal';
import { 
  Home, 
  Grid, 
  CalendarCheck, 
  User, 
} from 'lucide-react';

export type CustomerScreen = 
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'workers'
  | 'worker_profile'
  | 'booking'
  | 'live_track'
  | 'payment'
  | 'rating'
  | 'my_bookings'
  | 'profile';

interface CustomerAppProps {
  services: ServiceCategory[];
  workers: Worker[];
  bookings: Booking[];
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  onAddNewBooking: (booking: Booking) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onCompletePayment: (bookingId: string, paymentMethod: any) => void;
  onSubmitBookingRating: (bookingId: string, ratingData: any) => void;
}

export const CustomerApp: React.FC<CustomerAppProps> = ({
  services,
  workers,
  bookings,
  currentLang,
  onLangChange,
  onAddNewBooking,
  onUpdateBookingStatus,
  onCompletePayment,
  onSubmitBookingRating,
}) => {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const [currentScreen, setCurrentScreen] = useState<CustomerScreen>('home');
  const [selectedService, setSelectedService] = useState<ServiceCategory | undefined>(services[1]); // Default Plumber
  const [selectedWorker, setSelectedWorker] = useState<Worker>(workers[0]);
  const [currentBooking, setCurrentBooking] = useState<Booking>(bookings[0]);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState<boolean>(false);
  const [receiptModalBooking, setReceiptModalBooking] = useState<Booking | null>(null);

  // Find active ongoing booking if any
  const activeBooking = bookings.find((b) => b.status !== 'completed' && b.status !== 'cancelled');

  const handleSelectService = (service: ServiceCategory) => {
    setSelectedService(service);
    setCurrentScreen('workers');
  };

  const handleSelectWorker = (worker: Worker) => {
    setSelectedWorker(worker);
    setCurrentScreen('worker_profile');
  };

  const handleBookWorker = (worker: Worker) => {
    setSelectedWorker(worker);
    setCurrentScreen('booking');
  };

  const handleConfirmBooking = (bookingData: Partial<Booking>) => {
    const id = bookingData.id || `b-${Date.now()}`;
    const fullBooking: Booking = { ...bookingData, id } as Booking;
    onAddNewBooking(fullBooking);
    setCurrentBooking(fullBooking);
    setCurrentScreen('live_track');
  };

  const handleConfirmEmergencyBooking = (bookingData: Partial<Booking>) => {
    const id = bookingData.id || `b-emergency-${Date.now()}`;
    const fullBooking: Booking = { ...bookingData, id } as Booking;
    onAddNewBooking(fullBooking);
    setCurrentBooking(fullBooking);
    setCurrentScreen('live_track');
  };

  const handleViewActiveBooking = (booking: Booking) => {
    setCurrentBooking(booking);
    setCurrentScreen('live_track');
  };

  const handleStatusUpdate = (newStatus: BookingStatus) => {
    if (currentBooking && currentBooking.id) {
      onUpdateBookingStatus(currentBooking.id, newStatus);
      setCurrentBooking({ ...currentBooking, status: newStatus });
    }
  };

  const handlePaymentSuccess = (method: any, txnId?: string) => {
    if (currentBooking && currentBooking.id) {
      const transactionId = txnId || (method === 'Cash' ? `CASH-COOP-${Date.now().toString().slice(-6)}` : `TXN-COOP-${Date.now().toString().slice(-6)}`);
      onCompletePayment(currentBooking.id, method);
      setCurrentBooking({ 
        ...currentBooking, 
        paymentStatus: method === 'Cash' ? 'cash_on_delivery' : 'paid_online', 
        paymentMethod: method,
        status: 'completed',
        transactionId
      });
      setCurrentScreen('rating');
    }
  };

  const handleRatingSubmit = (ratingData: any) => {
    if (currentBooking && currentBooking.id) {
      onSubmitBookingRating(currentBooking.id, ratingData);
      setCurrentScreen('my_bookings');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative">
      {/* Top Breadcrumb Context */}
      <div className="bg-emerald-900 text-emerald-100 text-[11px] px-4 py-1.5 flex items-center justify-between border-b border-emerald-800">
        <div className="flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{t.role_customer} • {t.role_customer_desc || 'Household Services Booking'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentScreen('onboarding')}
            className="hover:text-white underline cursor-pointer text-[10px]"
          >
            {t.replay_onboarding || 'Replay Onboarding'}
          </button>
        </div>
      </div>

      {/* Screen Container */}
      <div className="flex-1 p-3 sm:p-5 max-w-4xl mx-auto w-full mb-16">
        {currentScreen === 'onboarding' && (
          <CustomerOnboarding
            onComplete={() => setCurrentScreen('home')}
            onSkip={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'home' && (
          <CustomerHome
            services={services}
            workers={workers}
            activeBooking={activeBooking}
            currentLang={currentLang}
            onSelectService={handleSelectService}
            onSelectWorker={handleSelectWorker}
            onViewAllServices={() => setCurrentScreen('categories')}
            onViewActiveBooking={handleViewActiveBooking}
            onEmergencyRequest={(srv) => {
              if (srv) setSelectedService(srv);
              setIsEmergencyModalOpen(true);
            }}
          />
        )}

        {currentScreen === 'categories' && (
          <ServiceCatalog
            services={services}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('home')}
            onSelectCategory={handleSelectService}
          />
        )}

        {currentScreen === 'workers' && (
          <WorkerList
            workers={workers}
            selectedCategory={selectedService}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('categories')}
            onSelectWorker={handleSelectWorker}
          />
        )}

        {currentScreen === 'worker_profile' && (
          <WorkerProfileView
            worker={selectedWorker}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('workers')}
            onBookWorker={handleBookWorker}
          />
        )}

        {currentScreen === 'booking' && (
          <BookingFlow
            worker={selectedWorker}
            serviceCategory={selectedService}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('worker_profile')}
            onConfirmBooking={handleConfirmBooking}
          />
        )}

        {currentScreen === 'live_track' && (
          <LiveTrackingView
            booking={currentBooking}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('home')}
            onUpdateStatus={handleStatusUpdate}
            onProceedToPayment={() => setCurrentScreen('payment')}
            onViewReceipt={(b) => setReceiptModalBooking(b)}
            onCancelBooking={() => {
              handleStatusUpdate('cancelled');
              setCurrentScreen('home');
            }}
          />
        )}

        {currentScreen === 'payment' && (
          <PaymentView
            booking={currentBooking}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('live_track')}
            onPaymentSuccess={handlePaymentSuccess}
            onViewReceipt={(b) => setReceiptModalBooking(b)}
          />
        )}

        {currentScreen === 'rating' && (
          <RatingModal
            booking={currentBooking}
            currentLang={currentLang}
            onSubmitRating={handleRatingSubmit}
            onReportIssue={() => {
              alert('Grievance ticket logged with Cooperative Support Desk. Ticket ref: #COOP-GR-2026-9921');
              setCurrentScreen('home');
            }}
          />
        )}

        {currentScreen === 'my_bookings' && (
          <CustomerBookings
            bookings={bookings}
            currentLang={currentLang}
            onBack={() => setCurrentScreen('home')}
            onSelectBooking={handleViewActiveBooking}
            onBookNew={() => setCurrentScreen('categories')}
            onViewReceipt={(b) => setReceiptModalBooking(b)}
          />
        )}

        {currentScreen === 'profile' && (
          <CustomerProfile
            currentLang={currentLang}
            onLangChange={onLangChange}
            onBack={() => setCurrentScreen('home')}
          />
        )}
      </div>

      {/* Sticky Bottom Navigation Bar (for standard mobile-first citizen UX) */}
      {currentScreen !== 'onboarding' && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-6 shadow-xl">
          <div className="max-w-md mx-auto flex items-center justify-around">
            <button
              onClick={() => setCurrentScreen('home')}
              className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                currentScreen === 'home' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home className="w-5 h-5" />
              <span>{t.nav_home}</span>
            </button>

            <button
              onClick={() => setCurrentScreen('categories')}
              className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                currentScreen === 'categories' || currentScreen === 'workers' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Grid className="w-5 h-5" />
              <span>{t.nav_services}</span>
            </button>

            <button
              onClick={() => setCurrentScreen('my_bookings')}
              className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer relative ${
                currentScreen === 'my_bookings' || currentScreen === 'live_track' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <CalendarCheck className="w-5 h-5" />
              <span>{t.nav_my_bookings}</span>
              {activeBooking && (
                <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-0 right-3 animate-ping" />
              )}
            </button>

            <button
              onClick={() => setCurrentScreen('profile')}
              className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                currentScreen === 'profile' ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-5 h-5" />
              <span>{t.nav_profile}</span>
            </button>
          </div>
        </div>
      )}

      {/* Emergency On-Demand Priority Dispatch Modal */}
      <EmergencyBookingModal
        isOpen={isEmergencyModalOpen}
        services={services}
        workers={workers}
        currentLang={currentLang}
        onClose={() => setIsEmergencyModalOpen(false)}
        onConfirmEmergencyBooking={handleConfirmEmergencyBooking}
      />

      {/* Official Booking Receipt & Invoice Modal */}
      <BookingReceiptModal
        isOpen={!!receiptModalBooking}
        booking={receiptModalBooking}
        onClose={() => setReceiptModalBooking(null)}
      />
    </div>
  );
};

