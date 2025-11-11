import React, { useState } from 'react';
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

const SimpleHeatmapMap: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState('2020');

  const datasets: Record<string, HeatmapPoint[]> = {
    '2020': heatmap2020,
    '2022': heatmap2022,
    '2024': heatmap2024,
    '2025': heatmap2025,
  };

  const getYearStats = (year: string) => {
    const data = datasets[year];
    if (!data || data.length === 0) return { avg: '0', max: '0', min: '0' };
    
    const values = data.map(point => point.value);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    
    return { avg: avg.toFixed(2), max: max.toFixed(2), min: min.toFixed(2) };
  };

  const stats = getYearStats(selectedYear);
  const currentData = datasets[selectedYear];

  return (
    <Card className="bg-white border-green-200">
      <CardHeader>
        <CardTitle className="text-green-900 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Forest Health Data - Uttarakhand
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
        {/* Data Points Display */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {currentData.map((point, index) => {
              const healthColor = point.value > 0.7 ? 'bg-green-100 border-green-300' : 
                                 point.value > 0.4 ? 'bg-yellow-100 border-yellow-300' : 
                                 'bg-red-100 border-red-300';
              const healthStatus = point.value > 0.7 ? 'Healthy' : 
                                  point.value > 0.4 ? 'Moderate' : 
                                  'Critical';
              const textColor = point.value > 0.7 ? 'text-green-900' : 
                               point.value > 0.4 ? 'text-yellow-900' : 
                               'text-red-900';
              
              return (
                <div key={index} className={`p-4 rounded-lg border-2 ${healthColor}`}>
                  <div className="flex justify-between items-start mb-2">
                    <div className={`text-sm font-medium ${textColor}`}>Location {index + 1}</div>
                    <div className={`text-xs px-2 py-1 rounded ${healthColor} ${textColor} font-semibold`}>
                      {healthStatus}
                    </div>
                  </div>
                  <div className="space-y-1 text-xs text-gray-700">
                    <div>Lat: {point.lat.toFixed(4)}</div>
                    <div>Lng: {point.lng.toFixed(4)}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-gray-600">Health Index:</span>
                      <span className={`font-bold text-lg ${textColor}`}>{point.value.toFixed(2)}</span>
                    </div>
                  </div>
                  {/* Visual indicator bar */}
                  <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${point.value > 0.7 ? 'bg-green-500' : point.value > 0.4 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${point.value * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Legend */}
        <div className="mt-6 p-3 bg-green-50 rounded-lg">
          <p className="text-xs text-green-900 mb-2 font-medium">Health Index Scale</p>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-3 bg-red-500 rounded-sm"></div>
              <span className="text-xs text-green-900">0.0 - 0.3 (Critical)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-3 bg-yellow-500 rounded-sm"></div>
              <span className="text-xs text-green-900">0.3 - 0.6 (Moderate)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-3 bg-green-500 rounded-sm"></div>
              <span className="text-xs text-green-900">0.6 - 1.0 (Healthy)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SimpleHeatmapMap;
