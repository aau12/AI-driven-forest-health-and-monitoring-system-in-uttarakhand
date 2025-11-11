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

const WorkingHeatmap: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  useEffect(() => {
    // Dynamically import Leaflet to avoid SSR issues
    const initMap = async () => {
      if (!mapContainerRef.current) return;
      
      try {
        const L = await import('leaflet');

        // Only create map once
        if (!mapInstanceRef.current) {
          const map = L.map(mapContainerRef.current).setView([30.0668, 79.0193], 8);
          
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(map);

          mapInstanceRef.current = map;

          // No markers - clean map only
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

  // Clean map - no markers or stats needed

  return (
    <Card className="bg-white border-green-300" style={{ position: 'relative', zIndex: 1 }}>
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Uttarakhand Reference Map
        </CardTitle>
        <p className="text-sm text-gray-600 mt-2">Geographic overview of the Uttarakhand region</p>
      </CardHeader>
      <CardContent>
        <div
          ref={mapContainerRef}
          style={{ height: '400px', width: '100%', borderRadius: '0.5rem', position: 'relative' }}
          className="border-2 border-green-300"
        />
      </CardContent>
    </Card>
  );
};

export default WorkingHeatmap;
