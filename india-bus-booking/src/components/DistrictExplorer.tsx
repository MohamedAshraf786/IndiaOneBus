import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary, InfoWindow, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { INDIAN_STATES_DISTRICTS } from '../data/districtsData';
import { Search, MapPin, Bus, Navigation, Globe, Building2, Eye, Compass, Layers } from 'lucide-react';
import { Language } from '../types';

// Multi-language strings for District Explorer
const STRINGS = {
  en: {
    title: "National District & Transit Hub Finder",
    subtitle: "Search or browse any Indian district to extract geographic telemetry, official coordinates, and local public transport terminals dynamically.",
    searchPlaceholder: "Search any of the 750+ districts of India (e.g. Coimbatore, Patna, Shimla...)",
    statesUTs: "States & Union Territories",
    districtsOf: "Districts of",
    districtDetails: "District Telemetry",
    coordinates: "Coordinates",
    latitude: "Latitude",
    longitude: "Longitude",
    address: "Official Location Name",
    localTerminals: "Local Transport Stations found in this district",
    loading: "Accessing Google Maps database...",
    keyRequired: "Google Maps API Key Required",
    noTerminals: "No active bus terminals detected in the immediate area. Try searching for a central hub.",
    exploreBtn: "Inspect District",
    backToMap: "Focus Center",
    tamilNaduFocus: "Tamil Nadu State Transport (TNSTC) high-density district integration active."
  },
  hi: {
    title: "राष्ट्रीय जिला एवं पारगमन केंद्र खोजक",
    subtitle: "किसी भी भारतीय जिले को खोजने या ब्राउज़ करने के लिए और भौगोलिक टेलीमेट्री, आधिकारिक निर्देशांक, और स्थानीय परिवहन टर्मिनलों को प्राप्त करने के लिए।",
    searchPlaceholder: "भारत के 750+ जिलों में से कोई भी खोजें (जैसे: कोयंबटूर, पटना, शिमला...)",
    statesUTs: "राज्य और केंद्र शासित प्रदेश",
    districtsOf: "के जिले",
    districtDetails: "जिला टेलीमेट्री",
    coordinates: "निर्देशांक",
    latitude: "अक्षांश",
    longitude: "देशांतर",
    address: "आधिकारिक स्थान का नाम",
    localTerminals: "इस जिले में पाए गए स्थानीय परिवहन स्टेशन",
    loading: "गूगल मैप्स डेटाबेस तक पहुँच रहे हैं...",
    keyRequired: "गूगल मैप्स एपीआई कुंजी आवश्यक है",
    noTerminals: "आसपास कोई सक्रिय बस टर्मिनल नहीं मिला। केंद्रीय हब खोजने का प्रयास करें।",
    exploreBtn: "जिले का निरीक्षण करें",
    backToMap: "फोकस केंद्र",
    tamilNaduFocus: "तमिलनाडु राज्य परिवहन (TNSTC) उच्च घनत्व जिला एकीकरण सक्रिय है।"
  },
  ta: {
    title: "தேசிய மாவட்ட மற்றும் போக்குவரத்து முனையக் கண்டுபிடிப்பான்",
    subtitle: "புவியியல் தரவுகள், அதிகாரப்பூர்வ வரைபட ஒருங்கிணைப்புகள் மற்றும் உள்ளூர் பொதுப் போக்குவரத்து முனையங்களை அறிய இந்தியாவின் எந்தவொரு மாவட்டத்தையும் தேடுங்கள் அல்லது உலாவவும்.",
    searchPlaceholder: "இந்தியாவின் 750+ மாவட்டங்களில் ஏதேனும் ஒன்றைத் தேடவும் (எ.கா: கோயம்புத்தூர், பாட்னா, சிம்லா...)",
    statesUTs: "மாநிலங்கள் & யூனியன் பிரதேசங்கள்",
    districtsOf: "மாவட்டங்கள்",
    districtDetails: "மாவட்டத் தரவுகள்",
    coordinates: "அமைவிடம்",
    latitude: "அட்சரேகை (Latitude)",
    longitude: "தீர்க்கரேகை (Longitude)",
    address: "அதிகாரப்பூர்வ முகவரி",
    localTerminals: "இம்மாவட்டத்தில் உள்ள உள்ளூர் போக்குவரத்து நிலையங்கள்",
    loading: "கூகுள் மேப்ஸ் தரவுத்தளத்தை அணுகுகிறது...",
    keyRequired: "கூகுள் மேப்ஸ் API சாவி தேவைப்படுகிறது",
    noTerminals: "அருகில் செயலில் உள்ள பேருந்து முனையங்கள் கண்டறியப்படவில்லை. மத்திய நிலையத்தைத் தேடவும்.",
    exploreBtn: "மாவட்டத்தை ஆராய்க",
    backToMap: "வரைபடக் கவனம்",
    tamilNaduFocus: "தமிழ்நாடு அரசுப் போக்குவரத்து (TNSTC) அதிவேக மாவட்ட இணைப்பு செயல்படுகிறது."
  }
};

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface DistrictExplorerProps {
  currentLanguage: Language;
  onSelectDistrict?: (districtName: string) => void;
}

export default function DistrictExplorer({ currentLanguage, onSelectDistrict }: DistrictExplorerProps) {
  const t = STRINGS[currentLanguage] || STRINGS.en;

  if (!hasValidKey) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 bg-white border border-slate-200 rounded-3xl shadow-xs text-center" id="gmp_key_required_district">
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-500">
          <Globe className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">{t.keyRequired}</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
          The district and public transport explorer requires a Google Maps Platform API key to perform dynamic geographical lookup, text search, and load interactive maps.
        </p>
        <div className="bg-slate-50 p-6 rounded-2xl text-left text-xs max-w-lg mx-auto border border-slate-200/80 space-y-3">
          <p><strong>Step 1:</strong> <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline">Get a Google Maps API Key</a></p>
          <p><strong>Step 2:</strong> Add your key as a secret in AI Studio:</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>Open <strong>Settings</strong> (⚙️ gear icon, top-right corner)</li>
            <li>Select <strong>Secrets</strong></li>
            <li>Type <code className="bg-white px-1.5 py-0.5 border border-slate-200 rounded font-mono font-bold text-slate-800">GOOGLE_MAPS_PLATFORM_KEY</code> as the secret name, press <strong>Enter</strong></li>
            <li>Paste your Google Maps API key as the value, press <strong>Enter</strong></li>
          </ul>
          <p className="text-[10px] text-indigo-500 font-bold">The app will automatically compile and enable this feature once the key is saved.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" id="district_explorer_dashboard">
      {/* Visual Header */}
      <div className="mb-8" id="district_header_section">
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-100">
            🇮🇳 GIS Telemetry Node
          </span>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-100">
            🟢 Google Maps Realtime Link
          </span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Compass className="w-7 h-7 text-indigo-600" /> {t.title}
        </h1>
        <p className="text-xs text-slate-500 max-w-3xl mt-1.5 leading-relaxed font-semibold">
          {t.subtitle}
        </p>
      </div>

      <APIProvider apiKey={API_KEY} version="weekly">
        <ExplorerInterface currentLanguage={currentLanguage} t={t} onSelectDistrict={onSelectDistrict} />
      </APIProvider>
    </div>
  );
}

function ExplorerInterface({ currentLanguage, t, onSelectDistrict }: { currentLanguage: Language; t: any; onSelectDistrict?: (districtName: string) => void }) {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');
  const placesLib = useMapsLibrary('places');

  const [selectedState, setSelectedState] = useState<string>("Tamil Nadu");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Chennai");
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Geolocation information for the selected district
  const [districtLocation, setDistrictLocation] = useState<google.maps.LatLngLiteral>({ lat: 13.0827, lng: 80.2707 }); // Chennai default
  const [districtAddress, setDistrictAddress] = useState<string>("Chennai, Tamil Nadu, India");
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Local transport hubs found near the district center
  const [busTerminals, setBusTerminals] = useState<any[]>([]);
  const [activeTerminal, setActiveTerminal] = useState<any | null>(null);

  // Refs for tracking search
  const isInitialMount = useRef(true);

  // Trigger search whenever selectedState or selectedDistrict changes
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      // Do initial load for default Chennai
      triggerGeocode("Chennai, Tamil Nadu, India");
      return;
    }
    if (selectedDistrict) {
      triggerGeocode(`${selectedDistrict}, ${selectedState}, India`);
    }
  }, [selectedDistrict, selectedState]);

  const triggerGeocode = (addressToSearch: string) => {
    if (!geocodingLib) return;
    setIsSearching(true);
    setSearchError(null);

    const geocoder = new geocodingLib.Geocoder();
    geocoder.geocode({ address: addressToSearch, region: 'IN' }, (results, status) => {
      setIsSearching(false);
      if (status === 'OK' && results && results[0]) {
        const loc = results[0].geometry.location;
        const coords = { lat: loc.lat(), lng: loc.lng() };
        setDistrictLocation(coords);
        setDistrictAddress(results[0].formatted_address);

        // Center map on the district coordinates
        if (map) {
          map.setCenter(coords);
          map.setZoom(11);
        }

        // Fetch local public transit stations in this district
        fetchLocalTransportHubs(coords, addressToSearch);
      } else {
        setSearchError(`Failed to fetch geographic boundaries for ${addressToSearch}. Status: ${status}`);
      }
    });
  };

  const fetchLocalTransportHubs = (coords: google.maps.LatLngLiteral, queryLabel: string) => {
    if (!placesLib || !map) return;
    setBusTerminals([]);
    setActiveTerminal(null);

    // We do a places TextSearch for "Bus Stand" or "Bus Terminal" in the selected area
    const service = new google.maps.places.PlacesService(map);
    const searchQueryStr = `Bus Stand Bus Terminal in ${queryLabel}`;

    service.textSearch(
      {
        location: new google.maps.LatLng(coords.lat, coords.lng),
        radius: 25000, // 25 km search radius
        query: searchQueryStr,
      },
      (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          // Sort results or map them nicely
          const hubs = results.slice(0, 10).map((r) => ({
            id: r.place_id,
            name: r.name,
            address: r.formatted_address,
            location: { lat: r.geometry?.location?.lat() || coords.lat, lng: r.geometry?.location?.lng() || coords.lng },
            rating: r.rating || 4.0,
            userRatingsTotal: r.user_ratings_total || 0,
          }));
          setBusTerminals(hubs);
        }
      }
    );
  };

  const handleTextSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);

    // Let's analyze if query is just a district or state.
    // We will search it with "District, India" suffix to focus correctly
    const queryStr = searchQuery.includes("India") ? searchQuery : `${searchQuery}, India`;

    if (geocodingLib) {
      const geocoder = new geocodingLib.Geocoder();
      geocoder.geocode({ address: queryStr, region: 'IN' }, (results, status) => {
        setIsSearching(false);
        if (status === 'OK' && results && results[0]) {
          const loc = results[0].geometry.location;
          const coords = { lat: loc.lat(), lng: loc.lng() };
          setDistrictLocation(coords);
          setDistrictAddress(results[0].formatted_address);

          if (map) {
            map.setCenter(coords);
            map.setZoom(11);
          }

          // Fetch hubs
          fetchLocalTransportHubs(coords, results[0].formatted_address);

          // Try to match the query to state/district selectors if possible
          const addressComponents = results[0].address_components || [];
          let foundDistrict = "";
          let foundState = "";

          // Inspect administrative area levels to highlight sidebar
          addressComponents.forEach((comp) => {
            if (comp.types.includes("administrative_area_level_2")) {
              foundDistrict = comp.long_name;
            }
            if (comp.types.includes("administrative_area_level_1")) {
              foundState = comp.long_name;
            }
          });

          if (foundState) {
            const matchedState = INDIAN_STATES_DISTRICTS.find(s => 
              s.stateName.toLowerCase() === foundState.toLowerCase() ||
              foundState.toLowerCase().includes(s.stateName.toLowerCase())
            );
            if (matchedState) {
              setSelectedState(matchedState.stateName);
              if (foundDistrict) {
                const matchedDist = matchedState.districts.find(d => 
                  d.toLowerCase() === foundDistrict.toLowerCase() ||
                  foundDistrict.toLowerCase().includes(d.toLowerCase())
                );
                if (matchedDist) {
                  setSelectedDistrict(matchedDist);
                }
              }
            }
          }
        } else {
          setSearchError(`No exact geographic matches found for "${searchQuery}". Please check the spelling or try a state name.`);
        }
      });
    }
  };

  const activeStateObj = INDIAN_STATES_DISTRICTS.find(s => s.stateName === selectedState) || INDIAN_STATES_DISTRICTS[22]; // Tamil Nadu fallback

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="explorer_grid">
      {/* Left Column: List browser & State selectors */}
      <div className="lg:col-span-4 space-y-6" id="explorer_sidebar">
        {/* Search bar input */}
        <form onSubmit={handleTextSearchSubmit} className="relative" id="district_search_form">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <button
            type="submit"
            className="absolute right-2.5 top-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* State Selector list */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs" id="state_selector_card">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <Layers className="w-4 h-4 text-indigo-500" /> {t.statesUTs}
          </h3>

          <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin" id="states_list_scroll">
            {INDIAN_STATES_DISTRICTS.map((state) => (
              <button
                key={state.stateName}
                onClick={() => {
                  setSelectedState(state.stateName);
                  setSelectedDistrict(state.districts[0]); // Select first district automatically
                }}
                className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between ${
                  selectedState === state.stateName
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-700 bg-slate-50 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{state.stateName}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  selectedState === state.stateName ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200/80 text-slate-500'
                }`}>
                  {state.districts.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* District Selector list for the selected State */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs" id="district_selector_card">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-1.5 pb-2.5 border-b border-slate-100">
            <MapPin className="w-4 h-4 text-rose-500" /> {t.districtsOf} <span className="text-indigo-600">{selectedState}</span>
          </h3>

          <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin" id="districts_grid_scroll">
            {activeStateObj?.districts.map((dist) => (
              <button
                key={dist}
                onClick={() => setSelectedDistrict(dist)}
                className={`text-left px-3 py-2 rounded-xl text-[11px] font-bold transition-all border ${
                  selectedDistrict === dist
                    ? 'bg-rose-50 border-rose-200 text-rose-700 font-extrabold shadow-2xs'
                    : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-200'
                }`}
              >
                {dist}
              </button>
            ))}
          </div>

          {selectedState === "Tamil Nadu" && (
            <div className="mt-4 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-start gap-2 text-[10px] text-indigo-700 leading-normal font-bold">
              <span className="text-sm">🚌</span>
              <span>{t.tamilNaduFocus}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Google Map view and dynamic location telemetry */}
      <div className="lg:col-span-8 flex flex-col gap-6" id="explorer_main_panel">
        
        {/* District Telemetry info header */}
        <div className="bg-slate-950 text-white rounded-3xl p-6 shadow-md border border-slate-900" id="district_telemetry_hero">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="text-left flex-1">
              <span className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">Selected Target</span>
              <h2 className="text-xl font-black text-white mt-1 flex items-center gap-1.5">
                <Building2 className="w-5 h-5 text-indigo-400" /> {selectedDistrict} District
              </h2>
              <p className="text-xs text-slate-400 font-bold mt-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                <span>{districtAddress}</span>
              </p>
              
              {onSelectDistrict && (
                <button
                  type="button"
                  id={`btn_book_from_map_${selectedDistrict.replace(/\s+/g, '_')}`}
                  onClick={() => onSelectDistrict(selectedDistrict)}
                  className="mt-3.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95 flex items-center gap-1.5"
                >
                  <span>🚌</span>
                  <span>Book Bus from {selectedDistrict}</span>
                </button>
              )}
            </div>

            <div className="flex gap-4 border-t border-slate-800 md:border-t-0 pt-4 md:pt-0 w-full md:w-auto" id="coordinates_telemetry">
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80 text-center flex-1 md:flex-initial">
                <span className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">{t.latitude}</span>
                <span className="text-xs font-mono font-black text-emerald-400">{districtLocation.lat.toFixed(6)}</span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80 text-center flex-1 md:flex-initial">
                <span className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">{t.longitude}</span>
                <span className="text-xs font-mono font-black text-emerald-400">{districtLocation.lng.toFixed(6)}</span>
              </div>
            </div>
          </div>

          {searchError && (
            <div className="mt-4 p-3 bg-rose-950/50 border border-rose-900 text-rose-400 rounded-xl text-xs font-bold text-center">
              ⚠ {searchError}
            </div>
          )}
        </div>

        {/* Map Container */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-md h-96 w-full" id="district_map_container">
          {isSearching && (
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-10" id="district_searching_overlay">
              <div className="bg-white px-5 py-3.5 rounded-2xl shadow-lg border border-slate-200 text-xs font-black text-slate-900 flex items-center gap-3">
                <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
                <span>{t.loading}</span>
              </div>
            </div>
          )}

          <Map
            defaultCenter={{ lat: 13.0827, lng: 80.2707 }}
            defaultZoom={11}
            mapId="OTRS_DISTRICT_EXPLORER"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {/* Main District Centered Marker */}
            <AdvancedMarker position={districtLocation} title={selectedDistrict}>
              <Pin background="#E11D48" glyphColor="#fff" borderColor="#BE123C" scale={1.2} />
            </AdvancedMarker>

            {/* Public Transit stations loaded from Google Maps */}
            {busTerminals.map((terminal) => (
              <AdvancedMarker
                key={terminal.id}
                position={terminal.location}
                title={terminal.name}
                onClick={() => setActiveTerminal(terminal)}
              >
                <div className="bg-white text-indigo-700 p-2 rounded-xl shadow-md border-2 border-indigo-500 flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
                  <Bus className="w-4 h-4" />
                </div>
              </AdvancedMarker>
            ))}

            {/* Custom Info Window for clicked transport terminal */}
            {activeTerminal && (
              <InfoWindow
                position={activeTerminal.location}
                onCloseClick={() => setActiveTerminal(null)}
              >
                <div className="p-1 max-w-64 text-left font-sans">
                  <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wider block">🚌 OTRS Connected Terminal</span>
                  <h4 className="text-xs font-black text-slate-900 mt-1 mb-0.5">{activeTerminal.name}</h4>
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-2">{activeTerminal.address}</p>
                  <div className="flex justify-between items-center text-[9px] border-t border-slate-100 pt-1.5">
                    <span className="text-slate-400 font-bold">Rating: <span className="text-amber-500">★ {activeTerminal.rating}</span></span>
                    <span className="text-indigo-600 font-black uppercase tracking-wider cursor-pointer hover:underline flex items-center gap-0.5" onClick={() => {
                      if (map) {
                        map.setCenter(activeTerminal.location);
                        map.setZoom(16);
                      }
                    }}>
                      <Eye className="w-3 h-3" /> Zoom Terminal
                    </span>
                  </div>
                </div>
              </InfoWindow>
            )}
          </Map>

          {/* Quick float action to refocus map */}
          <button
            onClick={() => {
              if (map) {
                map.setCenter(districtLocation);
                map.setZoom(11);
              }
            }}
            className="absolute bottom-4 right-4 bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center gap-1.5 transition-colors z-2 pointer-events-auto cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-400" /> {t.backToMap}
          </button>
        </div>

        {/* List of found Local transport hubs */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs" id="local_stations_logs">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Bus className="w-4 h-4 text-indigo-600 animate-bounce" /> {t.localTerminals}
          </h3>

          {busTerminals.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6 font-semibold">{t.noTerminals}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="terminals_grid">
              {busTerminals.map((terminal) => (
                <div
                  key={terminal.id}
                  onClick={() => {
                    setActiveTerminal(terminal);
                    if (map) {
                      map.setCenter(terminal.location);
                      map.setZoom(14);
                    }
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    activeTerminal?.id === terminal.id
                      ? 'border-indigo-600 bg-indigo-50/20 shadow-2xs'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-left">
                    <h4 className="text-xs font-black text-slate-800 leading-snug">{terminal.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 line-clamp-2 leading-relaxed">{terminal.address}</p>
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-200/60 text-[9px]">
                    <span className="text-slate-400 font-bold">
                      Google Maps Rating: <span className="text-amber-500 font-black">★ {terminal.rating}</span> <span className="opacity-50">({terminal.userRatingsTotal})</span>
                    </span>
                    <span className="text-indigo-600 font-black uppercase tracking-wider flex items-center gap-0.5">
                      View on Map
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
