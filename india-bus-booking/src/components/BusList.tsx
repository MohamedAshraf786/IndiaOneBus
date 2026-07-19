import React, { useState, useMemo } from 'react';
import { TRANSLATIONS, MOCK_BUSES } from '../data/mockData';
import { Bus, Language } from '../types';
import { Clock, Filter, ArrowUpDown, Star, Compass, ShieldCheck } from 'lucide-react';

interface BusListProps {
  currentLanguage: Language;
  source: string;
  destination: string;
  date: string;
  isSingleLady: boolean;
  onSelectBus: (bus: Bus) => void;
}

export default function BusList({
  currentLanguage,
  source,
  destination,
  date,
  isSingleLady,
  onSelectBus
}: BusListProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [filterType, setFilterType] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('rating');

  // Dynamically calculate mock prices and routes to match the user's searched cities perfectly
  const customizedBuses = useMemo(() => {
    // Generate a basic distance factor based on characters to make different routes have different prices
    const combinedLength = (source.length + destination.length) * 45;
    
    return MOCK_BUSES.map((bus, idx) => {
      // Scale fare dynamically so it looks highly realistic
      let calculatedFare = Math.max(380, combinedLength + (idx * 120));
      if (bus.type.includes('Volvo') || bus.type.includes('Scania')) {
        calculatedFare = Math.floor(calculatedFare * 1.4);
      } else if (bus.type.includes('Express')) {
        calculatedFare = Math.floor(calculatedFare * 0.7);
      }

      // Format date beautifully
      const formattedDate = new Date(date).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });

      return {
        ...bus,
        fare: calculatedFare,
        route: [source, ...bus.route.slice(1, -1), destination],
        formattedDate
      };
    });
  }, [source, destination, date]);

  // Apply filters
  const filteredBuses = useMemo(() => {
    let result = [...customizedBuses];
    if (filterType !== 'All') {
      result = result.filter(bus => {
        if (filterType === 'AC') {
          return bus.type.includes('AC') || bus.type.includes('Volvo') || bus.type.includes('Scania');
        }
        if (filterType === 'Sleeper') {
          return bus.type.includes('Sleeper');
        }
        if (filterType === 'Express') {
          return bus.type.includes('Express');
        }
        return true;
      });
    }

    // Apply sorting
    if (sortBy === 'price_low') {
      result.sort((a, b) => a.fare - b.fare);
    } else if (sortBy === 'price_high') {
      result.sort((a, b) => b.fare - a.fare);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'departure') {
      result.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    }

    return result;
  }, [customizedBuses, filterType, sortBy]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8" id="bus_list_view">
      
      {/* Route Headline Banner */}
      <div className="bg-white border border-slate-200/90 rounded-none p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-t-4 border-t-indigo-600 shadow-sm" id="route_headline_banner">
        <div>
          <h2 className="bold-heading text-2xl md:text-3xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2 font-display">
            <span>🗺️</span>
            <span>{source} ➔ {destination}</span>
          </h2>
          <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-1 font-mono">
            📅 {new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} 
            {isSingleLady && <span className="ml-2 text-pink-600 bg-pink-50 px-2 py-0.5 rounded-none border border-pink-200 font-bold font-mono">👩 Single Lady Priority Applied</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 text-[9px] font-bold font-mono text-emerald-700 bg-emerald-50 px-4 py-2 rounded-none border border-emerald-200" id="secured_route_badge">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>GSTIN & GPS SAFE CERTIFIED OTRS ROUTE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="buses_main_layout">
        {/* Sidebar Filters */}
        <div className="bg-white border border-slate-200/90 rounded-none p-5 h-fit shadow-sm border-t-4 border-t-slate-900" id="filters_sidebar">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/50 mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 text-[10px] uppercase tracking-wider font-mono">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span>Filters & Sort</span>
            </h3>
            <button
              id="btn_reset_filters"
              onClick={() => { setFilterType('All'); setSortBy('rating'); }}
              className="text-[9px] text-indigo-600 hover:underline font-bold font-mono uppercase tracking-wider cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Sort Selection */}
          <div className="mb-6" id="sort_selection_group">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-3">Sort By</label>
            <div className="space-y-1">
              {[
                { value: 'rating', label: '⭐ Highest Rating' },
                { value: 'price_low', label: '💵 Price: Low to High' },
                { value: 'price_high', label: '💵 Price: High to Low' },
                { value: 'departure', label: '⏱️ Departure Time' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  id={`sort_opt_${opt.value}`}
                  onClick={() => setSortBy(opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-none text-[10px] font-bold font-mono transition-all flex items-center justify-between cursor-pointer border ${
                    sortBy === opt.value
                      ? 'bg-slate-50 border-slate-400 text-slate-900 border-l-4 border-l-slate-900'
                      : 'text-slate-500 hover:bg-slate-50 border-transparent'
                  }`}
                >
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filter Type */}
          <div id="filter_type_group">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-3">Bus Type</label>
            <div className="space-y-1">
              {[
                { value: 'All', label: '⚡ All Bus Types' },
                { value: 'AC', label: '❄️ AC Sleeper & Premium' },
                { value: 'Sleeper', label: '🛌 Sleeper Berths' },
                { value: 'Express', label: '🚌 Non-AC Express Services' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  id={`filter_opt_${opt.value}`}
                  onClick={() => setFilterType(opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-none text-[10px] font-bold font-mono transition-all cursor-pointer border ${
                    filterType === opt.value
                      ? 'bg-slate-900 text-white border-slate-950'
                      : 'text-slate-500 hover:bg-slate-50 border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bus List Results */}
        <div className="lg:col-span-3 space-y-5" id="buses_cards_container">
          <div className="flex justify-between items-center text-slate-400 text-[9px] font-bold font-mono uppercase tracking-wider px-2" id="results_count_bar">
            <span>Showing <strong className="text-slate-700 font-bold">{filteredBuses.length}</strong> {t.searchResultTitle}</span>
            <span>Flexible Ticket Cancellations Enabled</span>
          </div>

          {filteredBuses.length > 0 ? (
            filteredBuses.map((bus) => (
              <div
                key={bus.id}
                id={`bus_card_${bus.id}`}
                className="bg-white border border-slate-200 hover:border-slate-400 rounded-none p-6 transition-all flex flex-col md:flex-row justify-between items-stretch gap-6 relative overflow-hidden group shadow-xs"
              >
                {/* Visual Accent for Premium classes */}
                {(bus.type.includes('Volvo') || bus.type.includes('Scania')) ? (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-slate-900"></div>
                ) : (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-slate-200"></div>
                )}

                {/* Left Side: Name and Type */}
                <div className="flex-1 flex flex-col justify-between" id="bus_card_info">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-bold text-slate-900 text-base uppercase tracking-tight font-display">{bus.name}</span>
                      <span className="text-[8px] bg-slate-50 text-slate-600 font-bold font-mono px-2 py-0.5 rounded-none border border-slate-200">
                        ID: {bus.id}
                      </span>
                      {(bus.type.includes('Volvo') || bus.type.includes('Scania')) && (
                        <span className="text-[8px] bg-indigo-50 text-indigo-700 font-bold font-mono px-2 py-0.5 rounded-none border border-indigo-200 tracking-wider uppercase">
                          ★ Premium
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide font-mono">{bus.type} • Air Suspension OTRS Coach</p>
                  </div>

                  {/* Stops Timeline */}
                  <div className="mt-4 bg-[#FAFAFA] rounded-none p-4 border border-slate-200" id="route_timeline">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">Stops Route</span>
                    <p className="text-xs text-slate-600 font-medium flex flex-wrap items-center gap-1 font-sans">
                      {bus.route.map((stop, sIdx) => (
                        <React.Fragment key={stop}>
                          <span className={`${sIdx === 0 || sIdx === bus.route.length - 1 ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>{stop}</span>
                          {sIdx < bus.route.length - 1 && <span className="text-slate-300 font-normal">➔</span>}
                        </React.Fragment>
                      ))}
                    </p>
                  </div>
                </div>

                {/* Middle Side: Timing and Duration */}
                <div className="flex flex-col justify-center items-center md:px-6 md:border-l md:border-r border-slate-200" id="bus_card_timing">
                  <div className="flex items-center gap-8 justify-between w-full md:w-auto" id="timing_row">
                    <div className="text-center">
                      <span className="block font-bold text-slate-950 text-lg tracking-tight leading-none mb-1 font-display">{bus.departureTime}</span>
                      <span className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase">{source}</span>
                    </div>

                    <div className="flex flex-col items-center justify-center min-w-[80px]" id="duration_indicator">
                      <span className="text-[8px] text-slate-500 font-bold font-mono tracking-wider uppercase">{bus.duration}</span>
                      <div className="w-20 h-1 bg-slate-200 rounded-none my-1.5 relative">
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-900 rounded-none border border-white shadow-xs"></div>
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-400 rounded-none border border-white shadow-xs"></div>
                      </div>
                      <span className="text-[8px] text-slate-400 font-bold font-mono tracking-widest uppercase">Direct</span>
                    </div>

                    <div className="text-center">
                      <span className="block font-bold text-slate-950 text-lg tracking-tight leading-none mb-1 font-display">{bus.arrivalTime}</span>
                      <span className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase">{destination}</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Price, Rating, Action */}
                <div className="flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end gap-4 min-w-[140px]" id="bus_card_pricing">
                  <div className="text-left md:text-right">
                    <div className="flex items-center justify-end gap-1 mb-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-bold text-slate-900 font-mono">{bus.rating}</span>
                    </div>
                    <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono">{t.seatsAvailable}: <strong className="text-slate-700 font-bold font-mono">{bus.seatsAvailable}</strong></span>
                  </div>

                  <div className="text-right md:text-right">
                    <span className="text-xl font-bold text-slate-900 tracking-tight block leading-none font-display">₹{bus.fare}</span>
                    <span className="block text-[8px] text-slate-400 font-bold font-mono uppercase tracking-wider mt-0.5">All taxes included</span>
                  </div>

                  <button
                    id={`btn_select_seats_${bus.id}`}
                    onClick={() => onSelectBus(bus)}
                    className="px-5 py-3 bg-slate-900 hover:bg-indigo-600 border border-slate-950 text-white font-bold rounded-none transition-all text-[10px] font-mono uppercase tracking-widest cursor-pointer shadow-xs"
                  >
                    {t.selectSeats}
                  </button>
                </div>

              </div>
            ))
          ) : (
            <div className="bg-white border border-slate-200/90 rounded-none p-12 text-center shadow-xs border-t-4 border-t-slate-400" id="no_buses_box">
              <div className="w-12 h-12 bg-slate-50 border border-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔍</span>
              </div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide font-mono">No buses available for this filter</h3>
              <p className="text-[11px] text-slate-400 mt-1.5 font-medium">Try resetting the filters or modifying your search dates.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
