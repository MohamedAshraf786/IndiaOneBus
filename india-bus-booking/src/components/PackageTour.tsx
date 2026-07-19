import React, { useState } from 'react';
import { 
  Compass, MapPin, Calendar, Users, Clock, ShieldCheck, 
  ChevronRight, Sparkles, CheckCircle2, Ticket, Heart, Search, Filter
} from 'lucide-react';
import { Language, Booking } from '../types';
import { TRANSLATIONS } from '../data/mockData';

interface PackageTourProps {
  currentLanguage: Language;
  onBookingSuccess: (booking: Booking) => void;
  onNotification: (title: string, body: string, type: 'info' | 'success' | 'alert') => void;
}

interface TourPackage {
  id: string;
  title: string;
  titleTa?: string;
  titleHi?: string;
  duration: string;
  pricePerPerson: number;
  rating: number;
  reviews: number;
  description: string;
  highlights: string[];
  inclusions: string[];
  destinations: string[];
  image: string; // descriptive fallback image description or placeholder
  badge?: string;
}

const TOUR_PACKAGES: TourPackage[] = [
  {
    id: "PKG-SOUTH-01",
    title: "Golden Temple & Heritage Tour of Tamil Nadu",
    titleTa: "தமிழ்நாடு ஆன்மீகக் கோவில் சுற்றுலா",
    titleHi: "तमिलनाडु मंदिर और विरासत यात्रा",
    duration: "3 Days / 2 Nights",
    pricePerPerson: 4999,
    rating: 4.8,
    reviews: 142,
    description: "Embark on a divine journey through the architectural wonders of Tamil Nadu. Visit Madurai Meenakshi Temple, Tanjore Brihadeeswarar Temple, and the pristine beaches of Rameswaram.",
    highlights: ["VIP Darshan at Madurai Meenakshi Temple", "Tanjore Big Temple Guided Historical Tour", "Pamban Bridge Sunset Crossing"],
    inclusions: ["Ultra Luxury AC Sleeper Travel", "3-Star Deluxe Hotel Stay", "All Vegetarian Buffet Meals Included", "Expert Certified Tour Guide"],
    destinations: ["Chennai", "Tanjore", "Madurai", "Rameswaram"],
    image: "https://images.unsplash.com/photo-1600100397997-a41dfae388e9?auto=format&fit=crop&w=800&q=80",
    badge: "Most Popular Pilgrim Tour"
  },
  {
    id: "PKG-HILL-02",
    title: "Blue Mountains Escape (Ooty & Kodaikanal)",
    titleTa: "நீலகிரி குளுமைச் சுற்றுலா (ஊட்டி & கொடைக்கானல்)",
    titleHi: "नीलगिरि हिल्स एस्केप (ऊटी और कोडैकनाल)",
    duration: "4 Days / 3 Nights",
    pricePerPerson: 6499,
    rating: 4.9,
    reviews: 98,
    description: "Beat the heat and retreat to the lush, pine-scented hills of the Western Ghats. Cruise through scenic hairpin bends, explore tea estates, and ride the historic Nilgiri toy train.",
    highlights: ["Tea Factory Tour & Free Tasting", "Scenic Boat Cruise on Pykara Lake", "Guided Botanical Garden Walk"],
    inclusions: ["Scania Multi-Axle AC Seater Travel", "Lakeside Luxury Cottage Stay", "Breakfast & Dinner Buffets", "Toy Train Tickets Included"],
    destinations: ["Coimbatore", "Ooty", "Coonoor", "Kodaikanal"],
    image: "https://images.unsplash.com/photo-1594911774802-8822a707cff3?auto=format&fit=crop&w=800&q=80",
    badge: "Trending Hill Getaway"
  },
  {
    id: "PKG-KERALA-03",
    title: "Kerala Backwaters & Houseboat Cruise",
    titleTa: "கேரளா படகு இல்ல உல்லாசச் சுற்றுலா",
    titleHi: "केरल बैकवाटर्स और हाउसबोट क्रूज",
    duration: "3 Days / 2 Nights",
    pricePerPerson: 5799,
    rating: 4.7,
    reviews: 215,
    description: "Experience absolute tranquility cruising along the emerald palm-fringed backwaters of Alleppey. Witness serene village life and savor authentic traditional Kerala cuisine served on banana leaves.",
    highlights: ["Overnight Houseboat Cruise & Stay", "Kumarakom Bird Sanctuary Safari", "Traditional Kathakali Cultural Performance"],
    inclusions: ["Volvo Multi-Axle Club Class AC Travel", "A/C Deluxe Floating Houseboat Stay", "Traditional Seafood & Veg Meals", "Complimentary Ayurvedic Welcome Massage"],
    destinations: ["Bengaluru", "Kochi", "Alleppey", "Kumarakom"],
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80",
    badge: "Best Seller Couples Tour"
  },
  {
    id: "PKG-TEMP-04",
    title: "Tirupati Tirumala Balaji Special Darshan",
    titleTa: "திருப்பதி திருமலை சிறப்பு தரிசனச் சுற்றுலா",
    titleHi: "तिरुपति तिरुमला बालाजी विशेष दर्शन",
    duration: "1 Day / 1 Night",
    pricePerPerson: 1899,
    rating: 4.9,
    reviews: 654,
    description: "A fast-track, worry-free sacred journey from Chennai or Bengaluru to the holy shrine of Lord Venkateswara at Tirumala. Package includes guaranteed VIP Darshan tickets.",
    highlights: ["Guaranteed Special Entry Darshan (₹300 ticket included)", "Traditional Laddu Prasadam (2 per person)", "Clean Tonsure/Hair-offering Facility Support"],
    inclusions: ["AC Mercedes Benz Coach Travel", "Day-Room Facility for Fresh up", "Breakfast & Laddu Prasadam", "Dedicated Pilgrimage Coordinator"],
    destinations: ["Chennai", "Tirupati", "Tirumala"],
    image: "https://images.unsplash.com/photo-1608958141899-78a402368375?auto=format&fit=crop&w=800&q=80",
    badge: "Daily Fast-Track Pilgrim"
  }
];

export default function PackageTour({
  currentLanguage,
  onBookingSuccess,
  onNotification
}: PackageTourProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [selectedTour, setSelectedTour] = useState<TourPackage | null>(null);
  const [numTravelers, setNumTravelers] = useState<number>(1);
  const [travelDate, setTravelDate] = useState<string>(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0] // Default to 2 days from now
  );
  
  // Passenger details
  const [pName, setPName] = useState(() => {
    try {
      const active = localStorage.getItem('active_user');
      if (active) return JSON.parse(active).name || '';
    } catch (e) {}
    return '';
  });
  
  const [pEmail, setPEmail] = useState(() => {
    try {
      const active = localStorage.getItem('active_user');
      if (active) return JSON.parse(active).email || '';
    } catch (e) {}
    return '';
  });

  const [pPhone, setPPhone] = useState(() => {
    try {
      const active = localStorage.getItem('active_user');
      if (active) return JSON.parse(active).phone || '';
    } catch (e) {}
    return '';
  });

  const [bookingInProgress, setBookingInProgress] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<string>('all');

  const filteredTours = filterType === 'all' 
    ? TOUR_PACKAGES 
    : TOUR_PACKAGES.filter(tour => {
        if (filterType === 'pilgrim') return tour.title.includes('Temple') || tour.title.includes('Tirupati');
        if (filterType === 'hill') return tour.title.includes('Mountains') || tour.title.includes('Blue');
        if (filterType === 'coastal') return tour.title.includes('Backwaters') || tour.title.includes('Kerala');
        return true;
      });

  const handleBookTour = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTour) return;

    if (!pName.trim() || !pEmail.trim() || !pPhone.trim()) {
      alert("Please fill in all traveler contact credentials.");
      return;
    }

    setBookingInProgress(true);

    setTimeout(() => {
      const mockTicketId = `BB-TOUR-${Math.floor(100000 + Math.random() * 900000)}`;
      const totalAmount = selectedTour.pricePerPerson * numTravelers;

      const tourBooking: Booking = {
        ticketId: mockTicketId,
        source: selectedTour.destinations[0],
        destination: selectedTour.destinations[selectedTour.destinations.length - 1],
        onwardDate: travelDate,
        busId: selectedTour.id,
        busName: selectedTour.title,
        busType: `Tour Package (${numTravelers} Travelers)`,
        seats: Array.from({ length: numTravelers }, (_, i) => `T-${i + 1}`),
        totalFare: totalAmount,
        isSingleLady: false,
        passengerName: pName.trim(),
        passengerEmail: pEmail.trim(),
        passengerPhone: pPhone.trim(),
        status: 'Booked',
        bookingDate: new Date().toLocaleDateString()
      };

      // Store in LocalStorage booked list
      const existing: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
      existing.push(tourBooking);
      localStorage.setItem('booked_tickets', JSON.stringify(existing));

      // Trigger callback
      onBookingSuccess(tourBooking);
      setBookingInProgress(false);
      setSelectedTour(null);

      onNotification(
        "Holiday Tour Package Confirmed!",
        `Successfully booked ${selectedTour.title} for ${numTravelers} travelers. Departure voucher ${mockTicketId} registered.`,
        'success'
      );
    }, 1500);
  };

  const renderTitle = (tour: TourPackage) => {
    if (currentLanguage === 'ta' && tour.titleTa) return tour.titleTa;
    if (currentLanguage === 'hi' && tour.titleHi) return tour.titleHi;
    return tour.title;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 animate-fade-in font-sans" id="package_tour_container">
      
      {/* Header Info Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white p-8 md:p-12 mb-8 relative overflow-hidden border-b-4 border-b-indigo-600 shadow-sm" id="package_hero_banner">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600 text-white font-mono text-[9px] uppercase tracking-widest font-bold mb-4 border border-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>IndiaOneBus Holidays & Tourism</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold font-display uppercase tracking-tight leading-none mb-3">
            Premium Holiday & Pilgrim Tour Packages
          </h2>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium">
            Explore India's most beloved destinations with our end-to-end curated tour packages. All bookings include luxury IndiaOneBus AC coach travel, handpicked accommodation, verified guides, and premium buffet dining.
          </p>
        </div>
      </div>

      {/* Filter and Explore Segment */}
      {!selectedTour ? (
        <div className="space-y-6" id="packages_explore_view">
          {/* Sub Header tabs */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-200 pb-4">
            <h3 className="text-base font-bold font-display uppercase text-slate-800 tracking-tight flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-600" />
              <span>Discover Curated Travel Experiences ({filteredTours.length})</span>
            </h3>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center bg-slate-100 p-0.5 border border-slate-200" id="tour_filter_pills">
              {[
                { id: 'all', label: 'All Packages' },
                { id: 'pilgrim', label: '🕌 Pilgrim Special' },
                { id: 'hill', label: '🏔️ Hill Stations' },
                { id: 'coastal', label: '🌴 Backwaters/Coastal' }
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => setFilterType(p.id)}
                  className={`px-3 py-1.5 text-[9px] font-bold font-mono uppercase tracking-widest transition-all ${
                    filterType === p.id 
                      ? 'bg-slate-900 text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Layout of packages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="packages_cards_grid">
            {filteredTours.map(tour => (
              <div 
                key={tour.id} 
                className="bg-white border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
                id={`tour_card_${tour.id}`}
              >
                {/* Visual / Info Banner */}
                <div>
                  <div className="relative h-48 bg-slate-100 overflow-hidden border-b border-slate-200">
                    <img 
                      src={tour.image} 
                      alt={tour.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    {tour.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-indigo-600 text-white text-[8px] font-bold font-mono uppercase tracking-widest border border-indigo-700 shadow-sm">
                        ⭐ {tour.badge}
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 px-3 py-1 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] font-bold font-mono border border-white/10">
                      ⏱ {tour.duration}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-base font-black font-display text-slate-900 uppercase leading-snug tracking-tight">
                        {renderTitle(tour)}
                      </h4>
                      <div className="text-right shrink-0">
                        <span className="block text-[8px] font-mono text-slate-400 uppercase tracking-widest">Starts From</span>
                        <strong className="text-lg font-black text-indigo-600 font-sans">₹{tour.pricePerPerson}</strong>
                        <span className="block text-[8px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">per person</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      {tour.description}
                    </p>

                    {/* Quick Destinations Route */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-500 bg-slate-50 p-2 border border-slate-200">
                      <span className="text-indigo-600 font-bold uppercase text-[8px]">Route:</span>
                      {tour.destinations.map((dest, idx) => (
                        <React.Fragment key={dest}>
                          <span className="font-bold text-slate-800">{dest}</span>
                          {idx < tour.destinations.length - 1 && <ChevronRight className="w-3 h-3 text-slate-300" />}
                        </React.Fragment>
                      ))}
                    </div>

                    {/* Highlights Preview */}
                    <div className="space-y-1.5">
                      <span className="block text-[8px] font-mono text-slate-400 uppercase tracking-widest font-bold">Key Experience Highlights:</span>
                      <ul className="space-y-1">
                        {tour.highlights.slice(0, 2).map((h, i) => (
                          <li key={i} className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                            <span className="text-indigo-500 font-bold text-sm">✦</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Footer Selection Button */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                  <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 font-bold">
                    <span className="text-yellow-500">★</span>
                    <span className="text-slate-800">{tour.rating}</span>
                    <span className="text-slate-300">({tour.reviews} reviews)</span>
                  </div>

                  <button
                    id={`btn_explore_pkg_${tour.id}`}
                    onClick={() => {
                      setSelectedTour(tour);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white text-[9px] font-bold font-mono uppercase tracking-widest border border-slate-950 cursor-pointer transition-all shadow-sm"
                  >
                    Configure & Book Tour
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Configuration & Secure Booking Checkout Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tour_checkout_view">
          
          {/* Left Panel: Package Summary Details */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 shadow-sm border-t-4 border-t-indigo-600 space-y-6" id="tour_details_left">
            <button
              id="btn_back_to_explore"
              onClick={() => setSelectedTour(null)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[9px] font-mono font-bold uppercase tracking-wider text-slate-600 cursor-pointer"
            >
              ← Back to All Packages
            </button>

            <div>
              <span className="inline-block px-2.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 text-[8px] font-bold font-mono uppercase tracking-widest mb-2">
                ⏱ {selectedTour.duration} • ID: {selectedTour.id}
              </span>
              <h3 className="text-2xl font-black font-display text-slate-900 uppercase tracking-tight">
                {renderTitle(selectedTour)}
              </h3>
            </div>

            <div className="relative h-64 bg-slate-100 overflow-hidden border border-slate-200">
              <img 
                src={selectedTour.image} 
                alt={selectedTour.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-mono uppercase font-bold text-slate-800 tracking-wider border-b border-slate-150 pb-1.5">
                Tour Description & Experiences
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {selectedTour.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              {/* Highlights List */}
              <div className="space-y-3">
                <h5 className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                  <span>✦</span> Experience Highlights
                </h5>
                <ul className="space-y-2">
                  {selectedTour.highlights.map((h, i) => (
                    <li key={i} className="text-xs text-slate-600 leading-relaxed font-medium flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Inclusions List */}
              <div className="space-y-3">
                <h5 className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                  <span>✔</span> Package Inclusions
                </h5>
                <ul className="space-y-2">
                  {selectedTour.inclusions.map((inc, i) => (
                    <li key={i} className="text-xs text-slate-600 leading-relaxed font-medium flex items-start gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>

          {/* Right Panel: Booking Configuration & Contact Form */}
          <div className="lg:col-span-5 bg-white border border-slate-200 p-6 shadow-sm border-t-4 border-t-indigo-600 flex flex-col justify-between h-fit" id="tour_checkout_right">
            <div>
              <div className="border-b border-slate-150 pb-3 mb-6">
                <h4 className="text-sm font-bold font-display uppercase text-slate-800 tracking-wide flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-indigo-600" />
                  <span>Configure Your Booking Voucher</span>
                </h4>
                <p className="text-[9px] font-mono text-slate-400 uppercase mt-0.5">Secure clearing of premium holiday seats</p>
              </div>

              <form onSubmit={handleBookTour} className="space-y-4" id="tour_checkout_form">
                
                {/* Traveler Configuration */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-200">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Departure Date</label>
                    <input
                      id="tour_date_input"
                      type="date"
                      required
                      min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} // Min tomorrow
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 text-xs font-mono rounded-none focus:outline-none focus:border-indigo-600 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">No. of Travelers</label>
                    <select
                      id="tour_passengers_select"
                      value={numTravelers}
                      onChange={(e) => setNumTravelers(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 text-xs font-mono rounded-none focus:outline-none focus:border-indigo-600 bg-white"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Traveler' : 'Travelers'}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Traveler Contact Credentials */}
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Lead Commuter Name</label>
                    <input
                      id="tour_pname_input"
                      type="text"
                      required
                      placeholder="e.g. Rajesh Kumar"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 text-xs font-mono rounded-none focus:outline-none focus:border-indigo-600 bg-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Email ID</label>
                      <input
                        id="tour_pemail_input"
                        type="email"
                        required
                        placeholder="e.g. rajesh@gmail.com"
                        value={pEmail}
                        onChange={(e) => setPEmail(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 text-xs font-mono rounded-none focus:outline-none focus:border-indigo-600 bg-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Mobile Number</label>
                      <input
                        id="tour_pphone_input"
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={pPhone}
                        onChange={(e) => setPPhone(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 text-xs font-mono rounded-none focus:outline-none focus:border-indigo-600 bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Invoice Pricing Summary */}
                <div className="border-t border-slate-200 pt-4 mt-6 space-y-2 font-mono text-xs text-slate-600" id="tour_checkout_pricing">
                  <div className="flex justify-between">
                    <span>Base Price per Person:</span>
                    <span>₹{selectedTour.pricePerPerson}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Travelers Count:</span>
                    <span>x {numTravelers}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[10px]">
                    <span>GST (5% SGST + CGST):</span>
                    <span>INCLUDED</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[10px] pb-2 border-b border-slate-100">
                    <span>State Travel Cess:</span>
                    <span>INCLUDED</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-slate-900 pt-1">
                    <span>TOTAL INVOICE AMOUNT:</span>
                    <span className="text-indigo-600">₹{selectedTour.pricePerPerson * numTravelers}</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  id="btn_submit_tour_checkout"
                  type="submit"
                  disabled={bookingInProgress}
                  className="w-full py-3 bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-400 text-white font-bold font-mono text-[10px] uppercase tracking-widest border border-slate-950 transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2 mt-4"
                >
                  {bookingInProgress ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Clearing Booking Gateway...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm & Secure Booking</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="bg-slate-50 p-3 border border-slate-200 text-[9px] font-mono text-slate-400 leading-relaxed mt-6 uppercase" id="checkout_bottom_security_warning">
              🔒 256-Bit SSL Secured Reservation Clearing Network. Fully protected under national commuter travel covenants. Direct cancellations are cleared through the OTRS system within 24 hours.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
