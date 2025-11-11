import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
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

const HeatmapMap: React.FC = () => {
  const mapRef = useRef<L.Map | null>(null);
  const heatmapLayerRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [selectedYear, setSelectedYear] = useState('2020');
  const [isLoading, setIsLoading] = useState(true);

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initializeMap = async () => {
      try {
        setIsLoading(true);
        
        // Initialize map
        const map = L.map(mapContainerRef.current!).setView([30.0668, 79.0193], 8);
        mapRef.current = map;

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
        }).addTo(map);

        // Configure heatmap (temporarily disabled - using markers instead)
        // Add markers for each data point
        datasets[selectedYear].forEach((point: HeatmapPoint) => {
          const color = point.value > 0.7 ? '#16a34a' : point.value > 0.4 ? '#eab308' : '#dc2626';
          L.circleMarker([point.lat, point.lng], {
            radius: 10,
            fillColor: color,
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.7
          }).addTo(map).bindPopup(`Health Index: ${point.value.toFixed(2)}`);
        });

        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing map:', error);
        setIsLoading(false);
      }
    };

    initializeMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    
    // Clear existing markers
    mapRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.CircleMarker) {
        mapRef.current?.removeLayer(layer);
      }
    });
    
    // Add new markers for selected year
    datasets[selectedYear].forEach((point: HeatmapPoint) => {
      const color = point.value > 0.7 ? '#16a34a' : point.value > 0.4 ? '#eab308' : '#dc2626';
      L.circleMarker([point.lat, point.lng], {
        radius: 10,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.7
      }).addTo(mapRef.current!).bindPopup(`Health Index: ${point.value.toFixed(2)}`);
    });
  }, [selectedYear]);

  const getYearStats = (year: string) => {
    const data = datasets[year];
    if (!data || data.length === 0) return { avg: 0, max: 0, min: 0 };
    
    const values = data.map(point => point.value);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    
    return { avg: avg.toFixed(2), max: max.toFixed(2), min: min.toFixed(2) };
  };

  const stats = getYearStats(selectedYear);

  return (
    <Card className="bg-white border-green-200">
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Forest Health Heatmap - Uttarakhand
        </CardTitle>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-green-700">Year:</span>
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-24 h-8 border border-green-200 rounded px-2 text-sm"
            >
              <option value="2020">2020</option>
              <option value="2022">2022</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <div className="flex gap-4 text-xs">
            <div className="flex items-center gap-1">
              <span className="text-green-700">Avg:</span>
              <span className="text-green-900 font-medium">{stats.avg}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-green-700">Max:</span>
              <span className="text-green-900 font-medium">{stats.max}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-green-700">Min:</span>
              <span className="text-green-900 font-medium">{stats.min}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 bg-green-50 rounded-lg flex items-center justify-center z-10">
              <div className="text-green-700">Loading map...</div>
            </div>
          )}
          <div 
            ref={mapContainerRef}
            className="w-full h-96 rounded-lg overflow-hidden border border-green-200"
          />
        </div>
        
        {/* Legend */}
        <div className="mt-4 p-3 bg-green-50 rounded-lg">
          <p className="text-xs text-green-900 mb-2 font-medium">Health Index Scale</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-3 bg-gradient-to-r from-red-500 to-red-400 rounded-sm"></div>
              <span className="text-xs text-green-900">0.0 - 0.3 (Critical)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-3 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-sm"></div>
              <span className="text-xs text-green-900">0.3 - 0.6 (Moderate)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-3 bg-gradient-to-r from-green-400 to-green-600 rounded-sm"></div>
              <span className="text-xs text-green-900">0.6 - 1.0 (Healthy)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HeatmapMap;
