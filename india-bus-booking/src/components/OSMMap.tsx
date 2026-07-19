import React, { useEffect, useRef, useState, useMemo } from 'react';

// Static preset coordinates for popular Indian cities to guarantee immediate geocoding feedback
const INDIAN_CITY_PRESETS: Record<string, { lat: number; lng: number }> = {
  'Chennai': { lat: 13.0827, lng: 80.2707 },
  'Bengaluru': { lat: 12.9716, lng: 77.5946 },
  'Bangalore': { lat: 12.9716, lng: 77.5946 },
  'Madurai': { lat: 9.9252, lng: 78.1198 },
  'Coimbatore': { lat: 11.0168, lng: 76.9558 },
  'Hyderabad': { lat: 17.3850, lng: 78.4867 },
  'Mumbai': { lat: 19.0760, lng: 72.8777 },
  'Delhi': { lat: 28.7041, lng: 77.1025 },
  'New Delhi': { lat: 28.6139, lng: 77.2090 },
  'Kochi': { lat: 9.9312, lng: 76.2673 },
  'Cochin': { lat: 9.9312, lng: 76.2673 },
  'Trivandrum': { lat: 8.5241, lng: 76.9366 },
  'Thiruvananthapuram': { lat: 8.5241, lng: 76.9366 },
  'Salem': { lat: 11.6643, lng: 78.1460 },
  'Trichy': { lat: 10.7905, lng: 78.7047 },
  'Tiruchirappalli': { lat: 10.7905, lng: 78.7047 },
  'Pondicherry': { lat: 11.9416, lng: 79.8083 },
  'Puducherry': { lat: 11.9416, lng: 79.8083 },
  'Vellore': { lat: 12.9165, lng: 79.1325 },
  'Kanyakumari': { lat: 8.0883, lng: 77.5385 },
  'Ooty': { lat: 11.4102, lng: 76.6950 },
  'Udhagamandalam': { lat: 11.4102, lng: 76.6950 },
  'Mysore': { lat: 12.2958, lng: 76.6394 },
  'Mysuru': { lat: 12.2958, lng: 76.6394 },
  'Vijayawada': { lat: 16.5062, lng: 80.6480 },
  'Visakhapatnam': { lat: 17.6868, lng: 83.2185 },
  'Pune': { lat: 18.5204, lng: 73.8567 },
  'Goa': { lat: 15.2993, lng: 74.1240 },
  'Panaji': { lat: 15.4909, lng: 73.8278 }
};

interface OSMMapProps {
  originCity: string;
  destinationCity: string;
  travelMode: 'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT';
  isTracking: boolean;
  progress: number;
  selectedRouteIndex: number;
  onSelectRoute: (idx: number) => void;
  onRoutesCalculated: (routes: any[], originCoords: { lat: number; lng: number }, destCoords: { lat: number; lng: number }) => void;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (err: string | null) => void;
}

// Function to load Leaflet script and CSS dynamically
function loadLeafletAssets(): Promise<any> {
  return new Promise((resolve, reject) => {
    if ((window as any).L) {
      resolve((window as any).L);
      return;
    }

    const existingScript = document.getElementById('leaflet-js');
    if (existingScript) {
      const checkInterval = setInterval(() => {
        if ((window as any).L) {
          clearInterval(checkInterval);
          resolve((window as any).L);
        }
      }, 100);
      return;
    }

    // Append styles
    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Append script
    const script = document.createElement('script');
    script.id = 'leaflet-js';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => {
      resolve((window as any).L);
    };
    script.onerror = (err) => {
      reject(err);
    };
    document.body.appendChild(script);
  });
}

export default function OSMMap({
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
}: OSMMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const polylinesRef = useRef<any[]>([]);
  const markersRef = useRef<any[]>([]);

  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [resolvedCoords, setResolvedCoords] = useState<{
    start: { lat: number; lng: number } | null;
    end: { lat: number; lng: number } | null;
  }>({ start: null, end: null });

  const [osmRoutes, setOsmRoutes] = useState<any[]>([]);

  // Load assets on mount
  useEffect(() => {
    loadLeafletAssets()
      .then(() => setLeafletLoaded(true))
      .catch((err) => {
        console.error("Leaflet CDN load failed", err);
        onErrorChange("Failed to load OpenStreetMap GIS engine layers. Check internet connection.");
      });
  }, []);

  // Geocode cities (using local presets with automatic OSM Nominatim API fallback)
  useEffect(() => {
    if (!originCity || !destinationCity) return;

    onLoadingChange(true);
    onErrorChange(null);

    const checkPresetOrGeocode = async () => {
      let start: { lat: number; lng: number } | null = null;
      let end: { lat: number; lng: number } | null = null;

      // Try presets first
      const cleanOrigin = originCity.trim();
      const cleanDest = destinationCity.trim();

      if (INDIAN_CITY_PRESETS[cleanOrigin]) {
        start = INDIAN_CITY_PRESETS[cleanOrigin];
      }
      if (INDIAN_CITY_PRESETS[cleanDest]) {
        end = INDIAN_CITY_PRESETS[cleanDest];
      }

      // Fallback to OSM Nominatim Geocoding API if not found in presets
      try {
        if (!start) {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanOrigin + ', India')}&format=json&limit=1`);
          const data = await res.json();
          if (data && data[0]) {
            start = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          }
        }

        if (!end) {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanDest + ', India')}&format=json&limit=1`);
          const data = await res.json();
          if (data && data[0]) {
            end = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          }
        }

        if (start && end) {
          setResolvedCoords({ start, end });
        } else {
          onLoadingChange(false);
          onErrorChange(`Could not resolve coordinates for ${!start ? cleanOrigin : cleanDest}. Try another city.`);
        }
      } catch (err: any) {
        // Fallback to default Chennai -> Bengaluru coordinates if both fail
        console.warn("Geocoding failed, falling back to Chennai-Bengaluru defaults", err);
        const fbStart = INDIAN_CITY_PRESETS['Chennai'];
        const fbEnd = INDIAN_CITY_PRESETS['Bengaluru'];
        setResolvedCoords({ start: fbStart, end: fbEnd });
      }
    };

    checkPresetOrGeocode();
  }, [originCity, destinationCity]);

  // Fetch routes from OSRM (Open Source Routing Machine) API
  useEffect(() => {
    const { start, end } = resolvedCoords;
    if (!start || !end) return;

    onLoadingChange(true);
    onErrorChange(null);

    // Map travel modes to OSRM profiles
    let profile = 'driving';
    if (travelMode === 'WALKING') profile = 'foot';
    else if (travelMode === 'BICYCLING') profile = 'bike';

    const fetchOsmRoutes = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/${profile}/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&alternatives=true&steps=true`;
        const response = await fetch(url);
        const data = await response.json();

        onLoadingChange(false);

        if (data && data.routes && data.routes.length > 0) {
          // Translate OSRM response to match the Google-based parent state fields
          const formattedRoutes = data.routes.map((route: any) => {
            const pathPoints = route.geometry.coordinates.map((coord: [number, number]) => ({
              lat: coord[1],
              lng: coord[0]
            }));

            return {
              distanceMeters: route.distance,
              durationMillis: route.duration * 1000,
              path: pathPoints,
              steps: route.legs?.[0]?.steps || []
            };
          });

          setOsmRoutes(formattedRoutes);
          onRoutesCalculated(formattedRoutes, start, end);
          onSelectRoute(0);
        } else {
          onErrorChange(`OSM could not calculate a driving route between ${originCity} and ${destinationCity}.`);
        }
      } catch (err: any) {
        onLoadingChange(false);
        onErrorChange(`OpenStreetMap Routing server error: ${err.message || err}`);
      }
    };

    fetchOsmRoutes();
  }, [resolvedCoords, travelMode]);

  // Leaflet initialization and update effect
  useEffect(() => {
    if (!leafletLoaded || !containerRef.current || !resolvedCoords.start || !resolvedCoords.end) return;

    const L = (window as any).L;
    if (!L) return;

    // Initialize map if not yet created
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: true
      });

      // Add elegant carto tiles (cleaner than default OpenStreetMap for a professional dark/light vibe)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;

    // Clear previous polylines & markers from leaflet
    polylinesRef.current.forEach(layer => map.removeLayer(layer));
    polylinesRef.current = [];
    markersRef.current.forEach(layer => map.removeLayer(layer));
    markersRef.current = [];

    // Draw origin node marker
    const startIcon = L.divIcon({
      className: 'custom-osm-marker-start',
      html: `<div class="w-5 h-5 bg-emerald-500 border-2 border-white rounded-full shadow-md flex items-center justify-center text-white font-sans font-bold text-[8px]"><div class="w-1.5 h-1.5 bg-white rounded-full"></div></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
    const originMarker = L.marker([resolvedCoords.start.lat, resolvedCoords.start.lng], { icon: startIcon, title: "Starting Point" }).addTo(map);
    markersRef.current.push(originMarker);

    // Draw destination node marker
    const endIcon = L.divIcon({
      className: 'custom-osm-marker-end',
      html: `<div class="w-5 h-5 bg-rose-500 border-2 border-white rounded-full shadow-md flex items-center justify-center text-white font-sans font-bold text-[8px]"><div class="w-1.5 h-1.5 bg-white rounded-full"></div></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
    const destMarker = L.marker([resolvedCoords.end.lat, resolvedCoords.end.lng], { icon: endIcon, title: "Destination Point" }).addTo(map);
    markersRef.current.push(destMarker);

    // Draw route polylines
    osmRoutes.forEach((route, idx) => {
      const isSelected = idx === selectedRouteIndex;
      const polyLatLngs = route.path.map((pt: any) => [pt.lat, pt.lng]);

      const polyline = L.polyline(polyLatLngs, {
        color: isSelected ? '#4F46E5' : '#94A3B8', // Active indigo vs alternative slate
        weight: isSelected ? 6 : 4,
        opacity: isSelected ? 0.95 : 0.5,
        zIndex: isSelected ? 1000 : 500
      }).addTo(map);

      // Add click handler to toggle focus
      polyline.on('click', () => {
        onSelectRoute(idx);
      });

      polylinesRef.current.push(polyline);
    });

    // Fit map bounds around coordinates
    try {
      const bounds = L.latLngBounds([
        [resolvedCoords.start.lat, resolvedCoords.start.lng],
        [resolvedCoords.end.lat, resolvedCoords.end.lng]
      ]);
      map.fitBounds(bounds, { padding: [40, 40] });
    } catch (e) {
      console.warn("Bounds fitting error", e);
    }

  }, [leafletLoaded, resolvedCoords, osmRoutes, selectedRouteIndex]);

  // Effect to update moving bus on the active OpenStreetMap route
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || osmRoutes.length === 0 || !isTracking) return;

    const L = (window as any).L;
    if (!L) return;

    const map = mapRef.current;

    // Delete existing moving marker if any
    const existingBusIdx = markersRef.current.findIndex(m => m._isMovingBusMarker);
    if (existingBusIdx !== -1) {
      map.removeLayer(markersRef.current[existingBusIdx]);
      markersRef.current.splice(existingBusIdx, 1);
    }

    // Determine current bus position along path
    const activeRoute = osmRoutes[selectedRouteIndex];
    if (activeRoute && activeRoute.path && activeRoute.path.length > 0) {
      const pathPoints = activeRoute.path;
      const pointIdx = Math.floor((progress / 100) * (pathPoints.length - 1));
      const pt = pathPoints[pointIdx];

      if (pt) {
        const busIcon = L.divIcon({
          className: 'custom-osm-marker-bus',
          html: `
            <div class="bg-slate-900 text-white p-1 border border-slate-950 shadow-md flex flex-col items-center justify-center rounded-none" style="width: 42px; height: 42px;">
              <span class="text-sm">🚌</span>
              <span class="text-[6px] font-bold font-mono tracking-widest leading-none bg-indigo-600 px-1 py-0.5 rounded-none border border-indigo-500">LIVE</span>
            </div>
          `,
          iconSize: [42, 42],
          iconAnchor: [21, 21]
        });

        const busMarker = L.marker([pt.lat, pt.lng], { icon: busIcon }).addTo(map);
        busMarker._isMovingBusMarker = true;
        markersRef.current.push(busMarker);
      }
    }
  }, [leafletLoaded, osmRoutes, selectedRouteIndex, progress, isTracking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      id="osm_leaflet_map_viewport" 
      className="w-full h-full rounded-none"
      style={{ minHeight: '350px', background: '#F8FAFC' }}
    />
  );
}
