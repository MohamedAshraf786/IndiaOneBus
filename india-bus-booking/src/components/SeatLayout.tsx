import React, { useState, useMemo } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Bus, Language, Seat } from '../types';
import { Sparkles, UserCheck, Armchair, HelpCircle, ArrowLeft } from 'lucide-react';

interface SeatLayoutProps {
  currentLanguage: Language;
  bus: Bus;
  isSingleLady: boolean;
  onBack: () => void;
  onProceedToCheckout: (selectedSeats: string[], passengerName: string, passengerEmail: string, passengerPhone: string) => void;
}

export default function SeatLayout({
  currentLanguage,
  bus,
  isSingleLady,
  onBack,
  onProceedToCheckout
}: SeatLayoutProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [activeBerth, setActiveBerth] = useState<'lower' | 'upper'>('lower');

  // Passenger state
  const [passengerName, setPassengerName] = useState(() => {
    try {
      const active = localStorage.getItem('active_user');
      if (active) {
        return JSON.parse(active).name || '';
      }
    } catch (e) {}
    return '';
  });
  const [passengerEmail, setPassengerEmail] = useState(() => {
    try {
      const active = localStorage.getItem('active_user');
      if (active) {
        return JSON.parse(active).email || '';
      }
    } catch (e) {}
    return '';
  });
  const [passengerPhone, setPassengerPhone] = useState(() => {
    try {
      const active = localStorage.getItem('active_user');
      if (active) {
        const ph = JSON.parse(active).phone || '';
        return ph.replace(/^\+91\s*/, ''); // strip prefix if present
      }
    } catch (e) {}
    return '';
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const isSleeper = bus.type.includes('Sleeper');

  // Generate dynamic, realistic seat data for this bus
  const seatMap = useMemo(() => {
    const seats: Seat[] = [];
    const rows = isSleeper ? 6 : 10;
    const columns = isSleeper ? 3 : 4; // 3 columns for sleeper (L1 | L2 L3), 4 for seater (W1 A2 | A3 W4)

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= columns; c++) {
        // Deterministic book status so it is consistent
        const seatId = `${isSleeper ? (activeBerth === 'lower' ? 'L' : 'U') : 'S'}-${r}-${c}`;
        const number = `${isSleeper ? (activeBerth === 'lower' ? 'L' : 'U') : 'S'}${r}${String.fromCharCode(64 + c)}`;
        
        // Mocking booked seats (about 45% are pre-booked)
        const seatHash = (r * 7 + c * 13 + (activeBerth === 'lower' ? 3 : 9)) % 100;
        const isBooked = seatHash < 42;

        // Mocking single lady seat (specific rows are designated for women)
        const isSingleLadySeat = r <= 3 && c === 1;

        seats.push({
          id: seatId,
          number,
          type: isSleeper ? 'sleeper' : 'seater',
          isBooked,
          isSingleLady: isSingleLadySeat,
          row: r,
          column: c,
          berth: isSleeper ? activeBerth : 'lower'
        });
      }
    }
    return seats;
  }, [bus.id, isSleeper, activeBerth]);

  const handleSeatClick = (seat: Seat) => {
    if (seat.isBooked) return;
    
    // Safety check: if user is booking but single lady seats are clicked
    if (isSingleLady && !seat.isSingleLady) {
      // Just normal select is fine
    }

    if (selectedSeats.includes(seat.number)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat.number));
    } else {
      if (selectedSeats.length >= 6) {
        alert("Maximum 6 seats can be booked at once.");
        return;
      }
      setSelectedSeats([...selectedSeats, seat.number]);
    }
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }
    if (!passengerName.trim()) {
      alert("Passenger Name is required.");
      return;
    }
    if (!passengerEmail.trim() || !passengerEmail.includes('@')) {
      alert("Please enter a valid email address.");
      return;
    }
    if (!passengerPhone.trim() || passengerPhone.length < 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    onProceedToCheckout(selectedSeats, passengerName, passengerEmail, passengerPhone);
  };

  const totalFare = selectedSeats.length * bus.fare;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8" id="seat_selection_view">
      
      {/* Back Navigation Bar */}
      <div className="mb-6 flex items-center justify-between" id="seat_navigation_bar">
        <button
          id="btn_back_to_buses"
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-900 font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Buses List</span>
        </button>
        <span className="text-[9px] bg-slate-900 text-white px-3 py-1.5 rounded-none font-bold font-mono uppercase tracking-widest border border-slate-950">
          OTRS SEAT ENGINE v4.2
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="seat_selection_columns">
        
        {/* Left Side: Seat Map Visualizers */}
        <div className="lg:col-span-7 bg-white border border-slate-200 p-6 rounded-none relative border-t-4 border-t-slate-900 shadow-sm" id="seat_map_panel">
          
          {/* Header & Berth Toggles */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 mb-6" id="berth_selection_row">
            <div>
              <h3 className="text-lg font-bold font-display uppercase tracking-tight text-slate-900">{bus.name}</h3>
              <p className="text-xs text-slate-500 font-medium">Click on available berths/seats to select your journey seats</p>
            </div>

            {/* Berth Toggle (Only for Sleeper Buses) */}
            {isSleeper && (
              <div className="flex bg-slate-50 p-1 rounded-none border border-slate-200" id="berth_toggle_tabs">
                <button
                  type="button"
                  id="tab_lower_berth"
                  onClick={() => setActiveBerth('lower')}
                  className={`px-4 py-2 rounded-none text-[9px] font-bold font-mono uppercase tracking-widest transition-all ${
                    activeBerth === 'lower'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Lower Berth
                </button>
                <button
                  type="button"
                  id="tab_upper_berth"
                  onClick={() => setActiveBerth('upper')}
                  className={`px-4 py-2 rounded-none text-[9px] font-bold font-mono uppercase tracking-widest transition-all ${
                    activeBerth === 'upper'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Upper Berth
                </button>
              </div>
            )}
          </div>

          {/* Color Indicators Legends */}
          <div className="flex flex-wrap items-center gap-4 pb-6 border-b border-slate-100/70 mb-6 text-[10px] text-slate-500 font-bold font-mono justify-center uppercase tracking-wider" id="seat_legends">
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-white border border-slate-300 rounded-none"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-slate-300 border border-slate-400 rounded-none"></div>
              <span>Booked</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-slate-900 border border-slate-950 rounded-none"></div>
              <span className="text-slate-950">Selected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-pink-100 border border-pink-400 rounded-none"></div>
              <span className="text-pink-700">Lady Reserved</span>
            </div>
          </div>

          {/* Inner Bus cabin Layout structure */}
          <div className="w-full flex justify-center py-6" id="bus_cabin_wrapper">
            <div className="relative border-2 border-slate-900 rounded-none bg-slate-50 p-6 max-w-sm w-full" id="cabin_outer_shell">
              {/* Front Dashboard / Steering visual */}
              <div className="flex justify-between items-center pb-4 border-b-2 border-dashed border-slate-300 mb-6" id="driver_cabin">
                <div className="flex flex-col items-start gap-1">
                  <span className="text-[8px] bg-slate-900 text-white font-bold px-1.5 py-0.5 rounded-none uppercase tracking-widest font-mono">Entrance</span>
                  <div className="w-3 h-5 bg-emerald-500 rounded-none"></div>
                </div>
                <div className="flex flex-col items-end gap-1 text-right">
                  <span className="text-[8px] text-slate-400 font-bold font-mono uppercase tracking-wider">DRIVER</span>
                  <div className="w-8 h-8 rounded-none border-2 border-slate-400 flex items-center justify-center font-bold text-slate-500 text-xs font-mono bg-white">
                    ⚙️
                  </div>
                </div>
              </div>

              {/* Grid Layout of Seats */}
              <div className="space-y-4" id="cabin_seat_grid">
                {Array.from(new Set(seatMap.map(s => s.row))).map(rowNum => {
                  const rowSeats = seatMap.filter(s => s.row === rowNum);
                  
                  return (
                    <div key={rowNum} className="flex items-center justify-between gap-2" id={`seat_row_${rowNum}`}>
                      {/* Left Column Window Seat */}
                      {rowSeats.slice(0, 1).map(seat => {
                        const isSelected = selectedSeats.includes(seat.number);
                        return (
                          <button
                            key={seat.id}
                            id={`seat_btn_${seat.number}`}
                            type="button"
                            onClick={() => handleSeatClick(seat)}
                            disabled={seat.isBooked}
                            className={`flex flex-col items-center justify-center rounded-none border text-[10px] font-bold font-mono select-none transition-all cursor-pointer ${
                              seat.isBooked 
                                ? 'bg-slate-300 border-slate-400 text-slate-500 cursor-not-allowed' 
                                : isSelected
                                  ? 'bg-slate-900 border-slate-950 text-white scale-105 shadow-sm'
                                  : seat.isSingleLady
                                    ? 'bg-pink-100 border-pink-400 text-pink-700 hover:bg-pink-200'
                                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                            } ${isSleeper ? 'w-14 h-11' : 'w-11 h-11'}`}
                          >
                            <span>{seat.number}</span>
                            {isSleeper ? <span className="text-[8px] opacity-75">🛌</span> : <span className="text-[8px] opacity-75">🪑</span>}
                          </button>
                        );
                      })}

                      {/* Aisle Walkway spacer */}
                      <div className="w-12 text-center text-[10px] text-slate-300 font-bold select-none tracking-widest uppercase font-mono">
                        {rowNum === 1 ? 'Aisle' : '•'}
                      </div>

                      {/* Right Columns Seats */}
                      <div className="flex gap-2" id={`row_right_${rowNum}`}>
                        {rowSeats.slice(1).map(seat => {
                          const isSelected = selectedSeats.includes(seat.number);
                          return (
                            <button
                              key={seat.id}
                              id={`seat_btn_${seat.number}`}
                              type="button"
                              onClick={() => handleSeatClick(seat)}
                              disabled={seat.isBooked}
                              className={`flex flex-col items-center justify-center rounded-none border text-[10px] font-bold font-mono select-none transition-all cursor-pointer ${
                                seat.isBooked 
                                  ? 'bg-slate-300 border-slate-400 text-slate-500 cursor-not-allowed' 
                                  : isSelected
                                    ? 'bg-slate-900 border-slate-950 text-white scale-105 shadow-sm'
                                    : seat.isSingleLady
                                      ? 'bg-pink-100 border-pink-400 text-pink-700 hover:bg-pink-200'
                                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                              } ${isSleeper ? 'w-14 h-11' : 'w-11 h-11'}`}
                            >
                              <span>{seat.number}</span>
                              {isSleeper ? <span className="text-[8px] opacity-75">🛌</span> : <span className="text-[8px] opacity-75">🪑</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Back Exhaust Visual */}
              <div className="pt-6 text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest" id="cabin_back_bumper">
                🚍 Rear Engine Club Class Bus 🚍
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Passenger Form and Costing Summary */}
        <div className="lg:col-span-5 bg-white border border-slate-200 p-6 rounded-none relative border-t-4 border-t-slate-900 shadow-sm" id="costing_panel">
          <h3 className="text-sm font-bold font-display uppercase text-slate-800 pb-3 border-b border-slate-150 mb-5">
            📝 Passenger Details & Ticket Summary
          </h3>

          {/* Seat Selected Badges list */}
          <div className="mb-6" id="summary_selection_info">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">{t.selectedSeats}</span>
            {selectedSeats.length > 0 ? (
              <div className="flex flex-wrap gap-2" id="selected_seat_badges">
                {selectedSeats.map(seat => (
                  <span
                    key={seat}
                    className="px-3 py-1.5 bg-slate-50 text-slate-900 border border-slate-300 rounded-none text-[10px] font-bold font-mono uppercase tracking-wide"
                  >
                    Seat {seat}
                  </span>
                ))}
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-none text-[11px] text-slate-500 text-center font-medium font-mono">
                No seats selected yet. Please tap on seats inside the bus layout.
              </div>
            )}
          </div>

          {/* Price Calculation Row */}
          <div className="bg-[#FAFAFA] border border-slate-200 rounded-none p-4 mb-6" id="amount_box">
            <div className="flex justify-between items-center mb-1 text-[10px] text-slate-500 font-bold font-mono uppercase tracking-wider">
              <span>Seats Selected</span>
              <span>{selectedSeats.length} Seats</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold font-mono uppercase tracking-wider mb-2">
              <span>Seat Cost (Each)</span>
              <span>₹{bus.fare}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-700 uppercase font-mono">Total Fare Amount</span>
              <span className="text-xl font-bold font-display text-slate-900">₹{totalFare}</span>
            </div>
          </div>

          {/* Passenger Input Form */}
          <form id="passenger_info_form" onSubmit={handleBookSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                Primary Passenger Name
              </label>
              <input
                id="input_passenger_name"
                type="text"
                required
                placeholder="Enter full name of commuter"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Email ID
                </label>
                <input
                  id="input_passenger_email"
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={passengerEmail}
                  onChange={(e) => setPassengerEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 select-none font-mono">
                    +91
                  </span>
                  <input
                    id="input_passenger_phone"
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    placeholder="7904466180"
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Lady priority notification box */}
            {isSingleLady && (
              <div className="p-3 bg-pink-50/60 border border-pink-200 rounded-none text-[10px] text-pink-800 font-mono flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-pink-600" />
                <span>Single Lady priority booking confirms that neighboring berths are reserved for women.</span>
              </div>
            )}

            {/* Submit checkout Button */}
            <button
              type="submit"
              id="btn_proceed_to_payment"
              disabled={selectedSeats.length === 0}
              className={`w-full py-3.5 text-center font-bold uppercase text-[10px] tracking-widest font-mono rounded-none border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                selectedSeats.length > 0
                  ? 'bg-slate-900 border-slate-950 text-white hover:bg-indigo-600'
                  : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{t.proceedToPay} (₹{totalFare})</span>
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
