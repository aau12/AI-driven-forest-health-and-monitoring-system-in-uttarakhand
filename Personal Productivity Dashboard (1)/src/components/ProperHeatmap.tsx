import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Flame } from 'lucide-react';
import heatmap2020 from '../data/heatmap2020.json';
import heatmap2022 from '../data/heatmap2022.json';
import heatmap2024 from '../data/heatmap2024.json';
import heatmap2025 from '../data/heatmap2025.json';

interface HeatmapPoint {
  lat: number;
  lng: number;
  value: number;
}

const ProperHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const heatLayerRef = useRef<any>(null);
  const [selectedYear, setSelectedYear] = useState('2020');

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  useEffect(() => {
    const initMap = async () => {
      if (!mapContainerRef.current) return;

      try {
        const L = (await import('leaflet')).default;

        if (!mapInstanceRef.current) {
          // Create map centered on Uttarakhand
          const map = L.map(mapContainerRef.current).setView([30.0668, 79.0193], 8);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(map);

          mapInstanceRef.current = map;

          // Add heatmap layer using canvas
          addHeatmapLayer(L, map, datasets[selectedYear]);
        }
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
  }, []);

  const addHeatmapLayer = (L: any, map: any, data: HeatmapPoint[]) => {
    // Remove existing heat layer
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    // Create a canvas overlay for the heatmap
    const HeatmapOverlay = L.Layer.extend({
      initialize: function () {
        this._canvas = document.createElement('canvas');
      },

      onAdd: function (map: any) {
        const size = map.getSize();
        this._canvas.width = size.x;
        this._canvas.height = size.y;

        const pane = map.getPanes().overlayPane;
        pane.appendChild(this._canvas);

        map.on('moveend zoom', this._reset, this);
        this._reset();
      },

      onRemove: function (map: any) {
        if (this._canvas.parentNode) {
          this._canvas.parentNode.removeChild(this._canvas);
        }
        map.off('moveend zoom', this._reset, this);
      },

      _reset: function () {
        const map = mapInstanceRef.current;
        const size = map.getSize();
        const bounds = map.getBounds();

        this._canvas.width = size.x;
        this._canvas.height = size.y;

        const ctx = this._canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, size.x, size.y);

        // Draw heatmap
        const cellSize = 80; // Size of each heat cell
        
        data.forEach((point) => {
          const pixelPoint = map.latLngToContainerPoint([point.lat, point.lng]);

          // Create gradient for this point
          const gradient = ctx.createRadialGradient(
            pixelPoint.x, pixelPoint.y, 0,
            pixelPoint.x, pixelPoint.y, cellSize
          );

          // Color based on value - proper heatmap colors
          const value = point.value;
          let color;
          
          if (value >= 0.7) {
            // Green for healthy
            color = { r: 34, g: 197, b: 94 };
          } else if (value >= 0.4) {
            // Yellow for moderate
            color = { r: 250, g: 204, b: 21 };
          } else {
            // Red for critical
            color = { r: 239, g: 68, b: 68 };
          }

          gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${value})`);
          gradient.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, ${value * 0.5})`);
          gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

          ctx.fillStyle = gradient;
          ctx.fillRect(
            pixelPoint.x - cellSize,
            pixelPoint.y - cellSize,
            cellSize * 2,
            cellSize * 2
          );
        });

        // Apply blend mode for better heatmap effect
        ctx.globalCompositeOperation = 'multiply';
      },
    });

    const overlay = new HeatmapOverlay();
    map.addLayer(overlay);
    heatLayerRef.current = overlay;
  };

  useEffect(() => {
    const updateHeatmap = async () => {
      if (mapInstanceRef.current) {
        const L = (await import('leaflet')).default;
        addHeatmapLayer(L, mapInstanceRef.current, datasets[selectedYear]);
      }
    };
    updateHeatmap();
  }, [selectedYear]);

  const getYearStats = (year: string) => {
    const data = datasets[year];
    if (!data || data.length === 0) return { avg: '0.00', max: '0.00', min: '0.00' };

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
          <Flame className="w-5 h-5" />
          Uttarakhand Forest Heatmap
        </CardTitle>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-green-700">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1 border border-green-200 rounded text-sm bg-white"
            >
              <option value="2020">2020</option>
              <option value="2022">2022</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <div className="flex gap-4 text-xs">
            <div className="bg-green-50 px-2 py-1 rounded">
              <span className="text-green-700">Avg: </span>
              <span className="text-green-900 font-bold">{stats.avg}</span>
            </div>
            <div className="bg-blue-50 px-2 py-1 rounded">
              <span className="text-blue-700">Max: </span>
              <span className="text-blue-900 font-bold">{stats.max}</span>
            </div>
            <div className="bg-orange-50 px-2 py-1 rounded">
              <span className="text-orange-700">Min: </span>
              <span className="text-orange-900 font-bold">{stats.min}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div
          ref={mapContainerRef}
          style={{ height: '400px', width: '100%', zIndex: 0, position: 'relative' }}
          className="rounded-lg border-2 border-green-200 bg-gray-100"
        />

        {/* Heatmap Legend */}
        <div className="mt-4 p-4 bg-gradient-to-r from-red-50 via-yellow-50 to-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-900 mb-3 font-semibold flex items-center gap-2">
            <Flame className="w-4 h-4" />
            Heatmap Color Scale
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-6 rounded" style={{ background: 'linear-gradient(to right, rgb(239, 68, 68), rgb(250, 204, 21), rgb(34, 197, 94))' }}></div>
              <div className="flex-1 flex justify-between text-xs font-medium">
                <span className="text-red-700">Critical</span>
                <span className="text-yellow-700">Moderate</span>
                <span className="text-green-700">Healthy</span>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>0.0</span>
              <span>0.4</span>
              <span>0.7</span>
              <span>1.0</span>
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-3 italic">
            Heat intensity shows forest health concentration in Uttarakhand region
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProperHeatmap;
