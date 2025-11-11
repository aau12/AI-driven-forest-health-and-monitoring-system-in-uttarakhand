import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { MapPin, Activity, AlertTriangle, RefreshCw } from "lucide-react";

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
  onDistrictSelect?: (district: DistrictData | null) => void;
}

export function SimpleUttarakhandMap({ onDistrictSelect }: UttarakhandMapProps) {
  const [districts, setDistricts] = useState<DistrictData[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Fallback static data in case API fails
  const fallbackDistricts: DistrictData[] = [
    { district: 'Nainital', alerts: 2, avgNDVI: 0.65, health_status: 'Good', coordinates: { lat: 29.39, lng: 79.45 } },
    { district: 'Dehradun', alerts: 1, avgNDVI: 0.71, health_status: 'Good', coordinates: { lat: 30.32, lng: 78.03 } },
    { district: 'Tehri', alerts: 3, avgNDVI: 0.58, health_status: 'Moderate', coordinates: { lat: 30.39, lng: 78.48 } },
    { district: 'Almora', alerts: 1, avgNDVI: 0.72, health_status: 'Good', coordinates: { lat: 29.60, lng: 79.66 } },
    { district: 'Pauri', alerts: 0, avgNDVI: 0.74, health_status: 'Excellent', coordinates: { lat: 30.15, lng: 78.78 } },
    { district: 'Haridwar', alerts: 2, avgNDVI: 0.70, health_status: 'Good', coordinates: { lat: 29.95, lng: 78.16 } },
    { district: 'Chamoli', alerts: 1, avgNDVI: 0.68, health_status: 'Good', coordinates: { lat: 30.41, lng: 79.32 } },
  ];

  const fetchDistrictData = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/district-summary', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setDistricts(data);
        setLastUpdated(new Date());
      } else {
        throw new Error('API response not ok');
      }
    } catch (error) {
      console.log('Using fallback data due to API error:', error);
      setDistricts(fallbackDistricts);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistrictData();
    const interval = setInterval(fetchDistrictData, 15000); // Every 15 seconds for live updates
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
    if (onDistrictSelect) {
      onDistrictSelect(district);
    }
  };

  return (
    <Card className="bg-white border-green-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-green-900 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Uttarakhand Forest Health Overview
            <Badge className="bg-blue-100 text-blue-800">
              <Activity className="w-3 h-3 mr-1" />
              Live Data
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
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Visual Map Representation */}
          <div className="space-y-4">
            <h4 className="font-medium text-green-900">District Health Map</h4>
            <div className="grid grid-cols-2 gap-3">
              {districts.map((district) => (
                <div
                  key={district.district}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedDistrict === district.district
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-200 hover:border-green-300 hover:bg-green-50'
                  }`}
                  onClick={() => handleDistrictClick(district)}
                  style={{
                    backgroundColor: selectedDistrict === district.district 
                      ? `${getHealthColor(district.health_status)}20` 
                      : undefined
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm text-gray-900">
                      {district.district}
                    </span>
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: getHealthColor(district.health_status) }}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-gray-600">
                      NDVI: <span className="font-medium">{district.avgNDVI.toFixed(3)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge className={getHealthBadgeClass(district.health_status)} size="sm">
                        {district.health_status}
                      </Badge>
                      {district.alerts > 0 && (
                        <div className="flex items-center gap-1 text-xs text-orange-600">
                          <AlertTriangle className="w-3 h-3" />
                          {district.alerts}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* District Details */}
          <div className="space-y-4">
            <h4 className="font-medium text-green-900">District Details</h4>
            {selectedDistrict ? (
              (() => {
                const district = districts.find(d => d.district === selectedDistrict);
                if (!district) return <div>District not found</div>;
                
                return (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: getHealthColor(district.health_status) }}
                      />
                      <span className="font-semibold text-green-900 text-lg">
                        {district.district}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Health Status:</span>
                        <div className="mt-1">
                          <Badge className={getHealthBadgeClass(district.health_status)}>
                            {district.health_status}
                          </Badge>
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">NDVI Value:</span>
                        <div className="mt-1 font-medium text-green-900">
                          {district.avgNDVI.toFixed(3)}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Active Alerts:</span>
                        <div className="mt-1 font-medium text-orange-900">
                          {district.alerts} alerts
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Coordinates:</span>
                        <div className="mt-1 font-medium text-gray-700 text-xs">
                          {district.coordinates.lat.toFixed(2)}°N, {district.coordinates.lng.toFixed(2)}°E
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-green-300">
                      <span className="text-xs text-green-700">
                        Click other districts to compare their forest health status
                      </span>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="p-4 border border-gray-200 rounded-lg text-center text-gray-500">
                <MapPin className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p>Click on any district above to view detailed information</p>
              </div>
            )}
            
            {/* Summary Stats */}
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h5 className="font-medium text-gray-900 mb-2">Summary Statistics</h5>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Districts:</span>
                  <div className="font-medium text-gray-900">{districts.length}</div>
                </div>
                <div>
                  <span className="text-gray-600">Total Alerts:</span>
                  <div className="font-medium text-orange-900">
                    {districts.reduce((sum, d) => sum + d.alerts, 0)}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600">Avg NDVI:</span>
                  <div className="font-medium text-green-900">
                    {(districts.reduce((sum, d) => sum + d.avgNDVI, 0) / districts.length).toFixed(3)}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600">Healthy Districts:</span>
                  <div className="font-medium text-green-900">
                    {districts.filter(d => d.health_status === 'Good' || d.health_status === 'Excellent').length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
