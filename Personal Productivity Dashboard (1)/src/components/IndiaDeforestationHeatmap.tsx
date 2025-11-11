import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { AlertTriangle } from 'lucide-react';

// Deforestation data for major Indian regions
const deforestationData = [
  // Uttarakhand
  { lat: 30.0668, lng: 79.0193, deforestationIndex: 0.85, name: 'Uttarakhand' },
  // Assam
  { lat: 26.2006, lng: 92.9376, deforestationIndex: 0.92, name: 'Assam' },
  // Arunachal Pradesh
  { lat: 28.2180, lng: 94.7278, deforestationIndex: 0.78, name: 'Arunachal Pradesh' },
  // Madhya Pradesh
  { lat: 22.9734, lng: 78.6569, deforestationIndex: 0.88, name: 'Madhya Pradesh' },
  // Maharashtra
  { lat: 19.7515, lng: 75.7139, deforestationIndex: 0.65, name: 'Maharashtra' },
  // Karnataka
  { lat: 15.3173, lng: 75.7139, deforestationIndex: 0.58, name: 'Karnataka' },
  // Kerala
  { lat: 10.8505, lng: 76.2711, deforestationIndex: 0.45, name: 'Kerala' },
  // Tamil Nadu
  { lat: 11.1271, lng: 78.6569, deforestationIndex: 0.52, name: 'Tamil Nadu' },
  // Odisha
  { lat: 20.9517, lng: 85.0985, deforestationIndex: 0.82, name: 'Odisha' },
  // Chhattisgarh
  { lat: 21.2787, lng: 81.8661, deforestationIndex: 0.89, name: 'Chhattisgarh' },
  // Jharkhand
  { lat: 23.6102, lng: 85.2799, deforestationIndex: 0.87, name: 'Jharkhand' },
  // West Bengal
  { lat: 22.9868, lng: 87.8550, deforestationIndex: 0.75, name: 'West Bengal' },
  // Andhra Pradesh
  { lat: 15.9129, lng: 79.7400, deforestationIndex: 0.62, name: 'Andhra Pradesh' },
  // Telangana
  { lat: 18.1124, lng: 79.0193, deforestationIndex: 0.68, name: 'Telangana' },
  // Rajasthan
  { lat: 27.0238, lng: 74.2179, deforestationIndex: 0.55, name: 'Rajasthan' },
  // Gujarat
  { lat: 22.2587, lng: 71.1924, deforestationIndex: 0.48, name: 'Gujarat' },
  // Himachal Pradesh
  { lat: 31.1048, lng: 77.1734, deforestationIndex: 0.42, name: 'Himachal Pradesh' },
  // Meghalaya
  { lat: 25.4670, lng: 91.3662, deforestationIndex: 0.81, name: 'Meghalaya' },
  // Manipur
  { lat: 24.6637, lng: 93.9063, deforestationIndex: 0.79, name: 'Manipur' },
  // Mizoram
  { lat: 23.1645, lng: 92.9376, deforestationIndex: 0.86, name: 'Mizoram' },
];

const IndiaDeforestationHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initMap = async () => {
      if (!mapContainerRef.current) return;

      try {
        setIsLoading(true);
        const L = (await import('leaflet')).default;

        if (!mapInstanceRef.current) {
          // Center on India
          const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(map);

          mapInstanceRef.current = map;

          // Create heatmap overlay
          const canvas = document.createElement('canvas');
          const CanvasOverlay = L.Layer.extend({
            onAdd: function (map: any) {
              const size = map.getSize();
              canvas.width = size.x;
              canvas.height = size.y;
              canvas.style.position = 'absolute';
              canvas.style.top = '0';
              canvas.style.left = '0';
              canvas.style.pointerEvents = 'none';

              const pane = map.getPanes().overlayPane;
              pane.appendChild(canvas);

              map.on('moveend zoom', () => this._draw());
              this._draw();
            },

            onRemove: function (map: any) {
              if (canvas.parentNode) {
                canvas.parentNode.removeChild(canvas);
              }
              map.off('moveend zoom', this._draw);
            },

            _draw: function () {
              const map = mapInstanceRef.current;
              const size = map.getSize();
              canvas.width = size.x;
              canvas.height = size.y;

              const ctx = canvas.getContext('2d');
              if (!ctx) return;

              ctx.clearRect(0, 0, size.x, size.y);

              // Draw heatmap cells
              deforestationData.forEach((point) => {
                const pixelPoint = map.latLngToContainerPoint([point.lat, point.lng]);
                const radius = 120; // Heat cell size

                // Create gradient
                const gradient = ctx.createRadialGradient(
                  pixelPoint.x, pixelPoint.y, 0,
                  pixelPoint.x, pixelPoint.y, radius
                );

                // Color based on deforestation index (higher = worse)
                const value = point.deforestationIndex;
                
                if (value >= 0.8) {
                  // Dark red for severe deforestation
                  gradient.addColorStop(0, `rgba(153, 27, 27, ${value})`);
                  gradient.addColorStop(0.4, `rgba(220, 38, 38, ${value * 0.7})`);
                  gradient.addColorStop(1, 'rgba(220, 38, 38, 0)');
                } else if (value >= 0.6) {
                  // Orange for moderate deforestation
                  gradient.addColorStop(0, `rgba(234, 88, 12, ${value})`);
                  gradient.addColorStop(0.4, `rgba(251, 146, 60, ${value * 0.7})`);
                  gradient.addColorStop(1, 'rgba(251, 146, 60, 0)');
                } else if (value >= 0.4) {
                  // Yellow for low deforestation
                  gradient.addColorStop(0, `rgba(234, 179, 8, ${value})`);
                  gradient.addColorStop(0.4, `rgba(250, 204, 21, ${value * 0.7})`);
                  gradient.addColorStop(1, 'rgba(250, 204, 21, 0)');
                } else {
                  // Green for minimal deforestation
                  gradient.addColorStop(0, `rgba(34, 197, 94, ${value + 0.3})`);
                  gradient.addColorStop(0.4, `rgba(74, 222, 128, ${(value + 0.3) * 0.7})`);
                  gradient.addColorStop(1, 'rgba(74, 222, 128, 0)');
                }

                ctx.fillStyle = gradient;
                ctx.fillRect(
                  pixelPoint.x - radius,
                  pixelPoint.y - radius,
                  radius * 2,
                  radius * 2
                );
              });

              // Apply blend mode
              ctx.globalCompositeOperation = 'source-over';
            },
          });

          const overlay = new CanvasOverlay();
          map.addLayer(overlay);

          // Add markers with labels
          deforestationData.forEach((point) => {
            const color = point.deforestationIndex >= 0.8 ? '#991b1b' :
                         point.deforestationIndex >= 0.6 ? '#ea580c' :
                         point.deforestationIndex >= 0.4 ? '#eab308' : '#22c55e';

            L.circleMarker([point.lat, point.lng], {
              radius: 8,
              fillColor: color,
              color: '#fff',
              weight: 2,
              opacity: 1,
              fillOpacity: 0.9
            })
              .bindPopup(`
                <div style="text-align: center; min-width: 150px;">
                  <strong style="font-size: 14px;">${point.name}</strong><br/>
                  <span style="color: ${color}; font-weight: bold; font-size: 16px;">
                    Deforestation Index: ${(point.deforestationIndex * 100).toFixed(0)}%
                  </span><br/>
                  <small style="color: #666;">
                    ${point.deforestationIndex >= 0.8 ? 'Critical - Severe deforestation' :
                      point.deforestationIndex >= 0.6 ? 'High - Significant forest loss' :
                      point.deforestationIndex >= 0.4 ? 'Moderate - Some forest decline' :
                      'Low - Forest health maintained'}
                  </small>
                </div>
              `)
              .addTo(map);
          });

          setIsLoading(false);
        }
      } catch (error) {
        console.error('Error initializing map:', error);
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

  const calculateStats = () => {
    const values = deforestationData.map(d => d.deforestationIndex);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    return { 
      avg: (avg * 100).toFixed(0), 
      max: (max * 100).toFixed(0), 
      min: (min * 100).toFixed(0),
      critical: values.filter(v => v >= 0.8).length,
      total: values.length
    };
  };

  const stats = calculateStats();

  return (
    <Card className="bg-white border-red-200">
      <CardHeader>
        <CardTitle className="text-red-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          India Deforestation Heatmap
        </CardTitle>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex gap-4 text-xs">
            <div className="bg-red-50 px-3 py-1 rounded border border-red-200">
              <span className="text-red-700">Avg Deforestation: </span>
              <span className="text-red-900 font-bold">{stats.avg}%</span>
            </div>
            <div className="bg-orange-50 px-3 py-1 rounded border border-orange-200">
              <span className="text-orange-700">Highest: </span>
              <span className="text-orange-900 font-bold">{stats.max}%</span>
            </div>
            <div className="bg-yellow-50 px-3 py-1 rounded border border-yellow-200">
              <span className="text-yellow-700">Lowest: </span>
              <span className="text-yellow-900 font-bold">{stats.min}%</span>
            </div>
            <div className="bg-red-100 px-3 py-1 rounded border border-red-300">
              <span className="text-red-700">Critical Zones: </span>
              <span className="text-red-900 font-bold">{stats.critical}/{stats.total}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
            <p className="text-gray-600">Loading India deforestation map...</p>
          </div>
        )}
        <div
          ref={mapContainerRef}
          style={{ height: '500px', width: '100%', zIndex: 0, position: 'relative' }}
          className="rounded-lg border-2 border-red-200 bg-gray-100"
        />

        {/* Heatmap Legend */}
        <div className="mt-4 p-4 bg-gradient-to-r from-green-50 via-yellow-50 via-orange-50 to-red-50 rounded-lg border-2 border-red-200">
          <p className="text-sm text-red-900 mb-3 font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Deforestation Index Heat Scale
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-16 h-8 rounded shadow-sm" style={{ 
                background: 'linear-gradient(to right, rgb(34, 197, 94), rgb(250, 204, 21), rgb(251, 146, 60), rgb(220, 38, 38), rgb(153, 27, 27))' 
              }}></div>
              <div className="flex-1 grid grid-cols-4 gap-2 text-xs font-semibold">
                <span className="text-green-700">Low</span>
                <span className="text-yellow-700">Moderate</span>
                <span className="text-orange-700">High</span>
                <span className="text-red-700">Critical</span>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-600 px-1">
              <span>0-40%</span>
              <span>40-60%</span>
              <span>60-80%</span>
              <span>80-100%</span>
            </div>
          </div>
          <div className="mt-4 p-3 bg-red-50 rounded border border-red-200">
            <p className="text-xs text-red-800 font-semibold">
              🔥 Heat intensity shows declining forest health and deforestation rate across Indian states
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Click on markers to see detailed information for each region
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default IndiaDeforestationHeatmap;
