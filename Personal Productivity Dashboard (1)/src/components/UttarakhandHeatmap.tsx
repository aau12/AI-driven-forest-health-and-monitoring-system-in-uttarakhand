import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { MapPin } from 'lucide-react';
import heatmap2020 from '../data/heatmap2020.json';
import heatmap2022 from '../data/heatmap2022.json';
import heatmap2024 from '../data/heatmap2024.json';
import heatmap2025 from '../data/heatmap2025.json';

interface HeatmapPoint {
  lat: number;
  lng: number;
  value: number;
}

const UttarakhandHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedYear, setSelectedYear] = useState('2020');

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  // Get solid color based on value - NO gradients
  const getZoneColor = (value: number): string => {
    if (value >= 0.8) return '#166534'; // Dark green - Excellent
    if (value >= 0.7) return '#22c55e'; // Green - Good
    if (value >= 0.6) return '#84cc16'; // Light green - Fair
    if (value >= 0.5) return '#facc15'; // Yellow - Moderate
    if (value >= 0.4) return '#f97316'; // Orange - Poor
    if (value >= 0.3) return '#ef4444'; // Red - Bad
    return '#991b1b'; // Dark red - Critical
  };

  const getZoneLabel = (value: number): string => {
    if (value >= 0.8) return 'Excellent Forest Health';
    if (value >= 0.7) return 'Good Forest Health';
    if (value >= 0.6) return 'Fair Forest Health';
    if (value >= 0.5) return 'Moderate Deforestation';
    if (value >= 0.4) return 'High Deforestation';
    if (value >= 0.3) return 'Severe Deforestation';
    return 'Critical Deforestation';
  };

  useEffect(() => {
    const initMap = async () => {
      if (!mapContainerRef.current) return;

      try {
        const L = (await import('leaflet')).default;

        if (!mapInstanceRef.current) {
          // Center on Uttarakhand
          const map = L.map(mapContainerRef.current).setView([30.0668, 79.0193], 9);

          // Use a clean basemap
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap',
          }).addTo(map);

          mapInstanceRef.current = map;
        }

        // Clear existing layers except base map
        mapInstanceRef.current.eachLayer((layer: any) => {
          if (layer instanceof L.Circle || layer instanceof L.CircleMarker || layer instanceof L.Polygon) {
            mapInstanceRef.current.removeLayer(layer);
          }
        });

        // Add solid color zones (NO gradients)
        const currentData = datasets[selectedYear];
        currentData.forEach((point, index) => {
          const color = getZoneColor(point.value);
          const label = getZoneLabel(point.value);

          // Create large solid color circles (representing zones)
          L.circle([point.lat, point.lng], {
            radius: 15000, // 15km radius zones
            fillColor: color,
            fillOpacity: 0.7,
            color: '#333',
            weight: 2,
            opacity: 1,
          })
            .bindPopup(`
              <div style="text-align: center; min-width: 200px;">
                <strong style="font-size: 16px;">Zone ${index + 1}</strong><br/>
                <div style="margin: 8px 0;">
                  <div style="width: 100%; height: 30px; background-color: ${color}; border-radius: 4px; border: 2px solid #333;"></div>
                </div>
                <strong style="color: ${color}; font-size: 14px;">${label}</strong><br/>
                <span style="font-size: 18px; font-weight: bold;">Index: ${point.value.toFixed(2)}</span><br/>
                <small style="color: #666;">Lat: ${point.lat.toFixed(4)}, Lng: ${point.lng.toFixed(4)}</small>
              </div>
            `)
            .addTo(mapInstanceRef.current);

          // Add center marker
          L.circleMarker([point.lat, point.lng], {
            radius: 6,
            fillColor: '#000',
            color: '#fff',
            weight: 2,
            fillOpacity: 1,
          }).addTo(mapInstanceRef.current);
        });
      } catch (error) {
        console.error('Error initializing map:', error);
      }
    };

    initMap();
  }, [selectedYear]);

  const getYearStats = (year: string) => {
    const data = datasets[year];
    if (!data || data.length === 0) return { avg: '0.00', max: '0.00', min: '0.00', critical: 0 };

    const values = data.map(point => point.value);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const critical = values.filter(v => v < 0.4).length;

    return { 
      avg: avg.toFixed(2), 
      max: max.toFixed(2), 
      min: min.toFixed(2),
      critical
    };
  };

  const stats = getYearStats(selectedYear);

  return (
    <Card className="bg-white border-green-200">
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Uttarakhand Deforestation Heatmap
        </CardTitle>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-green-700 font-semibold">Select Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1.5 border-2 border-green-300 rounded text-sm bg-white font-medium"
            >
              <option value="2020">2020</option>
              <option value="2022">2022</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <div className="flex gap-3 text-xs">
            <div className="bg-green-100 px-3 py-1.5 rounded border-2 border-green-300">
              <span className="text-green-700">Avg: </span>
              <span className="text-green-900 font-bold">{stats.avg}</span>
            </div>
            <div className="bg-blue-100 px-3 py-1.5 rounded border-2 border-blue-300">
              <span className="text-blue-700">Max: </span>
              <span className="text-blue-900 font-bold">{stats.max}</span>
            </div>
            <div className="bg-orange-100 px-3 py-1.5 rounded border-2 border-orange-300">
              <span className="text-orange-700">Min: </span>
              <span className="text-orange-900 font-bold">{stats.min}</span>
            </div>
            {stats.critical > 0 && (
              <div className="bg-red-100 px-3 py-1.5 rounded border-2 border-red-300">
                <span className="text-red-700">Critical: </span>
                <span className="text-red-900 font-bold">{stats.critical} zones</span>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div
          ref={mapContainerRef}
          style={{ height: '500px', width: '100%', zIndex: 0, position: 'relative' }}
          className="rounded-lg border-3 border-green-300 bg-gray-50"
        />

        {/* Color Legend - Solid colors only */}
        <div className="mt-4 p-4 bg-white rounded-lg border-2 border-green-300 shadow-sm">
          <p className="text-sm text-gray-900 mb-3 font-bold">Forest Health / Deforestation Index</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#166534' }}></div>
              <div className="text-xs">
                <div className="font-bold text-green-900">Excellent</div>
                <div className="text-gray-600">0.8 - 1.0</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#22c55e' }}></div>
              <div className="text-xs">
                <div className="font-bold text-green-700">Good</div>
                <div className="text-gray-600">0.7 - 0.8</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#84cc16' }}></div>
              <div className="text-xs">
                <div className="font-bold text-lime-700">Fair</div>
                <div className="text-gray-600">0.6 - 0.7</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#facc15' }}></div>
              <div className="text-xs">
                <div className="font-bold text-yellow-700">Moderate</div>
                <div className="text-gray-600">0.5 - 0.6</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#f97316' }}></div>
              <div className="text-xs">
                <div className="font-bold text-orange-700">Poor</div>
                <div className="text-gray-600">0.4 - 0.5</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#ef4444' }}></div>
              <div className="text-xs">
                <div className="font-bold text-red-700">Bad</div>
                <div className="text-gray-600">0.3 - 0.4</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded border-2 border-gray-800" style={{ backgroundColor: '#991b1b' }}></div>
              <div className="text-xs">
                <div className="font-bold text-red-900">Critical</div>
                <div className="text-gray-600">0.0 - 0.3</div>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-3 italic bg-blue-50 p-2 rounded border border-blue-200">
            💡 Click on any colored zone to see detailed information about that area
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default UttarakhandHeatmap;
