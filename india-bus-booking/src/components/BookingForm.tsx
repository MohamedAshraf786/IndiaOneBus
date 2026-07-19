import React, { useState } from 'react';
import { TRANSLATIONS, POPULAR_INDIAN_CITIES } from '../data/mockData';
import { Language } from '../types';
import { MapPin, Calendar, Search, Heart, ShieldAlert, ArrowLeftRight, HelpCircle, Compass, Loader2 } from 'lucide-react';
import { Logo } from './Logo';

interface BookingFormProps {
  currentLanguage: Language;
  onSearch: (source: string, destination: string, date: string, returnDate: string, isSingleLady: boolean) => void;
  initialSource?: string;
  initialDestination?: string;
  onNotification?: (title: string, body: string, type?: 'info' | 'success' | 'alert') => void;
  onSwitchToPackages?: () => void;
}

export default function BookingForm({
  currentLanguage,
  onSearch,
  initialSource = '',
  initialDestination = '',
  onNotification,
  onSwitchToPackages
}: BookingFormProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [activeTab, setActiveTab] = useState<'booking' | 'package'>('booking');
  const [source, setSource] = useState(initialSource);
  const [destination, setDestination] = useState(initialDestination);
  const [isDetecting, setIsDetecting] = useState(false);

  const detectUserLocation = async () => {
    setIsDetecting(true);
    if (onNotification) {
      onNotification(
        "Detecting Location",
        "Requesting coordinate telemetry from your browser's GPS...",
        "info"
      );
    }

    const matchToIndianCity = (components: string[]): string | null => {
      // 1. Exact match first (case-insensitive)
      for (const comp of components) {
        if (!comp) continue;
        const exactMatch = POPULAR_INDIAN_CITIES.find(
          city => city.toLowerCase() === comp.toLowerCase()
        );
        if (exactMatch) return exactMatch;
      }

      // 2. Substring match
      for (const comp of components) {
        if (!comp) continue;
        const subMatch = POPULAR_INDIAN_CITIES.find(
          city => city.toLowerCase().includes(comp.toLowerCase()) || comp.toLowerCase().includes(city.toLowerCase())
        );
        if (subMatch) return subMatch;
      }

      return null;
    };

    const processCoords = async (latitude: number, longitude: number) => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
          {
            headers: {
              'Accept-Language': 'en'
            }
          }
        );
        if (!response.ok) throw new Error("Reverse geocoding query failed");
        const data = await response.json();
        
        if (data && data.address) {
          const addr = data.address;
          const components = [
            addr.city,
            addr.district,
            addr.county,
            addr.state_district,
            addr.town,
            addr.suburb,
            addr.village,
            addr.state
          ].filter(Boolean) as string[];

          const matchedCity = matchToIndianCity(components);
          if (matchedCity) {
            setSource(matchedCity);
            setSourceSearch('');
            if (onNotification) {
              onNotification(
                "Location Detected!",
                `Successfully mapped coordinates [${latitude.toFixed(4)}, ${longitude.toFixed(4)}] to registered station: ${matchedCity}.`,
                "success"
              );
            }
          } else {
            const fallbackName = addr.city || addr.district || addr.town || addr.state || "Chennai";
            setSource(fallbackName);
            setSourceSearch('');
            if (onNotification) {
              onNotification(
                "Location Resolved",
                `Resolved to ${fallbackName}. Set as your origin.`,
                "success"
              );
            }
          }
        } else {
          throw new Error("No address returned from geocoder");
        }
      } catch (err) {
        console.error("Reverse geocoding failed, falling back to IP:", err);
        await fallbackToIP();
      }
    };

    const fallbackToIP = async () => {
      try {
        if (onNotification) {
          onNotification(
            "Precision GPS Offline",
            "Resolving approximate location via secure national IP lookup...",
            "info"
          );
        }
        const response = await fetch("https://ipapi.co/json/");
        if (!response.ok) throw new Error("IP Geolocation service unavailable");
        const data = await response.json();
        
        if (data && (data.city || data.region)) {
          const components = [data.city, data.region].filter(Boolean) as string[];
          const matchedCity = matchToIndianCity(components);
          
          if (matchedCity) {
            setSource(matchedCity);
            setSourceSearch('');
            if (onNotification) {
              onNotification(
                "Location Resolved (IP)",
                `IP telemetry resolved to registered station: ${matchedCity}.`,
                "success"
              );
            }
          } else {
            const fallbackCity = data.city || "Chennai";
            setSource(fallbackCity);
            setSourceSearch('');
            if (onNotification) {
              onNotification(
                "Location Resolved (IP)",
                `Resolved to ${fallbackCity}. Set as your origin.`,
                "success"
              );
            }
          }
        } else {
          throw new Error("IP service returned incomplete payload");
        }
      } catch (ipErr) {
        console.error("IP fallback failed:", ipErr);
        setSource("Chennai");
        setSourceSearch('');
        if (onNotification) {
          onNotification(
            "Detection Offline",
            "Could not resolve network coordinates. Defaulted origin to Chennai Central hub.",
            "alert"
          );
        }
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await processCoords(latitude, longitude);
          setIsDetecting(false);
        },
        async (error) => {
          console.warn("Geolocation permission or resolution error:", error);
          await fallbackToIP();
          setIsDetecting(false);
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 10000 }
      );
    } else {
      await fallbackToIP();
      setIsDetecting(false);
    }
  };

  React.useEffect(() => {
    if (initialSource) {
      setSource(initialSource);
      setSourceSearch(initialSource);
    }
  }, [initialSource]);

  React.useEffect(() => {
    if (initialDestination) {
      setDestination(initialDestination);
      setDestSearch(initialDestination);
    }
  }, [initialDestination]);
  
  // Default to today and tomorrow
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [onwardDate, setOnwardDate] = useState(getTodayString());
  const [returnDate, setReturnDate] = useState('');
  const [isSingleLady, setIsSingleLady] = useState(false);

  // Auto-complete state
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [sourceSearch, setSourceSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');

  // Default popular hub suggestions when search is empty
  const defaultPopularHubs = ["Chennai", "Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Coimbatore", "Madurai", "Trichy", "Salem", "Nagercoil"];

  const filteredSources = (sourceSearch.trim() === ''
    ? defaultPopularHubs.filter(city => city !== destination)
    : POPULAR_INDIAN_CITIES.filter(city => 
        city.toLowerCase().includes(sourceSearch.toLowerCase()) && city !== destination
      )
  ).slice(0, 15);

  const filteredDestinations = (destSearch.trim() === ''
    ? defaultPopularHubs.filter(city => city !== source)
    : POPULAR_INDIAN_CITIES.filter(city => 
        city.toLowerCase().includes(destSearch.toLowerCase()) && city !== source
      )
  ).slice(0, 15);

  const handleSwap = () => {
    const tempSource = source || sourceSearch;
    const tempDest = destination || destSearch;
    setSource(tempDest);
    setDestination(tempSource);
    setSourceSearch(tempDest);
    setDestSearch(tempSource);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Resolve final source and destination stations dynamically
    let finalSource = source || sourceSearch.trim();
    if (!finalSource && sourceSearch.trim() === '') {
      alert("Please select or enter a Source station");
      return;
    }
    // If we have a matching district/city from the 750+ list case-insensitively, we format it beautifully
    const matchedSource = POPULAR_INDIAN_CITIES.find(c => c.toLowerCase() === finalSource.toLowerCase());
    if (matchedSource) finalSource = matchedSource;

    let finalDestination = destination || destSearch.trim();
    if (!finalDestination && destSearch.trim() === '') {
      alert("Please select or enter a Destination station");
      return;
    }
    const matchedDest = POPULAR_INDIAN_CITIES.find(c => c.toLowerCase() === finalDestination.toLowerCase());
    if (matchedDest) finalDestination = matchedDest;

    if (finalSource.toLowerCase() === finalDestination.toLowerCase()) {
      alert("Source and Destination stations cannot be the same");
      return;
    }

    onSearch(finalSource, finalDestination, onwardDate, returnDate, isSingleLady);
  };

  return (
    <div className="w-full bg-[#FAFAFA] pt-12 pb-16 px-4 relative overflow-hidden" id="booking_banner_wrapper">
      {/* Geometric background grid lines */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" id="geo_grid_pattern"></div>
      
      {/* Decorative Bus Backdrop Graphic with CSS */}
      <div className="absolute right-8 bottom-4 w-96 opacity-[0.04] pointer-events-none hidden lg:block" id="bus_backdrop_graphic">
        <svg viewBox="0 0 400 200" fill="currentColor" className="w-full h-full text-slate-900 object-cover">
          <path d="M50 150h300v-50c0-10-10-20-20-20H70c-10 0-20 10-20 20v50z" />
          <circle cx="100" cy="150" r="20" />
          <circle cx="300" cy="150" r="20" />
          <path d="M90 100h60v20H90zm130 0h60v20h-60z" fill="white" />
        </svg>
      </div>

      <div className="max-w-4xl mx-auto relative z-10" id="booking_content_area">
        
        {/* Real-time Connectivity Notice & Giant Bold Heading */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 text-left mb-10 select-none" id="banner_headings">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 bg-slate-900 text-white text-[9px] font-bold uppercase tracking-widest font-mono border border-slate-900">
                {t.networkConnectivityWarning}
              </span>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Active Live Connection: IndiaOneBus Inter-State Booking Hub</p>
            </div>

            <h1 className="bold-heading text-5xl sm:text-7xl md:text-[75px] lg:text-[85px] mb-3 uppercase text-slate-900 tracking-tighter leading-none font-display">
              Across<br/>
              <span className="text-indigo-600">The Nation.</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide mt-1 font-sans">
              🟢 {t.whatsappBooking}
            </p>
          </div>
          
          {/* Circular Logo Emblem right-aligned and perfectly scaled */}
          <div className="shrink-0 flex justify-start md:justify-end animate-fade-in">
            <Logo variant="full" size="180px" className="shadow-lg border border-slate-200/40 p-4 rounded-full bg-white transition-all duration-300 hover:rotate-3" />
          </div>
        </div>

        {/* Tab Selection (Bus Booking vs Package Tour) */}
        <div className="flex justify-start max-w-md -mb-[1px] gap-1" id="search_tabs_container">
          <button
            id="tab_bus_booking"
            onClick={() => setActiveTab('booking')}
            className={`flex items-center gap-2 px-5 py-3 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
              activeTab === 'booking'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            <span className="text-xs">🚌</span>
            <span>{t.busBookingTab}</span>
          </button>
          
          <button
            id="tab_package_tour"
            onClick={() => {
              if (onSwitchToPackages) {
                onSwitchToPackages();
              } else {
                setActiveTab('package');
              }
            }}
            className={`flex items-center gap-2 px-5 py-3 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
              activeTab === 'package'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            <span className="text-xs">🧳</span>
            <span>{t.packageTourTab}</span>
          </button>
        </div>

        {/* Search Main Booking Form Card with clean border */}
        {activeTab === 'booking' ? (
          <form 
            id="search_bus_form"
            onSubmit={handleSubmit}
            className="w-full bg-white border border-slate-200/90 p-6 md:p-8 shadow-sm transition-all relative border-t-4 border-t-slate-900"
          >
            <h2 className="text-[10px] font-bold font-mono uppercase tracking-widest text-slate-400 mb-6 pb-2 border-b border-slate-150" id="form_header">
              📍 {t.bookBusTicketsTitle}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center" id="form_inputs_grid">
              {/* Source Input */}
              <div className="md:col-span-3 relative group" id="source_group">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">
                  {t.sourceLabel}
                </label>
                <div className="relative border-b-2 border-slate-200 group-hover:border-indigo-600 transition-colors py-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                    <input
                      id="input_source"
                      type="text"
                      placeholder={t.selectSourcePlaceholder}
                      value={source || sourceSearch}
                      onFocus={() => setShowSourceDropdown(true)}
                      onBlur={() => setTimeout(() => setShowSourceDropdown(false), 200)}
                      onChange={(e) => {
                        setSourceSearch(e.target.value);
                        setSource('');
                        setShowSourceDropdown(true);
                      }}
                      className="w-full bg-transparent text-base font-black text-slate-800 border-none focus:outline-none placeholder-slate-300"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={detectUserLocation}
                    disabled={isDetecting}
                    className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-2 py-1 rounded-md font-black uppercase tracking-wider flex items-center gap-1 transition-all active:scale-95 disabled:opacity-50 shrink-0 select-none cursor-pointer"
                    title="Detect Current Location"
                  >
                    {isDetecting ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Locating...</span>
                      </>
                    ) : (
                      <>
                        <Compass className="w-3 h-3 text-indigo-600" />
                        <span>Detect</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Auto-suggest dropdown */}
                {showSourceDropdown && (
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto" id="source_suggestions">
                    {filteredSources.length > 0 ? (
                      filteredSources.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onMouseDown={() => {
                            setSource(city);
                            setSourceSearch('');
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-indigo-50 font-black border-b border-slate-100 last:border-b-0"
                        >
                          🏙️ {city}
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-xs text-slate-400 font-bold">No cities found</div>
                    )}
                  </div>
                )}
              </div>

              {/* Swap Button */}
              <div className="md:col-span-1 flex justify-center" id="swap_button_group">
                <button
                  type="button"
                  id="btn_swap_stations"
                  onClick={handleSwap}
                  className="p-2.5 rounded-full bg-slate-900 hover:bg-indigo-600 text-white transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                  title="Swap Stations"
                >
                  <ArrowLeftRight className="w-4 h-4 rotate-90 md:rotate-0" />
                </button>
              </div>

              {/* Destination Input */}
              <div className="md:col-span-3 relative group" id="destination_group">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">
                  {t.destinationLabel}
                </label>
                <div className="relative border-b-2 border-slate-200 group-hover:border-indigo-600 transition-colors py-1.5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                  <input
                    id="input_destination"
                    type="text"
                    placeholder={t.selectDestinationPlaceholder}
                    value={destination || destSearch}
                    onFocus={() => setShowDestDropdown(true)}
                    onBlur={() => setTimeout(() => setShowDestDropdown(false), 200)}
                    onChange={(e) => {
                      setDestSearch(e.target.value);
                      setDestination('');
                      setShowDestDropdown(true);
                    }}
                    className="w-full bg-transparent text-base font-black text-slate-800 border-none focus:outline-none placeholder-slate-300"
                  />
                </div>

                {/* Auto-suggest dropdown */}
                {showDestDropdown && (
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto" id="destination_suggestions">
                    {filteredDestinations.length > 0 ? (
                      filteredDestinations.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onMouseDown={() => {
                            setDestination(city);
                            setDestSearch('');
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-indigo-50 font-black border-b border-slate-100 last:border-b-0"
                        >
                          🏙️ {city}
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-xs text-slate-400 font-bold">No cities found</div>
                    )}
                  </div>
                )}
              </div>

              {/* Onward Date */}
              <div className="md:col-span-2 relative group" id="onward_group">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">
                  {t.onwardLabel}
                </label>
                <div className="relative border-b-2 border-slate-200 group-hover:border-indigo-600 transition-colors py-1.5 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                  <input
                    id="input_onward_date"
                    type="date"
                    min={getTodayString()}
                    value={onwardDate}
                    onChange={(e) => setOnwardDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-black text-slate-800 border-none focus:outline-none"
                  />
                </div>
              </div>

              {/* Return Date */}
              <div className="md:col-span-2 relative group" id="return_group">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center justify-between group-hover:text-indigo-600 transition-colors">
                  <span>{t.returnLabel}</span>
                  <span className="text-[8px] text-slate-400 font-bold normal-case">Optional</span>
                </label>
                <div className="relative border-b-2 border-slate-200 group-hover:border-indigo-600 transition-colors py-1.5 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                  <input
                    id="input_return_date"
                    type="date"
                    min={onwardDate || getTodayString()}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-black text-slate-800 border-none focus:outline-none"
                  />
                </div>
              </div>

              {/* Single Lady & Search Buttons row */}
              <div className="md:col-span-12 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-6 border-t border-slate-200/50" id="form_actions_row">
                
                {/* Single Lady priority checkbox */}
                <label 
                  id="single_lady_wrapper"
                  className={`flex items-center gap-3 px-5 py-3 rounded-none border cursor-pointer transition-all ${
                    isSingleLady 
                      ? 'bg-pink-50/60 border-pink-400 text-pink-700 scale-[1.01]' 
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    id="chk_single_lady"
                    checked={isSingleLady}
                    onChange={(e) => setIsSingleLady(e.target.checked)}
                    className="w-4 h-4 text-pink-600 border-slate-300 rounded-none focus:ring-pink-500 cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 select-none text-[10px] font-bold font-mono uppercase tracking-wider">
                    <Heart className={`w-3.5 h-3.5 ${isSingleLady ? 'fill-pink-500 text-pink-500 animate-pulse' : 'text-slate-400'}`} />
                    <span>{t.singleLadyLabel} Priority</span>
                  </div>
                </label>

                {/* Submit button (Styled to match design-spec uppercase bold letter-spacing) */}
                <button
                  type="submit"
                  id="btn_search_bus"
                  className="w-full sm:w-auto bg-slate-900 hover:bg-indigo-600 text-white font-bold px-8 py-4 rounded-none border border-slate-950 transition-all hover:scale-[1.01] active:scale-[0.99] uppercase text-xs tracking-widest flex items-center justify-center gap-2 cursor-pointer font-mono"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{t.searchBusBtn}</span>
                </button>
              </div>

            </div>
          </form>
        ) : (
          /* Package Tour View */
          <div 
            id="package_tour_box"
            className="w-full bg-white border border-slate-200/90 p-8 shadow-sm transition-all text-center border-t-4 border-t-slate-900"
          >
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🌴</span>
            </div>
            <h3 className="text-lg font-bold font-display uppercase tracking-tight text-slate-800">State Tourism Packages (TTDC)</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
              Book curated weekend packages, religious heritage tours, temple circuits, and hill station group journeys with state-certified guides and premium sleeper accommodation.
            </p>
            <div className="flex justify-center gap-3 mt-6">
              <button 
                id="btn_ttdc_explore"
                onClick={() => {
                  if (onSwitchToPackages) {
                    onSwitchToPackages();
                  } else {
                    alert("Exploring state tourist packages across South India & Hill stations.");
                  }
                }} 
                className="px-5 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white text-[9px] font-bold font-mono uppercase tracking-widest border border-slate-950 transition-all cursor-pointer"
              >
                Explore Tours
              </button>
              <button 
                id="btn_ttdc_contact"
                onClick={() => alert("Contact National Tourism Helpdesk at: 1800-425-3111")}
                className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-900 text-[9px] font-bold font-mono uppercase tracking-widest border border-slate-200 transition-all cursor-pointer"
              >
                Call Helpline
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
