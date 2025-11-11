import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Layers } from 'lucide-react';
import heatmap2020 from '../data/heatmap2020.json';
import heatmap2022 from '../data/heatmap2022.json';
import heatmap2024 from '../data/heatmap2024.json';
import heatmap2025 from '../data/heatmap2025.json';

interface HeatmapPoint {
  lat: number;
  lng: number;
  value: number;
}

const ChoroplethHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedYear, setSelectedYear] = useState('2020');
  const layersRef = useRef<any[]>([]);

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  const getColor = (value: number): string => {
    if (value >= 0.8) return '#15803d'; // Dark green
    if (value >= 0.7) return '#22c55e'; // Green
    if (value >= 0.6) return '#84cc16'; // Lime
    if (value >= 0.5) return '#facc15'; // Yellow
    if (value >= 0.4) return '#f97316'; // Orange
    if (value >= 0.3) return '#ef4444'; // Red
    return '#991b1b'; // Dark red
  };

  const getLabel = (value: number): string => {
    if (value >= 0.8) return 'Excellent';
    if (value >= 0.7) return 'Good';
    if (value >= 0.6) return 'Fair';
    if (value >= 0.5) return 'Moderate';
    if (value >= 0.4) return 'Poor';
    if (value >= 0.3) return 'Bad';
    return 'Critical';
  };

  useEffect(() => {
    const initMap = async () => {
      if (!mapContainerRef.current) return;

      try {
        const L = (await import('leaflet')).default;

        if (!mapInstanceRef.current) {
          const map = L.map(mapContainerRef.current).setView([30.0668, 79.0193], 8);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap',
            opacity: 0.5, // Make basemap lighter
          }).addTo(map);

          mapInstanceRef.current = map;
        }

        // Clear previous layers
        layersRef.current.forEach(layer => mapInstanceRef.current.removeLayer(layer));
        layersRef.current = [];

        // Create polygon regions for each point
        const currentData = datasets[selectedYear];
        currentData.forEach((point, index) => {
          const color = getColor(point.value);
          const label = getLabel(point.value);

          // Create a rectangular region around each point
          const size = 0.3; // degrees (roughly 30km)
          const bounds: [[number, number], [number, number]] = [
            [point.lat - size, point.lng - size],
            [point.lat + size, point.lng + size]
          ];

          const rectangle = L.rectangle(bounds, {
            color: '#000',
            weight: 2,
            fillColor: color,
            fillOpacity: 0.8,
          })
            .bindPopup(`
              <div style="text-align: center; min-width: 180px;">
                <strong style="font-size: 15px;">Region ${index + 1}</strong><br/>
                <div style="margin: 10px 0; padding: 10px; background-color: ${color}; border-radius: 4px; border: 2px solid #000;">
                  <span style="color: #fff; font-weight: bold; font-size: 16px;">${label}</span>
                </div>
                <strong>Deforestation Index:</strong><br/>
                <span style="font-size: 20px; font-weight: bold; color: ${color};">${point.value.toFixed(2)}</span><br/>
                <small style="color: #666; display: block; margin-top: 5px;">
                  ${point.value >= 0.7 ? '✓ Forest health maintained' : 
                    point.value >= 0.5 ? '⚠️ Moderate forest decline' : 
                    '⚠️ Significant deforestation'}
                </small>
              </div>
            `)
            .addTo(mapInstanceRef.current);

          layersRef.current.push(rectangle);

          // Add label text
          const divIcon = L.divIcon({
            className: 'region-label',
            html: `<div style="
              background: white;
              padding: 4px 8px;
              border-radius: 4px;
              border: 2px solid #000;
              font-weight: bold;
              font-size: 12px;
              white-space: nowrap;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            ">${label}<br/>${point.value.toFixed(2)}</div>`,
            iconSize: [60, 30],
            iconAnchor: [30, 15],
          });

          const marker = L.marker([point.lat, point.lng], { icon: divIcon })
            .addTo(mapInstanceRef.current);

          layersRef.current.push(marker);
        });
      } catch (error) {
        console.error('Error initializing map:', error);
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

  const getStats = (year: string) => {
    const data = datasets[year];
    const values = data.map(d => d.value);
    const avg = (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(2);
    const critical = values.filter(v => v < 0.4).length;
    return { avg, critical, total: data.length };
  };

  const stats = getStats(selectedYear);

  return (
    <Card className="bg-white border-green-300">
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2">
          <Layers className="w-5 h-5" />
          Uttarakhand Deforestation Heatmap {selectedYear}
        </CardTitle>
        <div className="flex items-center gap-4 flex-wrap mt-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-green-700 font-semibold">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1.5 border-2 border-green-400 rounded-md text-sm bg-white font-medium"
            >
              <option value="2020">2020</option>
              <option value="2022">2022</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <div className="flex gap-2 text-xs flex-wrap">
            <div className="bg-green-100 px-3 py-1.5 rounded-md border-2 border-green-400">
              <span className="text-green-700">Avg Index: </span>
              <span className="text-green-900 font-bold">{stats.avg}</span>
            </div>
            {stats.critical > 0 && (
              <div className="bg-red-100 px-3 py-1.5 rounded-md border-2 border-red-400">
                <span className="text-red-700">⚠️ Critical: </span>
                <span className="text-red-900 font-bold">{stats.critical}/{stats.total}</span>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div
          ref={mapContainerRef}
          style={{ height: '500px', width: '100%', zIndex: 0 }}
          className="rounded-lg border-3 border-green-300 bg-gray-50"
        />

        {/* Legend */}
        <div className="mt-4 p-4 bg-gradient-to-r from-red-50 via-yellow-50 to-green-50 rounded-lg border-2 border-green-300">
          <p className="text-sm font-bold text-gray-900 mb-3">Forest Health Index - Color Scale</p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
            {[
              { color: '#15803d', label: 'Excellent', range: '0.8-1.0' },
              { color: '#22c55e', label: 'Good', range: '0.7-0.8' },
              { color: '#84cc16', label: 'Fair', range: '0.6-0.7' },
              { color: '#facc15', label: 'Moderate', range: '0.5-0.6' },
              { color: '#f97316', label: 'Poor', range: '0.4-0.5' },
              { color: '#ef4444', label: 'Bad', range: '0.3-0.4' },
              { color: '#991b1b', label: 'Critical', range: '0.0-0.3' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center">
                <div
                  className="w-full h-10 rounded-md border-2 border-black shadow-sm mb-1"
                  style={{ backgroundColor: item.color }}
                ></div>
                <div className="text-xs font-bold text-center">{item.label}</div>
                <div className="text-xs text-gray-600">{item.range}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-700 mt-3 bg-white p-2 rounded border border-gray-300">
            💡 Click on any colored region to see detailed information
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChoroplethHeatmap;
