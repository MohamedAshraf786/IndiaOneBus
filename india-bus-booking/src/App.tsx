import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import BookingForm from './components/BookingForm';
import BusList from './components/BusList';
import SeatLayout from './components/SeatLayout';
import CheckoutModal from './components/CheckoutModal';
import TrackingView from './components/TrackingView';
import TdrCancellation from './components/TdrCancellation';
import RefundStatus from './components/RefundStatus';
import SupportChat from './components/SupportChat';
import NotificationCenter from './components/NotificationCenter';
import ProfileDashboard from './components/ProfileDashboard';
import LanguageModal from './components/LanguageModal';
import DistrictExplorer from './components/DistrictExplorer';
import PackageTour from './components/PackageTour';

import { Language, Bus, Booking, NotificationMsg } from './types';
import { TRANSLATIONS } from './data/mockData';
import { MapPin, ShieldAlert, CheckCircle2, Award, Calendar, Users, BusIcon, MapPinIcon } from 'lucide-react';

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [activeView, setActiveView] = useState<string>('booking');
  
  // Search state
  const [searchParams, setSearchParams] = useState<{
    source: string;
    destination: string;
    date: string;
    returnDate: string;
    isSingleLady: boolean;
  } | null>(null);

  // Selected Bus for seating layout
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  
  // Checkout overlay states
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutParams, setCheckoutParams] = useState<{
    seats: string[];
    passengerName: string;
    passengerEmail: string;
    passengerPhone: string;
  } | null>(null);

  // Active tracking ticket
  const [activeTrackingBooking, setActiveTrackingBooking] = useState<Booking | undefined>(undefined);

  // Language Modal Overlay
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationMsg[]>([]);

  // Setup initial mock booked tickets on startup if empty
  useEffect(() => {
    const existing = localStorage.getItem('booked_tickets');
    if (!existing) {
      const initialBookings: Booking[] = [
        {
          ticketId: "OTRS-INDIAONE-94024",
          source: "Chennai",
          destination: "Bengaluru",
          onwardDate: new Date().toISOString().split('T')[0],
          busId: "B-INDIAONE-101",
          busName: "IndiaOneBus Ultra Deluxe AC Sleeper (2+1)",
          busType: "AC Sleeper",
          seats: ["L4", "L5"],
          totalFare: 1700,
          isSingleLady: false,
          passengerName: "Mohamed Ashraf",
          passengerEmail: "a.mohamedashraf786@gmail.com",
          passengerPhone: "7904466180",
          status: "Booked",
          bookingDate: new Date().toLocaleDateString()
        }
      ];
      localStorage.setItem('booked_tickets', JSON.stringify(initialBookings));
    }

    // Load initial welcome notification
    setNotifications([
      {
        id: "notif-welcome",
        title: "Welcome to IndiaOneBus Online Booking Portal",
        body: "Fully synchronized national inter-state bus booking, GPS route-trackers, 24/7 automated Support, and instant TDR refund clearances are active.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'info'
      }
    ]);
  }, []);

  // Listen for custom notification trigger events from other component modules
  useEffect(() => {
    const handleCustomNotification = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        const { title, body, type } = customEvent.detail;
        handleAddNotification(title, body, type || 'info');
      }
    };
    window.addEventListener('add-notification', handleCustomNotification);
    return () => window.removeEventListener('add-notification', handleCustomNotification);
  }, []);

  // Handler to post a new notification (pops up a beautiful Toast automatically!)
  const handleAddNotification = (title: string, body: string, type: 'info' | 'success' | 'alert' = 'info') => {
    const newNotif: NotificationMsg = {
      id: `notif-${Date.now()}`,
      title,
      body,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type
    };
    setNotifications(prev => [...prev, newNotif]);
  };

  const handleLanguageChange = (lang: Language) => {
    setCurrentLanguage(lang);
    handleAddNotification(
      lang === 'ta' ? "மொழி மாற்றப்பட்டது!" : lang === 'hi' ? "भाषा बदली गई!" : "Language Switched!",
      lang === 'ta' ? "தமிழ் மொழி வெற்றிகரமாக செயல்படுத்தப்பட்டது." : lang === 'hi' ? "हिंदी भाषा सफलतापूर्वक सक्रिय हो गई है।" : "English language has been successfully activated.",
      'success'
    );
  };

  const handleSelectRegionalLanguage = (langName: string, langCode: string) => {
    setShowLanguageModal(false);
    handleAddNotification(
      `Language Selected: ${langName}`,
      `Dynamic Indian language wrapper for ${langName} has been successfully loaded to cater to your travel comfort.`,
      'success'
    );
  };

  const handleSearch = (source: string, destination: string, date: string, returnDate: string, isSingleLady: boolean) => {
    setSearchParams({ source, destination, date, returnDate, isSingleLady });
    setSelectedBus(null);
    setActiveView('booking');
  };

  const handleSelectBus = (bus: Bus) => {
    setSelectedBus(bus);
  };

  const handleProceedToCheckout = (seats: string[], name: string, email: string, phone: string) => {
    setCheckoutParams({ seats, passengerName: name, passengerEmail: email, passengerPhone: phone });
    setShowCheckout(true);
  };

  const handlePaymentSuccess = (ticketId: string) => {
    if (!selectedBus || !checkoutParams || !searchParams) return;

    const newBooking: Booking = {
      ticketId,
      source: searchParams.source,
      destination: searchParams.destination,
      onwardDate: searchParams.date,
      returnDate: searchParams.returnDate || undefined,
      busId: selectedBus.id,
      busName: selectedBus.name,
      busType: selectedBus.type,
      seats: checkoutParams.seats,
      totalFare: checkoutParams.seats.length * selectedBus.fare,
      isSingleLady: searchParams.isSingleLady,
      passengerName: checkoutParams.passengerName,
      passengerEmail: checkoutParams.passengerEmail,
      passengerPhone: checkoutParams.passengerPhone,
      status: 'Booked',
      bookingDate: new Date().toLocaleDateString()
    };

    // Save to localStorage
    const existing: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
    existing.push(newBooking);
    localStorage.setItem('booked_tickets', JSON.stringify(existing));

    setShowCheckout(false);
    setCheckoutParams(null);
    setSelectedBus(null);
    setSearchParams(null);
    
    // Auto load in live tracking
    setActiveTrackingBooking(newBooking);
    setActiveView('profile'); // Send them to their profile to see their ticket and track it!

    // Create custom notifications
    handleAddNotification(
      "Ticket Reserved Successfully!",
      `Seat(s) ${newBooking.seats.join(', ')} confirmed on OTRS Coach ${newBooking.busId}. Departure alert timer has been scheduled.`,
      'success'
    );
  };

  const handleTrackBooking = (booking: Booking) => {
    setActiveTrackingBooking(booking);
    setActiveView('track');
  };

  const handleCancelBooking = (booking: Booking) => {
    setActiveView('tdr');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between" id="app_root">
      
      {/* Top corporate Header */}
      <div id="header_container">
        <Header
          currentLanguage={currentLanguage}
          onLanguageChange={handleLanguageChange}
          activeView={activeView}
          onViewChange={(view) => {
            setActiveView(view);
            // Reset active search states if switching tabs
            if (view !== 'booking') {
              setSearchParams(null);
              setSelectedBus(null);
            }
          }}
          onOpenOtherLanguages={() => setShowLanguageModal(true)}
        />
        
        {/* Floating Bell Notifications inside the Header strip space */}
        <div className="bg-slate-950 py-2.5 px-4 border-b border-slate-900" id="sub_header_utils">
          <div className="max-w-7xl mx-auto flex justify-between items-center text-[10px]">
            <span className="text-slate-400 font-black tracking-widest uppercase">
              🎫 National Public Commute OTRS Network
            </span>
            <div className="flex items-center gap-4">
              <span className="text-emerald-400 font-black tracking-widest uppercase">🟢 Support Hotline: 9626416374</span>
              <NotificationCenter
                currentLanguage={currentLanguage}
                notifications={notifications}
                onClearAll={() => setNotifications([])}
                onRemoveNotification={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Dynamic View routing switcher */}
      <main className="flex-1 pb-16" id="view_routing_panel">
        
        {activeView === 'booking' && (
          <div id="booking_view_flow">
            {/* 1. Main Search fields */}
            {!selectedBus && (
              <BookingForm
                currentLanguage={currentLanguage}
                onSearch={handleSearch}
                initialSource={searchParams?.source}
                initialDestination={searchParams?.destination}
                onNotification={handleAddNotification}
                onSwitchToPackages={() => setActiveView('packages')}
              />
            )}

            {/* 2. List results of buses */}
            {searchParams && !selectedBus && (
              <BusList
                currentLanguage={currentLanguage}
                source={searchParams.source}
                destination={searchParams.destination}
                date={searchParams.date}
                isSingleLady={searchParams.isSingleLady}
                onSelectBus={handleSelectBus}
              />
            )}

            {/* 3. Interactive seat map selection */}
            {selectedBus && searchParams && (
              <SeatLayout
                currentLanguage={currentLanguage}
                bus={selectedBus}
                isSingleLady={searchParams.isSingleLady}
                onBack={() => setSelectedBus(null)}
                onProceedToCheckout={handleProceedToCheckout}
              />
            )}

            {/* Intro Features Cards (only if no active searches are performed yet) */}
            {!searchParams && !selectedBus && (
              <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-3 gap-8" id="portal_pillars">
                <div className="flex flex-col gap-4 p-6 bg-white border border-slate-200/90 rounded-none transition-all hover:border-slate-400 relative border-t-4 border-t-indigo-600" id="pillar_gps">
                  <h3 className="text-[10px] font-bold font-mono uppercase tracking-widest text-indigo-600">Real-time GPS Link</h3>
                  <h4 className="text-sm font-bold font-display text-slate-900 uppercase">Precision Sat Telemetry</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium mt-1">
                    Precision satellite telemetry for passenger convenience. View bus speed, cabin parameters, and exact ETA updates live.
                  </p>
                </div>

                <div className="flex flex-col gap-4 p-6 bg-white border border-slate-200/90 rounded-none transition-all hover:border-slate-400 relative border-t-4 border-t-emerald-600" id="pillar_refunds">
                  <h3 className="text-[10px] font-bold font-mono uppercase tracking-widest text-emerald-600">TDR Cancellations</h3>
                  <h4 className="text-sm font-bold font-display text-slate-900 uppercase">Direct Automated Settlements</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium mt-1">
                    Direct automated ticket settlement via national clearance. Fast track policy processes refunds directly to BHIM, GPay, or NetBanking.
                  </p>
                </div>

                <div className="flex flex-col gap-4 p-6 bg-white border border-slate-200/90 rounded-none transition-all hover:border-slate-400 relative border-t-4 border-t-rose-600" id="pillar_lady">
                  <h3 className="text-[10px] font-bold font-mono uppercase tracking-widest text-rose-600">24/7 Support Concierge</h3>
                  <h4 className="text-sm font-bold font-display text-slate-900 uppercase">Commuter Priority Node</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium mt-1">
                    Regionally customizable UI for absolute transparency. Female commuter priority selectors highlight pink secure cabin layouts instantly.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live GPS tracking dashboard view */}
        {activeView === 'track' && (
          <TrackingView
            currentLanguage={currentLanguage}
            activeBooking={activeTrackingBooking}
            onTriggerNotification={(title, body) => handleAddNotification(title, body, 'alert')}
          />
        )}

        {/* Cancellation TDR tab view */}
        {activeView === 'tdr' && (
          <TdrCancellation
            currentLanguage={currentLanguage}
            onTriggerNotification={(title, body) => handleAddNotification(title, body, 'success')}
            onCancelSuccess={() => {
              // Automatically switch to PG Monitor so they can see their credit refund clearance logs!
              setTimeout(() => {
                setActiveView('refund');
              }, 3000);
            }}
          />
        )}

        {/* PG Refund Status logs monitor view */}
        {activeView === 'refund' && (
          <RefundStatus currentLanguage={currentLanguage} />
        )}

        {/* Dynamic GIS Districts and Transit Hubs Explorer */}
        {activeView === 'districts' && (
          <DistrictExplorer 
            currentLanguage={currentLanguage} 
            onSelectDistrict={(districtName) => {
              setSearchParams({
                source: districtName,
                destination: districtName === 'Chennai' ? 'Bengaluru' : 'Chennai', // intelligent default destination
                date: new Date().toISOString().split('T')[0],
                returnDate: '',
                isSingleLady: false
              });
              setSelectedBus(null);
              setActiveView('booking');
              handleAddNotification(
                "Route Auto-Selected!",
                `Booking form initialized with departure originating from ${districtName}.`,
                'success'
              );
            }}
          />
        )}

        {/* Operator Supervisor portal (mock view) */}
        {activeView === 'operator' && (
          <div className="max-w-md mx-auto bg-white border border-slate-200/90 p-6 shadow-sm my-12 border-t-4 border-t-slate-900 rounded-none" id="operator_portal_mock">
            <h3 className="text-sm font-bold font-display uppercase text-slate-800 mb-1">🧑‍ Operator Dispatch Console</h3>
            <p className="text-[10px] font-mono text-slate-400 mb-4 uppercase">Staff authorization & security clearance node.</p>
            <form onSubmit={(e) => { e.preventDefault(); alert("Supervisor login bypass completed."); }} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Badge ID</label>
                <input type="text" placeholder="e.g. TN-STAFF-4091" className="w-full px-3 py-2 border border-slate-200 text-xs font-semibold focus:outline-none rounded-none focus:border-slate-900 transition-colors font-mono" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Terminal Code</label>
                <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border border-slate-200 text-xs font-semibold focus:outline-none rounded-none focus:border-slate-900 transition-colors font-mono" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-slate-900 text-white rounded-none text-[10px] font-bold font-mono uppercase tracking-widest hover:bg-indigo-600 transition-colors cursor-pointer border border-slate-950">Authorize Login</button>
            </form>
          </div>
        )}

        {/* Bulk Vehicle hire charter portal (mock view) */}
        {activeView === 'hire' && (
          <div className="max-w-xl mx-auto bg-white border border-slate-200/90 p-6 shadow-sm my-12 text-center border-t-4 border-t-slate-900 rounded-none" id="charter_portal_mock">
            <span className="text-3xl">🚌💨</span>
            <h3 className="text-base font-bold font-display uppercase text-slate-800 mt-2 mb-1">Charter State Transport Buses</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">Book an entire ultra-deluxe or AC sleeper bus for family pilgrimages, marriages, or corporate outings at discounted national transport charges.</p>
            
            <form onSubmit={(e) => { e.preventDefault(); alert("Bulk charter request logged! Our logistics department will contact you within 24 hours."); }} className="grid grid-cols-2 gap-4 text-left">
              <div className="col-span-2">
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Full Name</label>
                <input required type="text" placeholder="Mohamed Ashraf" className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs font-semibold focus:outline-none focus:border-slate-900 transition-colors" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">No. of Buses Required</label>
                <input type="number" min={1} placeholder="1" className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs font-semibold focus:outline-none focus:border-slate-900 transition-colors" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Journey Dates</label>
                <input type="date" className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs font-semibold focus:outline-none focus:border-slate-900 transition-colors" />
              </div>
              <button type="submit" className="col-span-2 py-3 bg-slate-900 hover:bg-indigo-600 border border-slate-950 text-white font-bold rounded-none text-[10px] font-mono uppercase tracking-widest mt-2 cursor-pointer transition-all">Submit Charter Proposal</button>
            </form>
          </div>
        )}

        {/* Holiday / Pilgrim Package Tours View */}
        {activeView === 'packages' && (
          <PackageTour
            currentLanguage={currentLanguage}
            onBookingSuccess={(tourBooking) => {
              setActiveTrackingBooking(tourBooking);
              setActiveView('profile');
            }}
            onNotification={handleAddNotification}
          />
        )}

        {/* Profile dashboard containing tickets & active routes */}
        {activeView === 'profile' && (
          <ProfileDashboard
            currentLanguage={currentLanguage}
            onTrackBooking={handleTrackBooking}
            onCancelBooking={handleCancelBooking}
            onSearchClick={() => setActiveView('booking')}
            onRebookBooking={(source, destination) => {
              setSearchParams({
                source,
                destination,
                date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
                returnDate: '',
                isSingleLady: false
              });
              setSelectedBus(null);
              setActiveView('booking');
              handleAddNotification(
                "Route Auto-Loaded for Rebooking!",
                `Rebooking initialized from ${source} to ${destination} for tomorrow's departure. Select your coach and seat.`,
                'success'
              );
            }}
          />
        )}

      </main>

      {/* Floating 24/7 Support chat widget */}
      <SupportChat currentLanguage={currentLanguage} />

      {/* Language Selection Modal */}
      {showLanguageModal && (
        <LanguageModal
          onClose={() => setShowLanguageModal(false)}
          onSelectLanguage={handleSelectRegionalLanguage}
        />
      )}

      {/* Checkout Payment overlay modal */}
      {showCheckout && selectedBus && checkoutParams && (
        <CheckoutModal
          currentLanguage={currentLanguage}
          bus={selectedBus}
          selectedSeats={checkoutParams.seats}
          passengerName={checkoutParams.passengerName}
          passengerEmail={checkoutParams.passengerEmail}
          passengerPhone={checkoutParams.passengerPhone}
          isSingleLady={searchParams?.isSingleLady || false}
          onCancel={() => {
            setShowCheckout(false);
            setCheckoutParams(null);
          }}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Corporate bottom copyright Footer */}
      <footer className="w-full bg-slate-950 py-12 px-6 text-center text-xs text-slate-400 border-t border-slate-900" id="portal_footer">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex justify-center flex-wrap gap-6 text-slate-300 font-bold tracking-widest text-[9px] font-mono uppercase" id="footer_links">
            <a href="#booking" onClick={() => setActiveView('booking')} className="hover:text-white transition-colors">Home</a>
            <span className="opacity-30">•</span>
            <a href="#tdr" onClick={() => setActiveView('tdr')} className="hover:text-white transition-colors">TDR Cancellation</a>
            <span className="opacity-30">•</span>
            <a href="#track" onClick={() => setActiveView('track')} className="hover:text-white transition-colors">GPS Tracking</a>
            <span className="opacity-30">•</span>
            <a href="#help" onClick={() => alert("Helpline 24/7 Active: 9626416374")} className="hover:text-white transition-colors">Helpline</a>
          </div>
          <p className="leading-relaxed font-semibold max-w-2xl mx-auto text-[11px] text-slate-500">
            © 2026 IndiaOneBus Services & National Commute Network. All Rights Reserved.<br />
            Configured with a high-contrast **IndiaOneBus Red** design theme for high structural alignment, typographic precision, and optimal commuter accessibility. Registered in partnership with BHIM UPI, NetBanking, and Razorpay networks.
          </p>
        </div>
      </footer>

    </div>
  );
}
