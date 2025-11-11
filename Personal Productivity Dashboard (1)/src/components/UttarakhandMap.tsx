import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { MapPin, Activity, AlertTriangle, TrendingUp, RefreshCw } from "lucide-react";

interface DistrictData {
  district: string;
  alerts: number;
  avgNDVI: number;
  health_status: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

interface UttarakhandMapProps {
  onDistrictClick?: (district: DistrictData) => void;
}

export function UttarakhandMap({ onDistrictClick }: UttarakhandMapProps) {
  const [districts, setDistricts] = useState<DistrictData[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchDistrictData = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/district-summary');
      if (!response.ok) throw new Error('Failed to fetch district data');
      const data = await response.json();
      setDistricts(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching district data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistrictData();
    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchDistrictData, 60000);
    return () => clearInterval(interval);
  }, []);

  const getHealthColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'excellent': return '#22c55e';
      case 'good': return '#84cc16';
      case 'moderate': return '#f59e0b';
      case 'poor': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getHealthBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'excellent': return 'bg-green-100 text-green-800';
      case 'good': return 'bg-lime-100 text-lime-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDistrictClick = (district: DistrictData) => {
    setSelectedDistrict(district.district);
    if (onDistrictClick) {
      onDistrictClick(district);
    }
  };

  // SVG Map of Uttarakhand with approximate district boundaries
  const UttarakhandSVG = () => (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Background */}
      <rect width="400" height="300" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1"/>
      
      {/* District regions (simplified polygons) */}
      {districts.map((district, index) => {
        const isSelected = selectedDistrict === district.district;
        const color = getHealthColor(district.health_status);
        
        // Simplified district shapes based on approximate positions
        const districtPaths = {
          'Dehradun': 'M50,150 L120,140 L130,180 L80,190 Z',
          'Haridwar': 'M50,190 L80,190 L90,220 L40,230 Z',
          'Nainital': 'M130,180 L180,170 L190,200 L140,210 Z',
          'Almora': 'M190,200 L240,190 L250,220 L200,230 Z',
          'Pauri': 'M120,140 L170,130 L180,170 L130,180 Z',
          'Tehri': 'M170,130 L220,120 L230,160 L180,170 Z',
          'Chamoli': 'M220,120 L300,100 L320,150 L240,190 Z'
        };

        return (
          <g key={district.district}>
            <path
              d={districtPaths[district.district as keyof typeof districtPaths] || 'M0,0'}
              fill={color}
              fillOpacity={isSelected ? 0.8 : 0.6}
              stroke={isSelected ? '#1f2937' : '#374151'}
              strokeWidth={isSelected ? 2 : 1}
              className="cursor-pointer transition-all duration-200 hover:fill-opacity-80"
              onClick={() => handleDistrictClick(district)}
            />
            
            {/* District label */}
            <text
              x={district.coordinates.lng * 4 - 250} // Approximate positioning
              y={300 - district.coordinates.lat * 8 + 60}
              className="text-xs font-medium fill-gray-700 pointer-events-none"
              textAnchor="middle"
            >
              {district.district}
            </text>
            
            {/* Health indicator dot */}
            <circle
              cx={district.coordinates.lng * 4 - 250}
              cy={300 - district.coordinates.lat * 8 + 50}
              r="4"
              fill={color}
              stroke="white"
              strokeWidth="1"
              className="cursor-pointer"
              onClick={() => handleDistrictClick(district)}
            />
          </g>
        );
      })}
      
      {/* Legend */}
      <g transform="translate(20, 20)">
        <rect width="120" height="80" fill="white" fillOpacity="0.9" stroke="#e2e8f0" rx="4"/>
        <text x="10" y="15" className="text-xs font-semibold fill-gray-700">Health Status</text>
        <circle cx="15" cy="25" r="3" fill="#22c55e"/>
        <text x="25" y="29" className="text-xs fill-gray-600">Excellent</text>
        <circle cx="15" cy="35" r="3" fill="#84cc16"/>
        <text x="25" y="39" className="text-xs fill-gray-600">Good</text>
        <circle cx="15" cy="45" r="3" fill="#f59e0b"/>
        <text x="25" y="49" className="text-xs fill-gray-600">Moderate</text>
        <circle cx="15" cy="55" r="3" fill="#ef4444"/>
        <text x="25" y="59" className="text-xs fill-gray-600">Poor</text>
      </g>
    </svg>
  );

  return (
    <Card className="bg-white border-green-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-green-900 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Uttarakhand Forest Health Map
            <Badge className="bg-blue-100 text-blue-800">
              <Activity className="w-3 h-3 mr-1" />
              Real-time
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-gray-500">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <Button 
              onClick={fetchDistrictData} 
              disabled={loading}
              size="sm"
              variant="outline"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="aspect-[4/3] border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
              <UttarakhandSVG />
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Click on any district to view detailed forest health report
            </p>
          </div>
          
          {/* District List */}
          <div className="space-y-2">
            <h4 className="font-medium text-green-900 mb-3">District Overview</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {districts.map((district) => (
                <div
                  key={district.district}
                  className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedDistrict === district.district
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300 hover:bg-green-50'
                  }`}
                  onClick={() => handleDistrictClick(district)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-900">
                      {district.district}
                    </span>
                    <Badge className={getHealthBadgeClass(district.health_status)}>
                      {district.health_status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>NDVI: {district.avgNDVI.toFixed(3)}</span>
                    <span className="flex items-center gap-1">
                      {district.alerts > 0 && (
                        <>
                          <AlertTriangle className="w-3 h-3 text-orange-500" />
                          {district.alerts} alerts
                        </>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Selected District Info */}
        {selectedDistrict && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="font-medium text-green-900">
                {selectedDistrict} - Detailed Information
              </span>
            </div>
            {(() => {
              const district = districts.find(d => d.district === selectedDistrict);
              if (!district) return null;
              
              return (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Health Status:</span>
                    <span className="ml-2 font-medium">{district.health_status}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">NDVI Value:</span>
                    <span className="ml-2 font-medium">{district.avgNDVI.toFixed(3)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Active Alerts:</span>
                    <span className="ml-2 font-medium">{district.alerts}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Coordinates:</span>
                    <span className="ml-2 font-medium text-xs">
                      {district.coordinates.lat.toFixed(2)}, {district.coordinates.lng.toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
