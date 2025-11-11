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

const GradientHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedYear, setSelectedYear] = useState('2020');

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  // Create gradient heatmap on canvas
  const createHeatmapGradient = (ctx: CanvasRenderingContext2D, data: HeatmapPoint[], width: number, height: number) => {
    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Create gradient effect
    data.forEach((point) => {
      // Map lat/lng to canvas coordinates (simplified)
      const x = ((point.lng - 78) / (80 - 78)) * width;
      const y = ((31 - point.lat) / (31 - 29)) * height;

      // Create radial gradient
      const radius = 150;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

      // Color based on value
      const intensity = point.value;
      if (intensity > 0.7) {
        // Green for healthy
        gradient.addColorStop(0, `rgba(22, 163, 74, ${intensity})`);
        gradient.addColorStop(0.5, `rgba(22, 163, 74, ${intensity * 0.5})`);
        gradient.addColorStop(1, 'rgba(22, 163, 74, 0)');
      } else if (intensity > 0.4) {
        // Yellow for moderate
        gradient.addColorStop(0, `rgba(234, 179, 8, ${intensity})`);
        gradient.addColorStop(0.5, `rgba(234, 179, 8, ${intensity * 0.5})`);
        gradient.addColorStop(1, 'rgba(234, 179, 8, 0)');
      } else {
        // Red for critical
        gradient.addColorStop(0, `rgba(220, 38, 38, ${intensity + 0.3})`);
        gradient.addColorStop(0.5, `rgba(220, 38, 38, ${(intensity + 0.3) * 0.5})`);
        gradient.addColorStop(1, 'rgba(220, 38, 38, 0)');
      }

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    });
  };

  useEffect(() => {
    const initMap = async () => {
      if (!mapContainerRef.current) return;

      try {
        const L = await import('leaflet');

        if (!mapInstanceRef.current) {
          const map = L.map(mapContainerRef.current).setView([30.0668, 79.0193], 8);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(map);

          mapInstanceRef.current = map;

          // Add canvas overlay for heatmap
          const CanvasOverlay = L.Layer.extend({
            onAdd: function (map: any) {
              const canvas = canvasRef.current;
              if (!canvas) return;

              const size = map.getSize();
              canvas.width = size.x;
              canvas.height = size.y;

              const pane = map.getPanes().overlayPane;
              pane.appendChild(canvas);

              map.on('moveend', () => this._reset());
              this._reset();
            },

            onRemove: function (map: any) {
              const canvas = canvasRef.current;
              if (canvas && canvas.parentNode) {
                canvas.parentNode.removeChild(canvas);
              }
              map.off('moveend', this._reset);
            },

            _reset: function () {
              const canvas = canvasRef.current;
              if (!canvas) return;

              const map = mapInstanceRef.current;
              const size = map.getSize();
              const bounds = map.getBounds();

              canvas.width = size.x;
              canvas.height = size.y;

              const ctx = canvas.getContext('2d');
              if (ctx) {
                createHeatmapGradient(ctx, datasets[selectedYear], size.x, size.y);
              }
            },
          });

          const overlay = new CanvasOverlay();
          map.addLayer(overlay);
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

  useEffect(() => {
    if (canvasRef.current && mapInstanceRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        const size = mapInstanceRef.current.getSize();
        createHeatmapGradient(ctx, datasets[selectedYear], size.x, size.y);
      }
    }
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
          Forest Health Heatmap - Uttarakhand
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
        <div style={{ position: 'relative' }}>
          <div
            ref={mapContainerRef}
            style={{ height: '400px', width: '100%', zIndex: 0 }}
            className="rounded-lg border-2 border-green-200 bg-gray-100"
          />
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              mixBlendMode: 'multiply',
              zIndex: 1,
            }}
          />
        </div>

        {/* Legend */}
        <div className="mt-4 p-3 bg-gradient-to-r from-red-50 via-yellow-50 to-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-900 mb-3 font-semibold">🔥 Heatmap Gradient Scale</p>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-8 rounded" style={{
              background: 'linear-gradient(to right, rgba(220, 38, 38, 0.8), rgba(234, 179, 8, 0.8), rgba(22, 163, 74, 0.8))'
            }}></div>
          </div>
          <div className="flex justify-between text-xs text-gray-700">
            <span><strong>Critical</strong> (0.0)</span>
            <span><strong>Moderate</strong> (0.5)</span>
            <span><strong>Healthy</strong> (1.0)</span>
          </div>
          <p className="text-xs text-gray-600 mt-2 italic">Intensity represents forest health index density</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default GradientHeatmap;
