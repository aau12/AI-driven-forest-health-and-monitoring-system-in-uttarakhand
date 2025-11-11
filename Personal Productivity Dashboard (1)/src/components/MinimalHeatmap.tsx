import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { MapPin } from 'lucide-react';

const heatmapData: Record<string, Array<{ lat: number; lng: number; value: number; name: string }>> = {
  '2020': [
    { lat: 30.0668, lng: 79.0193, value: 0.65, name: 'Dehradun' },
    { lat: 30.3256, lng: 78.0437, value: 0.42, name: 'Tehri' },
    { lat: 29.9457, lng: 79.302, value: 0.78, name: 'Nainital' },
  ],
  '2022': [
    { lat: 30.0668, lng: 79.0193, value: 0.72, name: 'Dehradun' },
    { lat: 30.3256, lng: 78.0437, value: 0.55, name: 'Tehri' },
    { lat: 29.9457, lng: 79.302, value: 0.68, name: 'Nainital' },
  ],
  '2024': [
    { lat: 30.0668, lng: 79.0193, value: 0.85, name: 'Dehradun' },
    { lat: 30.3256, lng: 78.0437, value: 0.38, name: 'Tehri' },
    { lat: 29.9457, lng: 79.302, value: 0.52, name: 'Nainital' },
  ],
  '2025': [
    { lat: 30.0668, lng: 79.0193, value: 0.70, name: 'Dehradun' },
    { lat: 30.3256, lng: 78.0437, value: 0.62, name: 'Tehri' },
    { lat: 29.9457, lng: 79.302, value: 0.45, name: 'Nainital' },
  ],
};

const MinimalHeatmap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedYear, setSelectedYear] = useState('2020');
  const [isLoading, setIsLoading] = useState(true);

  const getColor = (value: number): string => {
    if (value >= 0.7) return '#22c55e';
    if (value >= 0.5) return '#eab308';
    if (value >= 0.3) return '#f97316';
    return '#ef4444';
  };

  useEffect(() => {
    let map: any = null;
    let circles: any[] = [];

    const initMap = async () => {
      if (!mapRef.current) return;

      try {
        setIsLoading(true);
        const L = (await import('leaflet')).default;

        // Always create fresh map
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
        }

        map = L.map(mapRef.current, {
          zoomControl: true,
          attributionControl: true,
        }).setView([30.0668, 79.0193], 8);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap',
        }).addTo(map);

        mapInstanceRef.current = map;

        // Add circles for data points
        const data = heatmapData[selectedYear];
        data.forEach(point => {
          const circle = L.circle([point.lat, point.lng], {
            color: getColor(point.value),
            fillColor: getColor(point.value),
            fillOpacity: 0.7,
            radius: 20000,
            weight: 3,
          }).addTo(map);

          circle.bindPopup(`
            <div style="padding: 8px;">
              <strong style="color: #166534;">${point.name}</strong><br/>
              <span style="font-size: 12px;">Forest Health: ${(point.value * 100).toFixed(0)}%</span>
            </div>
          `);

          circles.push(circle);
        });

        setIsLoading(false);
      } catch (error) {
        console.error('Error loading map:', error);
        setIsLoading(false);
      }
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [selectedYear]);

  const stats = () => {
    const data = heatmapData[selectedYear];
    const values = data.map(d => d.value);
    const avg = (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(2);
    return { avg, count: data.length };
  };

  const currentStats = stats();

  return (
    <Card className="bg-white border-green-300" style={{ position: 'relative', zIndex: 1 }}>
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2 text-base">
          <MapPin className="w-5 h-5" />
          Forest Health Map - {selectedYear}
        </CardTitle>
        <div className="flex items-center gap-3 mt-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3 py-1.5 border border-green-400 rounded-md text-sm bg-white"
          >
            <option value="2020">2020</option>
            <option value="2022">2022</option>
            <option value="2024">2024</option>
            <option value="2025">2025</option>
          </select>
          <span className="text-xs text-gray-600">
            Avg: <strong>{currentStats.avg}</strong> | Regions: <strong>{currentStats.count}</strong>
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg border border-green-200">
            <p className="text-gray-600">Loading map...</p>
          </div>
        ) : null}
        <div
          ref={mapRef}
          style={{ height: '400px', width: '100%', position: 'relative', visibility: isLoading ? 'hidden' : 'visible' }}
          className="rounded-lg border border-green-300"
        />

        {/* Simple Legend */}
        <div className="mt-3 flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Good (&gt;0.7)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Fair (0.5-0.7)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>Poor (0.3-0.5)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Critical (&lt;0.3)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MinimalHeatmap;
