import React, { useState, useEffect, useMemo, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { TRANSLATIONS, POPULAR_INDIAN_CITIES, MOCK_BUS_ROUTES } from '../data/mockData';
import { Language, Booking } from '../types';
import { Compass, Clock, MapPin, Play, Pause, AlertTriangle, CheckCircle, Navigation, Route, RotateCcw, HelpCircle, ArrowRight } from 'lucide-react';
import OSMMap from './OSMMap';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface TrackingViewProps {
  currentLanguage: Language;
  activeBooking?: Booking;
  onTriggerNotification: (title: string, body: string) => void;
}

// Sub-translations for routing
const ROUTE_TRANSLATIONS = {
  en: {
    trackerTab: "🎫 Ticket Tracker",
    plannerTab: "🛣️ Route Planner & Optimizer",
    customRouteTitle: "Google Maps Route Planner",
    customRouteSubtitle: "Compare and select the Minimal Distance Route and Fastest Route for any Indian cities.",
    fromLabel: "Origin (From City)",
    toLabel: "Destination (To City)",
    travelModeLabel: "Travel Mode",
    calcBtn: "Calculate & Choose Route",
    calculating: "Analyzing Google Maps Routing layers...",
    fastestTag: "Fastest Route (Time Optimized)",
    minimalTag: "Minimal Route (Shortest Distance)",
    duration: "Duration",
    distance: "Distance",
    routeAlt: "Route Option",
    activeBusTracking: "Active Bus Tracking",
    activeBusTrackingSub: "Real-time telemetry and simulated GPS progress along your calculated route.",
    changeRoute: "Compare different ticket",
    driverName: "Duty Driver",
    speedLimit: "Speed Limit",
    cabinClimate: "Cabin Climate",
    underLimit: "✓ Normal Speed",
    climateSet: "✓ Climate Active",
  },
  hi: {
    trackerTab: "🎫 टिकट ट्रैकर",
    plannerTab: "🛣️ मार्ग योजनाकार और अनुकूलक",
    customRouteTitle: "गूगल मैप्स मार्ग योजनाकार",
    customRouteSubtitle: "किसी भी भारतीय शहर के लिए न्यूनतम दूरी मार्ग और सबसे तेज़ मार्ग की तुलना करें और चुनें।",
    fromLabel: "प्रस्थान (शहर से)",
    toLabel: "गंतव्य (शहर तक)",
    travelModeLabel: "यात्रा का साधन",
    calcBtn: "मार्ग की गणना करें और चुनें",
    calculating: "गूगल मैप्स रूटिंग परतों का विश्लेषण किया जा रहा है...",
    fastestTag: "सबसे तेज़ मार्ग (समय अनुकूलित)",
    minimalTag: "न्यूनतम मार्ग (लघुतम दूरी)",
    duration: "अवधि",
    distance: "दूरी",
    routeAlt: "मार्ग विकल्प",
    activeBusTracking: "सक्रिय बस ट्रैकिंग",
    activeBusTrackingSub: "आपके परिकलित मार्ग के साथ वास्तविक समय टेलीमेट्री और सिम्युलेटेड जीपीएस प्रगति।",
    changeRoute: "अलग टिकट की तुलना करें",
    driverName: "ड्यूटी ड्राइवर",
    speedLimit: "गति सीमा",
    cabinClimate: "केबिन तापमान",
    underLimit: "✓ सामान्य गति",
    climateSet: "✓ जलवायु सक्रिय",
  },
  ta: {
    trackerTab: "🎫 டிக்கெட் டிராக்கர்",
    plannerTab: "🛣️ வழித் திட்டமிடல் & உகப்பாக்கம்",
    customRouteTitle: "கூகுள் மேப்ஸ் வழித் திட்டமிடல்",
    customRouteSubtitle: "இந்திய நகரங்களுக்கு இடையேயான குறைந்தபட்ச தூர வழி மற்றும் அதிவேக வழியை ஒப்பிட்டு தேர்வு செய்யவும்.",
    fromLabel: "புறப்படும் இடம் (From)",
    toLabel: "சேருமிடம் (To)",
    travelModeLabel: "பயண முறை",
    calcBtn: "வழியை கணக்கிட்டு தேர்வுசெய்",
    calculating: "கூகுள் மேப்ஸ் வழித் தரவுகளை பகுப்பாய்வு செய்கிறது...",
    fastestTag: "அதிவேக வழி (நேர உகப்பாக்கம்)",
    minimalTag: "குறைந்தபட்ச வழி (குறுகிய தூரம்)",
    duration: "பயண நேரம்",
    distance: "தொலைவு",
    routeAlt: "வழி விருப்பம்",
    activeBusTracking: "செயலில் உள்ள பேருந்து கண்காணிப்பு",
    activeBusTrackingSub: "உங்கள் கணக்கிடப்பட்ட வழியில் நிகழ்நேர டெலிமெட்ரி மற்றும் உருவகப்படுத்தப்பட்ட ஜிபிஎஸ் முன்னேற்றம்.",
    changeRoute: "வேறு டிக்கெட்டை ஒப்பிடுக",
    driverName: "பேருந்து ஓட்டுநர்",
    speedLimit: "வேக வரம்பு",
    cabinClimate: "ஏசி வெப்பநிலை",
    underLimit: "✓ சாதாரண வேகம்",
    climateSet: "✓ ஏசி செயல்படுகிறது",
  }
};

export default function TrackingView({
  currentLanguage,
  activeBooking,
  onTriggerNotification
}: TrackingViewProps) {
  const t = TRANSLATIONS[currentLanguage];
  const rt = ROUTE_TRANSLATIONS[currentLanguage] || ROUTE_TRANSLATIONS.en;

  const [activeTab, setActiveTab] = useState<'tracker' | 'planner'>('tracker');
  const [ticketInput, setTicketInput] = useState('');
  const [searchedBooking, setSearchedBooking] = useState<Booking | null>(null);

  // Map Provider selection - automatically falls back to OSM if Google Key is missing
  const [mapProvider, setMapProvider] = useState<'google' | 'osm'>(hasValidKey ? 'google' : 'osm');

  // Custom planner inputs
  const [plannerOrigin, setPlannerOrigin] = useState('Chennai');
  const [plannerDestination, setPlannerDestination] = useState('Bengaluru');
  const [plannerTravelMode, setPlannerTravelMode] = useState<'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT'>('DRIVING');

  // Unified trigger states for routing engine
  const [routeQuery, setRouteQuery] = useState<{
    origin: string;
    destination: string;
    travelMode: 'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT';
    isTracking: boolean;
  } | null>(null);

  // Simulation states
  const [progress, setProgress] = useState(25);
  const [isSimulating, setIsSimulating] = useState(true);
  const [speed, setSpeed] = useState(62);
  const [temp, setTemp] = useState(22);

  // Route result states computed by map engine
  const [computedRoutes, setComputedRoutes] = useState<any[]>([]);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [originCoords, setOriginCoords] = useState<google.maps.LatLngLiteral | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<google.maps.LatLngLiteral | null>(null);
  const [isComputing, setIsComputing] = useState(false);
  const [routingError, setRoutingError] = useState<string | null>(null);

  // Automatically load active booking if passed from App state
  useEffect(() => {
    if (activeBooking) {
      setSearchedBooking(activeBooking);
      setActiveTab('tracker');
      // Trigger instant routing for ticket
      setRouteQuery({
        origin: activeBooking.source,
        destination: activeBooking.destination,
        travelMode: 'DRIVING',
        isTracking: true
      });
      setProgress(25);
      setIsSimulating(true);
    }
  }, [activeBooking]);

  // Telemetry updates when simulating
  useEffect(() => {
    if (!isSimulating || !searchedBooking || activeTab !== 'tracker') return;

    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          onTriggerNotification(
            "Journey Completed!",
            `Your bus for ticket ${searchedBooking.ticketId} has safely arrived at the destination terminal.`
          );
          setIsSimulating(false);
          return 100;
        }
        return p + 1.5;
      });

      // Random speed fluctuations
      setSpeed(s => {
        const delta = Math.floor(Math.random() * 9) - 4;
        return Math.max(45, Math.min(78, s + delta));
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isSimulating, searchedBooking, activeTab]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) {
      alert("Please enter a valid Ticket ID.");
      return;
    }

    const storedTickets: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
    const match = storedTickets.find(b => b.ticketId.toLowerCase() === ticketInput.trim().toLowerCase());

    if (match) {
      setSearchedBooking(match);
      setProgress(32);
      setIsSimulating(true);
      setRouteQuery({
        origin: match.source,
        destination: match.destination,
        travelMode: 'DRIVING',
        isTracking: true
      });
    } else {
      // Mock ticket generation for demo reliability
      const dummyBooking: Booking = {
        ticketId: ticketInput.toUpperCase(),
        source: "Chennai",
        destination: "Bengaluru",
        onwardDate: new Date().toISOString().split('T')[0],
        busId: "B-INDIAONE-101",
        busName: "IndiaOneBus Ultra AC Sleeper (2+1)",
        busType: "AC Sleeper",
        seats: ["L4", "L5"],
        totalFare: 1700,
        isSingleLady: false,
        passengerName: "Commuter Passenger",
        passengerEmail: "passenger@indiaone.in",
        passengerPhone: "7904466180",
        status: "Booked",
        bookingDate: new Date().toLocaleDateString()
      };
      setSearchedBooking(dummyBooking);
      setProgress(40);
      setIsSimulating(true);
      setRouteQuery({
        origin: dummyBooking.source,
        destination: dummyBooking.destination,
        travelMode: 'DRIVING',
        isTracking: true
      });
    }
  };

  const handlePlannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (plannerOrigin === plannerDestination) {
      setRoutingError("Origin and Destination cannot be the same city.");
      return;
    }
    setRoutingError(null);
    setRouteQuery({
      origin: plannerOrigin,
      destination: plannerDestination,
      travelMode: plannerTravelMode,
      isTracking: false
    });
  };

  const stops = useMemo(() => {
    if (!searchedBooking) return [];
    const routeKey = `${searchedBooking.source}-${searchedBooking.destination}`;
    return MOCK_BUS_ROUTES[routeKey] || [searchedBooking.source, "Vellore Bypass", "Krishnagiri Toll", searchedBooking.destination];
  }, [searchedBooking]);

  const currentStopIndex = Math.min(
    stops.length - 1,
    Math.floor((progress / 100) * stops.length)
  );

  const triggerDepartureAlert = () => {
    if (!searchedBooking) return;
    onTriggerNotification(
      "Departure Alert - 30 Mins to Go!",
      `Urgent: Coach ${searchedBooking.busId} from ${searchedBooking.source} departs in 30 minutes. Report to Platform 3.`
    );
  };

  // Helper formatting values safely
  const formattedDistance = (meters: number) => {
    return `${(meters / 1000).toFixed(1)} km`;
  };

  const formattedDuration = (ms: number) => {
    const mins = Math.round(ms / 60000);
    const hrs = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return hrs > 0 ? `${hrs}h ${remainingMins}m` : `${remainingMins}m`;
  };

  // Compute indices for Minimal (Shortest distance) and Fastest (Shortest duration) routes
  const routeTags = useMemo(() => {
    if (computedRoutes.length === 0) return [];
    
    let minDistanceIdx = 0;
    let minDistance = Infinity;
    let minDurationIdx = 0;
    let minDuration = Infinity;

    computedRoutes.forEach((route, idx) => {
      const dist = route.distanceMeters || 0;
      const dur = route.durationMillis ? Number(route.durationMillis) : (route.duration ? parseInt(route.duration) * 1000 : 0);
      
      if (dist < minDistance && dist > 0) {
        minDistance = dist;
        minDistanceIdx = idx;
      }
      if (dur < minDuration && dur > 0) {
        minDuration = dur;
        minDurationIdx = idx;
      }
    });

    return computedRoutes.map((_, idx) => {
      const isMinimal = idx === minDistanceIdx;
      const isFastest = idx === minDurationIdx;
      return { isMinimal, isFastest };
    });
  }, [computedRoutes]);

  // Clean routing metrics calculation below

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8" id="tracking_view_main">
      
      {/* Tab Swapping Headers */}
      <div className="flex border-b border-slate-200 mb-8" id="tracking_tab_navigation">
        <button
          id="btn_tab_tracker"
          onClick={() => {
            setActiveTab('tracker');
            setRoutingError(null);
            // If we have a ticket active, restore its route query
            if (searchedBooking) {
              setRouteQuery({
                origin: searchedBooking.source,
                destination: searchedBooking.destination,
                travelMode: 'DRIVING',
                isTracking: true
              });
            } else {
              setRouteQuery(null);
              setComputedRoutes([]);
            }
          }}
          className={`px-6 py-3 font-bold text-xs uppercase tracking-widest border-b-2 font-mono transition-colors cursor-pointer ${
            activeTab === 'tracker'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          {rt.trackerTab}
        </button>
        <button
          id="btn_tab_planner"
          onClick={() => {
            setActiveTab('planner');
            setRoutingError(null);
            // Set default route query for planner on tab open
            setRouteQuery({
              origin: plannerOrigin,
              destination: plannerDestination,
              travelMode: plannerTravelMode,
              isTracking: false
            });
          }}
          className={`px-6 py-3 font-bold text-xs uppercase tracking-widest border-b-2 font-mono transition-colors cursor-pointer ${
            activeTab === 'planner'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          {rt.plannerTab}
        </button>
      </div>

      <APIProvider apiKey={API_KEY} version="weekly">

        {/* ----------------- TAB A: TICKET TRACKER ----------------- */}
        {activeTab === 'tracker' && (
          <div id="tab_content_tracker" className="space-y-8">
            {!searchedBooking ? (
              <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-none p-8 shadow-sm border-t-4 border-t-slate-900 text-center animate-fade-in" id="track_search_box">
                <div className="w-12 h-12 bg-slate-50 text-slate-800 border border-slate-200 rounded-none flex items-center justify-center mx-auto mb-4">
                  <Compass className="w-5 h-5 animate-spin-slow" />
                </div>
                <h3 className="text-sm font-bold font-display uppercase tracking-wider text-slate-900">Track Your Bus Real-Time</h3>
                <p className="text-[11px] text-slate-500 mt-1.5 mb-6 font-medium">Enter your booked OTRS ticket ID below to view current bus location and ETA.</p>
                
                <form onSubmit={handleTrackSubmit} className="space-y-4">
                  <input
                    id="input_track_ticket_id"
                    type="text"
                    placeholder="e.g. OTRS-101-52319"
                    value={ticketInput}
                    onChange={(e) => setTicketInput(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold font-mono text-slate-800 border border-slate-200 focus:outline-none focus:border-slate-900 p-2.5 transition-colors uppercase text-center tracking-wider"
                  />
                  <button
                    id="btn_start_tracking"
                    type="submit"
                    className="w-full py-3 bg-slate-900 text-white font-bold font-mono rounded-none text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all cursor-pointer shadow-sm"
                  >
                    Start Tracking
                  </button>
                </form>
                
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <button
                    id="btn_simulate_any_trip"
                    type="button"
                    onClick={() => {
                      setTicketInput("OTRS-SETC-94024");
                      setTimeout(() => {
                        const demoBtn = document.getElementById('btn_start_tracking');
                        demoBtn?.click();
                      }, 100);
                    }}
                    className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold font-mono uppercase tracking-wider cursor-pointer"
                  >
                    🚀 Simulate Demo Bus (OTRS-SETC-94024)
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="live_map_dashboard">
                
                {/* Left: Google Map + Telemetry Card */}
                <div className="lg:col-span-8 space-y-6">
                  <div className="bg-white border border-slate-200 p-6 rounded-none relative border-t-4 border-t-slate-900 shadow-sm flex flex-col justify-between" id="tracking_map_view">
                    
                    <div className="flex justify-between items-start pb-4 border-b border-slate-200/60 mb-4">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-display">
                          Live Tracking: <span className="font-mono text-indigo-600">{searchedBooking.ticketId}</span>
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold font-mono mt-0.5">{searchedBooking.busName} ({searchedBooking.busType})</p>
                      </div>
                      
                      <div className="flex items-center gap-2" id="tracking_control_buttons">
                        <button
                          id="btn_trigger_departure_push"
                          onClick={triggerDepartureAlert}
                          className="px-3 py-1.5 bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-none text-[8px] font-bold font-mono uppercase tracking-widest transition-all cursor-pointer"
                        >
                          Simulate Alert
                        </button>

                        <button
                          id="btn_toggle_sim"
                          onClick={() => setIsSimulating(!isSimulating)}
                          className={`p-1.5 rounded-none border flex items-center justify-center transition-colors cursor-pointer ${
                            isSimulating ? 'bg-red-50 border-red-200 text-red-600' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          }`}
                          title={isSimulating ? "Pause Updates" : "Resume Updates"}
                        >
                          {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                        Comparing live routing models. Blue path shows active route. Click on any route to inspect distance and path comparisons.
                      </p>
                    </div>

                    {/* Map Engine Selector */}
                    <div className="flex flex-wrap items-center gap-2 mb-4 bg-slate-50 p-2.5 border border-slate-200 text-[11px] font-mono" id="map_engine_switcher_ticket_tracker">
                      <span className="font-bold text-slate-500 uppercase tracking-wider">🗺️ Map Engine:</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          id="btn_provider_google_tracker"
                          onClick={() => {
                            if (!hasValidKey) {
                              alert("Google Maps requires an API key in Secrets. We have automatically activated OpenStreetMap (OSM) for you. To enable Google Maps, add your key under Secrets.");
                              return;
                            }
                            setMapProvider('google');
                            setComputedRoutes([]);
                          }}
                          className={`px-3 py-1 font-bold text-[9px] uppercase transition-all rounded-none cursor-pointer ${
                            mapProvider === 'google'
                              ? 'bg-slate-900 text-white'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          Google Maps {!hasValidKey && "🔒 (No Key)"}
                        </button>
                        <button
                          type="button"
                          id="btn_provider_osm_tracker"
                          onClick={() => {
                            setMapProvider('osm');
                            setComputedRoutes([]);
                          }}
                          className={`px-3 py-1 font-bold text-[9px] uppercase transition-all rounded-none cursor-pointer ${
                            mapProvider === 'osm'
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          OpenStreetMap (OSM)
                        </button>
                      </div>
                      {!hasValidKey && (
                        <span className="text-[9px] text-indigo-600 font-bold sm:ml-auto">
                          ⚡ Free OSM & OSRM active
                        </span>
                      )}
                    </div>

                    {/* Dynamic Routing Map container */}
                    <div className="relative rounded-none border border-slate-200 h-96 w-full mb-6" id="tracking_map_container_outer">
                      {isComputing && (
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-20" id="routing_computing_overlay">
                          <div className="bg-white px-5 py-3 rounded-none shadow border border-slate-200 text-xs font-mono font-bold text-slate-950 flex items-center gap-3">
                            <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
                            <span>{rt.calculating}</span>
                          </div>
                        </div>
                      )}

                      {mapProvider === 'google' ? (
                        <Map
                          defaultCenter={{ lat: 13.0827, lng: 80.2707 }}
                          defaultZoom={7}
                          mapId="OTRS_LIVE_TRACKER"
                          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                          style={{ width: '100%', height: '100%' }}
                        >
                          {routeQuery && (
                            <MapRoutingController
                              originCity={routeQuery.origin}
                              destinationCity={routeQuery.destination}
                              travelMode={routeQuery.travelMode}
                              isTracking={routeQuery.isTracking}
                              progress={progress}
                              selectedRouteIndex={selectedRouteIndex}
                              onSelectRoute={(idx) => setSelectedRouteIndex(idx)}
                              onRoutesCalculated={(routes, start, end) => {
                                setComputedRoutes(routes);
                                setOriginCoords(start);
                                setDestinationCoords(end);
                              }}
                              onLoadingChange={(loading) => setIsComputing(loading)}
                              onErrorChange={(err) => setRoutingError(err)}
                            />
                          )}
                        </Map>
                      ) : (
                        routeQuery && (
                          <OSMMap
                            originCity={routeQuery.origin}
                            destinationCity={routeQuery.destination}
                            travelMode={routeQuery.travelMode}
                            isTracking={routeQuery.isTracking}
                            progress={progress}
                            selectedRouteIndex={selectedRouteIndex}
                            onSelectRoute={(idx) => setSelectedRouteIndex(idx)}
                            onRoutesCalculated={(routes, start, end) => {
                              setComputedRoutes(routes);
                              setOriginCoords(start);
                              setDestinationCoords(end);
                            }}
                            onLoadingChange={(loading) => setIsComputing(loading)}
                            onErrorChange={(err) => setRoutingError(err)}
                          />
                        )
                      )}
                    </div>

                    {/* Real-time calculated route options */}
                    {computedRoutes.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6" id="tracking_route_alternatives">
                        {computedRoutes.slice(0, 2).map((route, idx) => {
                          const tag = routeTags[idx];
                          const isSelected = idx === selectedRouteIndex;
                          const dist = route.distanceMeters || 0;
                          const dur = route.durationMillis ? Number(route.durationMillis) : (route.duration ? parseInt(route.duration) * 1000 : 0);

                          return (
                            <button
                              key={idx}
                              id={`route_alternative_btn_${idx}`}
                              onClick={() => setSelectedRouteIndex(idx)}
                              className={`text-left p-4 rounded-none border transition-all ${
                                isSelected
                                  ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-400/20'
                                  : 'bg-white border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold font-mono bg-slate-900 text-white px-2 py-0.5 uppercase tracking-wider">
                                  {rt.routeAlt} {idx + 1}
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {tag?.isFastest && (
                                    <span className="text-[8px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-sm">
                                      ⚡ FASTEST
                                    </span>
                                  )}
                                  {tag?.isMinimal && (
                                    <span className="text-[8px] font-bold bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded-sm">
                                      📏 MINIMAL
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-[9px] block text-slate-400 font-mono font-bold uppercase">{rt.duration}</span>
                                  <span className="font-bold text-slate-900 font-mono">{formattedDuration(dur)}</span>
                                </div>
                                <div>
                                  <span className="text-[9px] block text-slate-400 font-mono font-bold uppercase">{rt.distance}</span>
                                  <span className="font-bold text-slate-900 font-mono">{formattedDistance(dist)}</span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Telemetry metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="telemetry_grid">
                      <div className="bg-[#FAFAFA] border border-slate-200 p-3 rounded-none" id="telemetry_speed">
                        <span className="block text-[8px] text-slate-400 font-bold font-mono uppercase tracking-widest mb-0.5">{rt.speedLimit}</span>
                        <span className="text-base font-bold font-display text-slate-900 tracking-tight">{speed} <span className="text-[10px] font-mono font-bold text-slate-500">km/h</span></span>
                        <span className="block text-[7px] text-emerald-600 font-bold font-mono uppercase tracking-widest mt-0.5">{rt.underLimit}</span>
                      </div>

                      <div className="bg-[#FAFAFA] border border-slate-200 p-3 rounded-none" id="telemetry_temp">
                        <span className="block text-[8px] text-slate-400 font-bold font-mono uppercase tracking-widest mb-0.5">{rt.cabinClimate}</span>
                        <span className="text-base font-bold font-display text-slate-900 tracking-tight">{temp}°C</span>
                        <span className="block text-[7px] text-indigo-600 font-bold font-mono uppercase tracking-widest mt-0.5">{rt.climateSet}</span>
                      </div>

                      <div className="bg-[#FAFAFA] border border-slate-200 p-3 rounded-none" id="telemetry_driver">
                        <span className="block text-[8px] text-slate-400 font-bold font-mono uppercase tracking-widest mb-1">{rt.driverName}</span>
                        <span className="text-[11px] font-bold font-mono text-slate-900 truncate block">K. Murugan</span>
                        <span className="block text-[7px] text-amber-600 font-bold font-mono uppercase tracking-widest mt-0.5">⭐ 4.8 Certified</span>
                      </div>

                      <div className="bg-[#FAFAFA] border border-slate-200 p-3 rounded-none" id="telemetry_eta">
                        <span className="block text-[8px] text-slate-400 font-bold font-mono uppercase tracking-widest mb-1">ETA Terminal</span>
                        <span className="text-[11px] font-bold font-mono text-indigo-700 block truncate">
                          {progress >= 100 ? 'Arrived' : `~ ${Math.max(15, Math.floor(400 - progress * 4))} mins`}
                        </span>
                        <span className="block text-[7px] text-slate-450 font-bold font-mono uppercase tracking-widest mt-0.5">Calculated Live</span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Right: Station checklist */}
                <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-none relative border-t-4 border-t-slate-900 shadow-sm" id="route_stops_checklist">
                  <h3 className="font-bold font-mono text-slate-900 text-[10px] pb-3 border-b border-slate-200 mb-5 uppercase tracking-widest">
                    📋 Terminals & Station Checklist
                  </h3>

                  <div className="space-y-3" id="stops_list">
                    {stops.map((stop, index) => {
                      const isPassed = index < currentStopIndex;
                      const isCurrent = index === currentStopIndex;

                      return (
                        <div 
                          key={stop} 
                          className={`flex items-start gap-3 p-3 rounded-none border transition-all ${
                            isCurrent 
                              ? 'bg-slate-50 border-slate-400 shadow-xs' 
                              : isPassed 
                                ? 'border-transparent bg-slate-50/20' 
                                : 'border-transparent'
                          }`}
                        >
                          <div className="mt-0.5">
                            {isPassed ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            ) : isCurrent ? (
                              <div className="w-3.5 h-3.5 rounded-none border-2 border-indigo-600 bg-white animate-pulse"></div>
                            ) : (
                              <div className="w-3.5 h-3.5 rounded-none border border-slate-300 bg-white"></div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <span className={`text-[11px] block font-mono leading-tight ${isCurrent ? 'text-slate-900 font-bold uppercase tracking-wide' : isPassed ? 'text-slate-400 line-through font-normal' : 'text-slate-400'}`}>
                              {stop}
                            </span>
                            {isCurrent && (
                              <span className="text-[7px] bg-slate-900 text-white font-bold font-mono px-1.5 py-0.5 tracking-widest uppercase mt-1 inline-block">
                                Bus Is Here Now
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-100 text-center" id="exit_tracking_row">
                    <button
                      id="btn_exit_tracking"
                      onClick={() => {
                        setSearchedBooking(null);
                        setComputedRoutes([]);
                        setRouteQuery(null);
                      }}
                      className="text-[10px] font-mono text-slate-500 hover:text-slate-900 hover:underline font-bold uppercase tracking-wider"
                    >
                      Track Different Ticket ID
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ----------------- TAB B: ROUTE PLANNER ----------------- */}
        {activeTab === 'planner' && (
          <div id="tab_content_planner" className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            
            {/* Left: Planning Form & Comparison Side Panel */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Form Input Card */}
              <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm border-t-4 border-t-indigo-600" id="route_planner_form">
                <h3 className="text-xs font-bold font-display uppercase tracking-widest text-slate-900 mb-1.5">{rt.customRouteTitle}</h3>
                <p className="text-[10px] text-slate-400 font-bold font-mono uppercase mb-6">{rt.customRouteSubtitle}</p>

                <form onSubmit={handlePlannerSubmit} className="space-y-4">
                  {/* Origin */}
                  <div>
                    <label className="block text-[9px] font-black font-mono uppercase tracking-wider text-slate-400 mb-1">{rt.fromLabel}</label>
                    <select
                      id="select_planner_origin"
                      value={plannerOrigin}
                      onChange={(e) => setPlannerOrigin(e.target.value)}
                      className="w-full bg-white text-xs font-bold text-slate-800 border border-slate-200 p-2.5 focus:outline-none focus:border-slate-900 rounded-none"
                    >
                      {POPULAR_INDIAN_CITIES.filter(c => typeof c === 'string' && c.length > 2 && c !== 'India').slice(0, 30).map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>

                  {/* Destination */}
                  <div>
                    <label className="block text-[9px] font-black font-mono uppercase tracking-wider text-slate-400 mb-1">{rt.toLabel}</label>
                    <select
                      id="select_planner_destination"
                      value={plannerDestination}
                      onChange={(e) => setPlannerDestination(e.target.value)}
                      className="w-full bg-white text-xs font-bold text-slate-800 border border-slate-200 p-2.5 focus:outline-none focus:border-slate-900 rounded-none"
                    >
                      {POPULAR_INDIAN_CITIES.filter(c => typeof c === 'string' && c.length > 2 && c !== 'India' && c !== plannerOrigin).slice(0, 30).map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>

                  {/* Travel Mode */}
                  <div>
                    <label className="block text-[9px] font-black font-mono uppercase tracking-wider text-slate-400 mb-1">{rt.travelModeLabel}</label>
                    <select
                      id="select_planner_mode"
                      value={plannerTravelMode}
                      onChange={(e) => setPlannerTravelMode(e.target.value as any)}
                      className="w-full bg-white text-xs font-bold text-slate-800 border border-slate-200 p-2.5 focus:outline-none focus:border-slate-900 rounded-none"
                    >
                      <option value="DRIVING">🚌 Bus / Driving</option>
                      <option value="TRANSIT">🚊 Public Transit</option>
                      <option value="WALKING">🚶 Walking</option>
                      <option value="BICYCLING">🚲 Bicycling</option>
                    </select>
                  </div>

                  <button
                    id="btn_calculate_routes"
                    type="submit"
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold font-mono rounded-none text-[10px] uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    {rt.calcBtn}
                  </button>
                </form>

                {routingError && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-bold font-mono">
                    ⚠ {routingError}
                  </div>
                )}
              </div>

              {/* Route Alternatives Details */}
              {computedRoutes.length > 0 && (
                <div className="space-y-4" id="planner_route_results">
                  <h4 className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-widest">
                    Available Routes ({computedRoutes.length})
                  </h4>

                  <div className="space-y-3">
                    {computedRoutes.map((route, idx) => {
                      const tag = routeTags[idx];
                      const isSelected = idx === selectedRouteIndex;
                      const dist = route.distanceMeters || 0;
                      const dur = route.durationMillis ? Number(route.durationMillis) : (route.duration ? parseInt(route.duration) * 1000 : 0);

                      return (
                        <div
                          key={idx}
                          id={`planner_route_card_${idx}`}
                          onClick={() => setSelectedRouteIndex(idx)}
                          className={`p-4 border transition-all cursor-pointer rounded-none relative overflow-hidden ${
                            isSelected
                              ? 'bg-slate-950 text-white border-slate-950 shadow'
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-sm uppercase tracking-wider ${
                              isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                            }`}>
                              Route Option {idx + 1}
                            </span>

                            <div className="flex flex-wrap gap-1">
                              {tag?.isFastest && (
                                <span className="text-[8px] font-bold bg-emerald-600 text-white px-1.5 py-0.5">
                                  ⚡ FASTEST
                                </span>
                              )}
                              {tag?.isMinimal && (
                                <span className="text-[8px] font-bold bg-teal-600 text-white px-1.5 py-0.5">
                                  📏 MINIMAL
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                              <span className={`text-[8px] block font-bold font-mono uppercase ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}>
                                {rt.duration}
                              </span>
                              <span className="text-sm font-black font-mono">{formattedDuration(dur)}</span>
                            </div>
                            <div>
                              <span className={`text-[8px] block font-bold font-mono uppercase ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}>
                                {rt.distance}
                              </span>
                              <span className="text-sm font-black font-mono">{formattedDistance(dist)}</span>
                            </div>
                          </div>

                          {/* Decorative selected indicator */}
                          {isSelected && (
                            <div className="absolute right-0 bottom-0 bg-indigo-600 text-[8px] text-white font-mono font-bold px-2 py-0.5 uppercase tracking-widest">
                              ACTIVE
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Dynamic Map Panel */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-white border border-slate-200 p-6 rounded-none shadow-sm relative border-t-4 border-t-slate-900 flex-1 flex flex-col justify-between" id="planner_map_card">
                
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-display flex items-center gap-1.5">
                        <Route className="w-4 h-4 text-indigo-600" /> Route Comparison Map
                      </h3>
                      <p className="text-[10px] text-slate-500 font-bold font-mono mt-0.5 uppercase">
                        {plannerOrigin} <ArrowRight className="w-3 h-3 inline-block" /> {plannerDestination} • Mode: {plannerTravelMode}
                      </p>
                    </div>

                    <button
                      id="btn_reset_planner"
                      onClick={() => {
                        setPlannerOrigin('Chennai');
                        setPlannerDestination('Bengaluru');
                        setPlannerTravelMode('DRIVING');
                        setSelectedRouteIndex(0);
                        setRouteQuery({
                          origin: 'Chennai',
                          destination: 'Bengaluru',
                          travelMode: 'DRIVING',
                          isTracking: false
                        });
                      }}
                      className="px-2 py-1 text-[8px] font-bold font-mono border border-slate-300 rounded-none bg-slate-50 text-slate-700 hover:bg-slate-100 flex items-center gap-1 cursor-pointer uppercase"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>

                  {/* Map Engine Selector */}
                  <div className="flex flex-wrap items-center gap-2 mb-4 bg-slate-50 p-2.5 border border-slate-200 text-[11px] font-mono" id="map_engine_switcher_route_planner">
                    <span className="font-bold text-slate-500 uppercase tracking-wider">🗺️ Map Engine:</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        id="btn_provider_google_planner"
                        onClick={() => {
                          if (!hasValidKey) {
                            alert("Google Maps requires an API key in Secrets. We have automatically activated OpenStreetMap (OSM) for you. To enable Google Maps, add your key under Secrets.");
                            return;
                          }
                          setMapProvider('google');
                          setComputedRoutes([]);
                        }}
                        className={`px-3 py-1 font-bold text-[9px] uppercase transition-all rounded-none cursor-pointer ${
                          mapProvider === 'google'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Google Maps {!hasValidKey && "🔒 (No Key)"}
                      </button>
                      <button
                        type="button"
                        id="btn_provider_osm_planner"
                        onClick={() => {
                          setMapProvider('osm');
                          setComputedRoutes([]);
                        }}
                        className={`px-3 py-1 font-bold text-[9px] uppercase transition-all rounded-none cursor-pointer ${
                          mapProvider === 'osm'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        OpenStreetMap (OSM)
                      </button>
                    </div>
                    {!hasValidKey && (
                      <span className="text-[9px] text-indigo-600 font-bold sm:ml-auto">
                        ⚡ Free OSM & OSRM active
                      </span>
                    )}
                  </div>

                  <div className="relative rounded-none border border-slate-200 h-[480px] w-full" id="planner_google_map_container">
                    {isComputing && (
                      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-20" id="planner_computing_overlay">
                        <div className="bg-white px-5 py-3 rounded-none shadow border border-slate-200 text-xs font-mono font-bold text-slate-950 flex items-center gap-3">
                          <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
                          <span>{rt.calculating}</span>
                        </div>
                      </div>
                    )}

                    {mapProvider === 'google' ? (
                      <Map
                        defaultCenter={{ lat: 13.0827, lng: 80.2707 }}
                        defaultZoom={7}
                        mapId="OTRS_ROUTE_PLANNER"
                        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                        style={{ width: '100%', height: '100%' }}
                      >
                        {routeQuery && (
                          <MapRoutingController
                            originCity={routeQuery.origin}
                            destinationCity={routeQuery.destination}
                            travelMode={routeQuery.travelMode}
                            isTracking={routeQuery.isTracking}
                            progress={progress}
                            selectedRouteIndex={selectedRouteIndex}
                            onSelectRoute={(idx) => setSelectedRouteIndex(idx)}
                            onRoutesCalculated={(routes, start, end) => {
                              setComputedRoutes(routes);
                              setOriginCoords(start);
                              setDestinationCoords(end);
                            }}
                            onLoadingChange={(loading) => setIsComputing(loading)}
                            onErrorChange={(err) => setRoutingError(err)}
                          />
                        )}
                      </Map>
                    ) : (
                      routeQuery && (
                        <OSMMap
                          originCity={routeQuery.origin}
                          destinationCity={routeQuery.destination}
                          travelMode={routeQuery.travelMode}
                          isTracking={routeQuery.isTracking}
                          progress={progress}
                          selectedRouteIndex={selectedRouteIndex}
                          onSelectRoute={(idx) => setSelectedRouteIndex(idx)}
                          onRoutesCalculated={(routes, start, end) => {
                            setComputedRoutes(routes);
                            setOriginCoords(start);
                            setDestinationCoords(end);
                          }}
                          onLoadingChange={(loading) => setIsComputing(loading)}
                          onErrorChange={(err) => setRoutingError(err)}
                        />
                      )
                    )}
                  </div>
                </div>

                {/* Legend explanation footer */}
                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px] text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-indigo-600 inline-block border border-indigo-700"></span>
                    <span><strong>Active Route</strong> (Selected comparison route)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-slate-400 inline-block"></span>
                    <span><strong>Alternative Routes</strong> (Click to swap focus)</span>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-600 font-bold">
                    <span className="w-3 h-3 bg-[#10B981] inline-block"></span>
                    <span>Origin Node • <span className="w-3 h-3 bg-[#EF4444] inline-block"></span> Destination Node</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

      </APIProvider>
    </div>
  );
}

// Inner Controller component that hooks directly into the Map context and performs geocoding and Routes API fetches
interface MapRoutingControllerProps {
  originCity: string;
  destinationCity: string;
  travelMode: 'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT';
  isTracking: boolean;
  progress: number;
  selectedRouteIndex: number;
  onSelectRoute: (idx: number) => void;
  onRoutesCalculated: (routes: any[], originCoords: google.maps.LatLngLiteral, destCoords: google.maps.LatLngLiteral) => void;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (err: string | null) => void;
}

function MapRoutingController({
  originCity,
  destinationCity,
  travelMode,
  isTracking,
  progress,
  selectedRouteIndex,
  onSelectRoute,
  onRoutesCalculated,
  onLoadingChange,
  onErrorChange
}: MapRoutingControllerProps) {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const [internalCoords, setInternalCoords] = useState<{
    start: google.maps.LatLngLiteral | null;
    end: google.maps.LatLngLiteral | null;
  }>({ start: null, end: null });

  const [fetchedRoutes, setFetchedRoutes] = useState<any[]>([]);

  // 1. Geocode cities to resolve exact coordinates
  useEffect(() => {
    if (!geocodingLib || !map || !originCity || !destinationCity) return;

    onLoadingChange(true);
    onErrorChange(null);

    const geocoder = new geocodingLib.Geocoder();

    // Resolve Origin Coordinates
    geocoder.geocode({ address: `${originCity}, India`, region: 'IN' }, (originResults, originStatus) => {
      if (originStatus === 'OK' && originResults && originResults[0]) {
        const startLoc = originResults[0].geometry.location;
        const start = { lat: startLoc.lat(), lng: startLoc.lng() };

        // Resolve Destination Coordinates
        geocoder.geocode({ address: `${destinationCity}, India`, region: 'IN' }, (destResults, destStatus) => {
          if (destStatus === 'OK' && destResults && destResults[0]) {
            const endLoc = destResults[0].geometry.location;
            const end = { lat: endLoc.lat(), lng: endLoc.lng() };

            setInternalCoords({ start, end });
          } else {
            onLoadingChange(false);
            onErrorChange(`Could not resolve location coordinates for ${destinationCity}.`);
          }
        });
      } else {
        onLoadingChange(false);
        onErrorChange(`Could not resolve location coordinates for ${originCity}.`);
      }
    });
  }, [geocodingLib, map, originCity, destinationCity]);

  // 2. Fetch routes once coordinates are resolved
  useEffect(() => {
    const { start, end } = internalCoords;
    if (!routesLib || !map || !start || !end) return;

    onLoadingChange(true);
    setFetchedRoutes([]);

    // Clear existing paths immediately on coordinate change
    polylinesRef.current.forEach(p => p.setMap(null));
    polylinesRef.current = [];

    routesLib.Route.computeRoutes({
      origin: start,
      destination: end,
      travelMode: travelMode as any,
      computeAlternativeRoutes: true,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({ routes }) => {
        onLoadingChange(false);
        if (routes && routes.length > 0) {
          setFetchedRoutes(routes);
          onRoutesCalculated(routes, start, end);
          onSelectRoute(0); // select first option by default
        } else {
          onErrorChange(`No direct routing options discovered between ${originCity} and ${destinationCity}.`);
        }
      })
      .catch((err) => {
        onLoadingChange(false);
        onErrorChange(`Google Maps routing error: ${err.message || err}`);
      });
  }, [routesLib, map, internalCoords, travelMode]);

  // 3. Handle rendering of polylines and viewport fitting when active route selection swaps
  useEffect(() => {
    if (!map || fetchedRoutes.length === 0) return;

    // Clear old drawings
    polylinesRef.current.forEach(p => p.setMap(null));
    polylinesRef.current = [];

    const drawList: google.maps.Polyline[] = [];

    fetchedRoutes.forEach((route, idx) => {
      if (typeof route.createPolylines !== 'function') return;

      const subPolys = route.createPolylines();
      const isSelected = idx === selectedRouteIndex;

      subPolys.forEach((polyline: google.maps.Polyline) => {
        polyline.setOptions({
          strokeColor: isSelected ? '#4F46E5' : '#94A3B8', // High contrast blue vs muted slate gray
          strokeOpacity: isSelected ? 0.95 : 0.5,
          strokeWeight: isSelected ? 6 : 4,
          zIndex: isSelected ? 200 : 50,
          clickable: true,
        });

        // Click polyline to swap selected index
        google.maps.event.addListener(polyline, 'click', () => {
          onSelectRoute(idx);
        });

        polyline.setMap(map);
        drawList.push(polyline);
      });
    });

    polylinesRef.current = drawList;

    // Fit viewports
    const activeRoute = fetchedRoutes[selectedRouteIndex];
    if (activeRoute && activeRoute.viewport) {
      map.fitBounds(activeRoute.viewport);
    } else if (internalCoords.start && internalCoords.end) {
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(internalCoords.start);
      bounds.extend(internalCoords.end);
      map.fitBounds(bounds);
    }

    return () => {
      drawList.forEach(p => p.setMap(null));
    };
  }, [map, fetchedRoutes, selectedRouteIndex, internalCoords]);

  // 4. Compute moving bus position coordinates for Simulated Track Ticket
  const simulatedBusPosition = useMemo(() => {
    if (!isTracking || fetchedRoutes.length === 0 || !fetchedRoutes[selectedRouteIndex]) {
      return null;
    }

    const route = fetchedRoutes[selectedRouteIndex];
    if (route.path && Array.isArray(route.path) && route.path.length > 0) {
      const pts = route.path;
      const idx = Math.floor((progress / 100) * (pts.length - 1));
      const pt = pts[idx];
      if (pt) {
        return {
          lat: typeof pt.lat === 'function' ? pt.lat() : pt.lat,
          lng: typeof pt.lng === 'function' ? pt.lng() : pt.lng
        };
      }
    }

    // Interpolation fallback
    if (internalCoords.start && internalCoords.end) {
      const fraction = progress / 100;
      return {
        lat: internalCoords.start.lat + (internalCoords.end.lat - internalCoords.start.lat) * fraction,
        lng: internalCoords.start.lng + (internalCoords.end.lng - internalCoords.start.lng) * fraction
      };
    }

    return null;
  }, [fetchedRoutes, selectedRouteIndex, progress, isTracking, internalCoords]);

  return (
    <>
      {/* Starting Station node */}
      {internalCoords.start && (
        <AdvancedMarker position={internalCoords.start} title="Starting Terminal">
          <Pin background="#10B981" glyphColor="#fff" scale={0.9} />
        </AdvancedMarker>
      )}

      {/* Destination Station node */}
      {internalCoords.end && (
        <AdvancedMarker position={internalCoords.end} title="Destination Terminal">
          <Pin background="#EF4444" glyphColor="#fff" scale={0.9} />
        </AdvancedMarker>
      )}

      {/* Moving Tracker marker */}
      {simulatedBusPosition && (
        <AdvancedMarker position={simulatedBusPosition} title="Your Live Bus">
          <div className="bg-slate-900 text-white p-2 border border-slate-950 shadow-md flex flex-col items-center justify-center rounded-none" style={{ width: '45px', height: '45px' }}>
            <span className="text-sm">🚌</span>
            <span className="text-[6px] font-bold font-mono tracking-widest leading-none bg-indigo-600 px-1 py-0.5 rounded-none border border-indigo-500">LIVE</span>
          </div>
        </AdvancedMarker>
      )}
    </>
  );
}
