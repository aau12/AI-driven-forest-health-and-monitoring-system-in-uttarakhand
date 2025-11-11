import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Flame } from 'lucide-react';

// Extended data for better coverage of Uttarakhand
const heatmapData: Record<string, Array<{ lat: number; lng: number; value: number }>> = {
  '2020': [
    { lat: 30.0668, lng: 79.0193, value: 0.6 },
    { lat: 30.3256, lng: 78.0437, value: 0.4 },
    { lat: 29.9457, lng: 79.302, value: 0.7 },
    { lat: 30.15, lng: 78.5, value: 0.55 },
    { lat: 30.25, lng: 79.5, value: 0.65 },
    { lat: 29.85, lng: 78.8, value: 0.45 },
    { lat: 30.4, lng: 78.3, value: 0.35 },
    { lat: 29.75, lng: 79.1, value: 0.75 },
    { lat: 30.35, lng: 79.3, value: 0.5 },
    { lat: 30.1, lng: 78.2, value: 0.42 },
  ],
  '2022': [
    { lat: 30.0668, lng: 79.0193, value: 0.8 },
    { lat: 30.3256, lng: 78.0437, value: 0.5 },
    { lat: 29.9457, lng: 79.302, value: 0.6 },
    { lat: 30.15, lng: 78.5, value: 0.65 },
    { lat: 30.25, lng: 79.5, value: 0.75 },
    { lat: 29.85, lng: 78.8, value: 0.55 },
    { lat: 30.4, lng: 78.3, value: 0.45 },
    { lat: 29.75, lng: 79.1, value: 0.85 },
    { lat: 30.35, lng: 79.3, value: 0.6 },
    { lat: 30.1, lng: 78.2, value: 0.52 },
  ],
  '2024': [
    { lat: 30.0668, lng: 79.0193, value: 0.9 },
    { lat: 30.3256, lng: 78.0437, value: 0.3 },
    { lat: 29.9457, lng: 79.302, value: 0.5 },
    { lat: 30.15, lng: 78.5, value: 0.55 },
    { lat: 30.25, lng: 79.5, value: 0.65 },
    { lat: 29.85, lng: 78.8, value: 0.45 },
    { lat: 30.4, lng: 78.3, value: 0.35 },
    { lat: 29.75, lng: 79.1, value: 0.75 },
    { lat: 30.35, lng: 79.3, value: 0.5 },
    { lat: 30.1, lng: 78.2, value: 0.4 },
  ],
  '2025': [
    { lat: 30.0668, lng: 79.0193, value: 0.7 },
    { lat: 30.3256, lng: 78.0437, value: 0.6 },
    { lat: 29.9457, lng: 79.302, value: 0.4 },
    { lat: 30.15, lng: 78.5, value: 0.65 },
    { lat: 30.25, lng: 79.5, value: 0.55 },
    { lat: 29.85, lng: 78.8, value: 0.5 },
    { lat: 30.4, lng: 78.3, value: 0.45 },
    { lat: 29.75, lng: 79.1, value: 0.65 },
    { lat: 30.35, lng: 79.3, value: 0.55 },
    { lat: 30.1, lng: 78.2, value: 0.48 },
  ],
};

const RealHeatmap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedYear, setSelectedYear] = useState('2020');
  const [isLoading, setIsLoading] = useState(true);

  // Get color for value
  const getColor = (value: number): [number, number, number] => {
    if (value >= 0.8) return [21, 128, 61]; // Dark green
    if (value >= 0.7) return [34, 197, 94]; // Green
    if (value >= 0.6) return [132, 204, 22]; // Lime
    if (value >= 0.5) return [250, 204, 21]; // Yellow
    if (value >= 0.4) return [249, 115, 22]; // Orange
    if (value >= 0.3) return [239, 68, 68]; // Red
    return [153, 27, 27]; // Dark red
  };

  // Inverse Distance Weighting interpolation
  const interpolateValue = (lat: number, lng: number, data: Array<{ lat: number; lng: number; value: number }>) => {
    let weightedSum = 0;
    let weightSum = 0;
    const power = 2;

    data.forEach(point => {
      const distance = Math.sqrt(
        Math.pow(lat - point.lat, 2) + Math.pow(lng - point.lng, 2)
      );
      
      if (distance < 0.001) return point.value;
      
      const weight = 1 / Math.pow(distance, power);
      weightedSum += point.value * weight;
      weightSum += weight;
    });

    return weightSum > 0 ? weightedSum / weightSum : 0.5;
  };

  const drawHeatmap = () => {
    if (!canvasRef.current || !mapInstanceRef.current) return;

    const canvas = canvasRef.current;
    const map = mapInstanceRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds = map.getBounds();
    const size = map.getSize();
    
    canvas.width = size.x;
    canvas.height = size.y;

    const data = heatmapData[selectedYear];
    
    // Define Uttarakhand bounds
    const latMin = 29.5;
    const latMax = 31.5;
    const lngMin = 77.5;
    const lngMax = 81.0;

    const pixelSize = 8; // Lower = smoother but slower

    // Draw interpolated heatmap
    for (let y = 0; y < size.y; y += pixelSize) {
      for (let x = 0; x < size.x; x += pixelSize) {
        const point = map.containerPointToLatLng([x, y]);
        const lat = point.lat;
        const lng = point.lng;

        // Only draw within Uttarakhand bounds
        if (lat >= latMin && lat <= latMax && lng >= lngMin && lng <= lngMax) {
          const value = interpolateValue(lat, lng, data);
          const [r, g, b] = getColor(value);
          
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.7)`;
          ctx.fillRect(x, y, pixelSize, pixelSize);
        }
      }
    }
  };

  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current) return;

      try {
        setIsLoading(true);
        const L = (await import('leaflet')).default;

        if (!mapInstanceRef.current) {
          const map = L.map(mapRef.current).setView([30.0668, 79.0193], 8);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap',
            opacity: 0.6,
          }).addTo(map);

          mapInstanceRef.current = map;

          map.on('moveend zoom', drawHeatmap);
        }

        setTimeout(() => {
          drawHeatmap();
          setIsLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error:', error);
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
  }, []);

  useEffect(() => {
    drawHeatmap();
  }, [selectedYear]);

  const stats = () => {
    const data = heatmapData[selectedYear];
    const values = data.map(d => d.value);
    const avg = (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(2);
    const max = Math.max(...values).toFixed(2);
    const min = Math.min(...values).toFixed(2);
    return { avg, max, min };
  };

  const currentStats = stats();

  return (
    <Card className="bg-white border-green-300">
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2">
          <Flame className="w-5 h-5" />
          Uttarakhand Deforestation Heatmap - {selectedYear}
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
          <div className="flex gap-2 text-xs">
            <div className="bg-green-100 px-3 py-1.5 rounded-md border border-green-400">
              <span className="text-green-700">Avg: </span>
              <span className="text-green-900 font-bold">{currentStats.avg}</span>
            </div>
            <div className="bg-blue-100 px-3 py-1.5 rounded-md border border-blue-400">
              <span className="text-blue-700">Max: </span>
              <span className="text-blue-900 font-bold">{currentStats.max}</span>
            </div>
            <div className="bg-orange-100 px-3 py-1.5 rounded-md border border-orange-400">
              <span className="text-orange-700">Min: </span>
              <span className="text-orange-900 font-bold">{currentStats.min}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg mb-4">
            <p className="text-gray-600">Loading heatmap...</p>
          </div>
        )}
        <div style={{ position: 'relative' }}>
          <div
            ref={mapRef}
            style={{ height: '500px', width: '100%', zIndex: 0 }}
            className="rounded-lg border-2 border-green-300"
          />
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              zIndex: 400,
            }}
            className="rounded-lg"
          />
        </div>

        {/* Legend */}
        <div className="mt-4 p-4 bg-gradient-to-r from-red-50 via-yellow-50 to-green-50 rounded-lg border-2 border-green-300">
          <p className="text-sm font-bold text-gray-900 mb-3">🗺️ Continuous Deforestation Index Heatmap</p>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-8 rounded-md border-2 border-black" style={{
              background: 'linear-gradient(to right, rgb(153,27,27), rgb(239,68,68), rgb(249,115,22), rgb(250,204,21), rgb(132,204,22), rgb(34,197,94), rgb(21,128,61))'
            }}></div>
          </div>
          <div className="flex justify-between text-xs font-semibold mb-2">
            <span className="text-red-900">Critical 0.0</span>
            <span className="text-yellow-700">Moderate 0.5</span>
            <span className="text-green-900">Excellent 1.0</span>
          </div>
          <p className="text-xs text-gray-700 bg-white p-2 rounded border border-gray-300 mt-2">
            💡 Colors are interpolated across the entire region to show continuous forest health patterns
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default RealHeatmap;
