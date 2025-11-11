import { useState, useEffect, useRef } from 'react';
import { GoogleMap, LoadScript, Marker, Polygon } from '@react-google-maps/api';

const GOOGLE_MAPS_API_KEY = 'AIzaSyAwKGcdmpmlRnSXL6rQaKJRZBx9fzCDgDc';

// Uttarakhand center coordinates
const uttarakhandCenter = {
  lat: 30.0668,
  lng: 79.0193
};

// Forest regions in Uttarakhand with health status
const forestRegions = [
  { id: 1, name: 'Nainital Forest', lat: 29.3803, lng: 79.4636, health: 'good', ndvi: 0.78 },
  { id: 2, name: 'Dehradun Valley', lat: 30.3165, lng: 78.0322, health: 'good', ndvi: 0.74 },
  { id: 3, name: 'Haridwar Region', lat: 29.9457, lng: 78.1642, health: 'good', ndvi: 0.71 },
  { id: 4, name: 'Tehri Garhwal', lat: 30.3886, lng: 78.4803, health: 'moderate', ndvi: 0.68 },
  { id: 5, name: 'Pauri Forest', lat: 30.1534, lng: 78.7764, health: 'moderate', ndvi: 0.65 },
  { id: 6, name: 'Almora Hills', lat: 29.5971, lng: 79.6591, health: 'good', ndvi: 0.72 },
];

// Deforestation index data for districts (showing change over years)
const deforestationData = [
  { id: 1, district: 'Dehradun', lat: 30.3165, lng: 78.0322, deforestationIndex: 0.23, yearlyChange: -5.2 },
  { id: 2, district: 'Haridwar', lat: 29.9457, lng: 78.1642, deforestationIndex: 0.18, yearlyChange: -3.8 },
  { id: 3, district: 'Nainital', lat: 29.3803, lng: 79.4636, deforestationIndex: 0.15, yearlyChange: -2.5 },
  { id: 4, district: 'Tehri Garhwal', lat: 30.3886, lng: 78.4803, deforestationIndex: 0.28, yearlyChange: -6.1 },
  { id: 5, district: 'Pauri Garhwal', lat: 30.1534, lng: 78.7764, deforestationIndex: 0.12, yearlyChange: -1.9 },
  { id: 6, district: 'Almora', lat: 29.5971, lng: 79.6591, deforestationIndex: 0.10, yearlyChange: -1.2 },
  { id: 7, district: 'Pithoragarh', lat: 30.0000, lng: 80.2500, deforestationIndex: 0.08, yearlyChange: -0.8 },
  { id: 8, district: 'Uttarkashi', lat: 30.7268, lng: 78.4354, deforestationIndex: 0.20, yearlyChange: -4.5 },
];

// Uttarakhand actual state boundary (irregular shape following real borders)
const uttarakhandBoundary = [
  { lat: 29.4500, lng: 77.5800 }, // Haridwar area - southwest
  { lat: 29.6500, lng: 77.6500 },
  { lat: 29.9500, lng: 77.7200 },
  { lat: 30.1500, lng: 77.7000 },
  { lat: 30.3200, lng: 77.5700 }, // Dehradun west
  { lat: 30.4800, lng: 77.6800 },
  { lat: 30.7200, lng: 77.8500 },
  { lat: 30.9000, lng: 78.0500 },
  { lat: 31.0500, lng: 78.3500 }, // Uttarkashi area
  { lat: 31.2800, lng: 78.7500 },
  { lat: 31.4500, lng: 79.2000 }, // Tibet border - north
  { lat: 31.3800, lng: 79.6500 },
  { lat: 31.2500, lng: 80.0500 }, // Chamoli northeast
  { lat: 30.9800, lng: 80.3500 },
  { lat: 30.7200, lng: 80.5500 }, // Pithoragarh area
  { lat: 30.4500, lng: 80.7000 },
  { lat: 30.2200, lng: 80.8500 }, // Nepal border - east
  { lat: 30.0200, lng: 80.8800 },
  { lat: 29.8000, lng: 80.6500 },
  { lat: 29.6200, lng: 80.3500 }, // Champawat area
  { lat: 29.4800, lng: 80.0500 },
  { lat: 29.3800, lng: 79.7000 }, // Nainital area - southeast
  { lat: 29.3500, lng: 79.3500 },
  { lat: 29.4000, lng: 79.0000 },
  { lat: 29.4800, lng: 78.6500 },
  { lat: 29.5500, lng: 78.3000 },
  { lat: 29.5800, lng: 77.9500 },
  { lat: 29.5200, lng: 77.7500 }, // Udham Singh Nagar - south
];

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.5rem'
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: true,
  streetViewControl: false,
  fullscreenControl: true,
  mapTypeId: 'satellite' as google.maps.MapTypeId,
};

interface ForestMapProps {
  selectedRegion?: string;
  timePeriod?: string;
  dataLayers?: {
    ndvi: boolean;
    forestCover: boolean;
    deforestation: boolean;
    biodiversity: boolean;
  };
}

export function ForestMap({ selectedRegion: filterRegion = 'all', timePeriod, dataLayers }: ForestMapProps) {
  const [selectedRegion, setSelectedRegion] = useState<typeof forestRegions[0] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [mapCenter, setMapCenter] = useState(uttarakhandCenter);
  const [mapZoom, setMapZoom] = useState(8);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  // Filter regions based on selected filter
  const filteredRegions = filterRegion === 'all' 
    ? forestRegions 
    : forestRegions.filter(r => r.name.toLowerCase().includes(filterRegion));

  // Update map center and zoom when region filter changes
  useEffect(() => {
    if (filterRegion !== 'all') {
      const region = forestRegions.find(r => r.name.toLowerCase().includes(filterRegion));
      if (region) {
        setMapCenter({ lat: region.lat, lng: region.lng });
        setMapZoom(10);
      }
    } else {
      setMapCenter(uttarakhandCenter);
      setMapZoom(8);
    }
  }, [filterRegion]);

  const getMarkerIcon = (health: string) => {
    // Return SVG marker URL instead of using google.maps
    const color = health === 'good' ? '16a34a' : health === 'moderate' ? 'f59e0b' : 'dc2626';
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='10' fill='%23${color}' stroke='white' stroke-width='2'/%3E%3C/svg%3E`;
  };

  const getDeforestationIcon = (index: number) => {
    // Color based on deforestation index severity (higher = worse)
    let color = 'ef4444'; // High deforestation (red)
    if (index < 0.15) color = 'f59e0b'; // Low (orange)
    else if (index < 0.25) color = 'dc2626'; // Medium (dark red)
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24'%3E%3Cpath d='M12 2 L4 22 L20 22 Z' fill='%23${color}' stroke='white' stroke-width='2'/%3E%3C/svg%3E`;
  };

  return (
    <LoadScript 
      googleMapsApiKey={GOOGLE_MAPS_API_KEY}
      onLoad={() => setIsLoading(false)}
      onError={() => setHasError(true)}
    >
      {isLoading && (
        <div className="flex items-center justify-center h-full">
          <p className="text-green-700">Loading Uttarakhand Map...</p>
        </div>
      )}
      {hasError && (
        <div className="flex items-center justify-center h-full">
          <p className="text-red-700">Error loading Google Maps</p>
        </div>
      )}
      <div className="relative w-full h-full" style={{ display: isLoading || hasError ? 'none' : 'block' }}>
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={mapCenter}
          zoom={mapZoom}
          options={mapOptions}
          onLoad={(map) => { mapInstanceRef.current = map; }}
        >
          {/* Forest region markers - only show if forestCover layer is enabled */}
          {dataLayers?.forestCover && filteredRegions.map((region) => (
            <Marker
              key={`forest-${region.id}`}
              position={{ lat: region.lat, lng: region.lng }}
              icon={getMarkerIcon(region.health)}
              onClick={() => setSelectedRegion(region)}
              title={`${region.name} - NDVI: ${region.ndvi}`}
            />
          ))}

          {/* Deforestation markers - only show if deforestation layer is enabled */}
          {dataLayers?.deforestation && deforestationData.map((district) => (
            <Marker
              key={`deforest-${district.id}`}
              position={{ lat: district.lat, lng: district.lng }}
              icon={getDeforestationIcon(district.deforestationIndex)}
              title={`${district.district} - Deforestation Index: ${(district.deforestationIndex * 100).toFixed(1)}%`}
              onClick={() => {
                const infoWindow = new google.maps.InfoWindow({
                  content: `
                    <div style="padding: 8px; font-family: sans-serif;">
                      <strong style="color: #991b1b; font-size: 14px;">${district.district}</strong><br/>
                      <div style="margin-top: 6px; font-size: 12px;">
                        <span style="color: #666;">Deforestation Index:</span> 
                        <strong style="color: #dc2626;">${(district.deforestationIndex * 100).toFixed(1)}%</strong><br/>
                        <span style="color: #666;">Yearly Change:</span> 
                        <strong style="color: #b91c1c;">${district.yearlyChange}%</strong>
                      </div>
                    </div>
                  `
                });
                infoWindow.setPosition({ lat: district.lat, lng: district.lng });
                infoWindow.open(mapInstanceRef.current);
              }}
            />
          ))}
        </GoogleMap>

        {/* Legend Overlay */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg z-10">
          {dataLayers?.deforestation ? (
            <>
              <p className="text-xs text-red-700 mb-2 font-semibold">Deforestation Index</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: '10px solid #f59e0b' }}></div>
                  <span className="text-xs text-gray-900">Low (&lt;15%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: '10px solid #dc2626' }}></div>
                  <span className="text-xs text-gray-900">Medium (15-25%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: '10px solid #ef4444' }}></div>
                  <span className="text-xs text-gray-900">High (&gt;25%)</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-green-700 mb-2 font-semibold">Forest Health</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-xs text-green-900">Healthy (NDVI &gt; 0.7)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-xs text-green-900">Moderate (0.6-0.7)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-xs text-green-900">At Risk (&lt; 0.6)</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Selected Region Info */}
        {selectedRegion && (
          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg z-10 max-w-xs">
            <h3 className="font-semibold text-green-900 mb-1">{selectedRegion.name}</h3>
            <p className="text-sm text-green-700">NDVI Index: {selectedRegion.ndvi}</p>
            <p className="text-sm text-green-700 capitalize">Status: {selectedRegion.health}</p>
            <button
              onClick={() => setSelectedRegion(null)}
              className="mt-2 text-xs text-green-600 hover:text-green-800"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </LoadScript>
  );
}
