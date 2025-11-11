import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Satellite, TrendingUp, TrendingDown } from "lucide-react";
import WorkingHeatmap from "./WorkingHeatmap";
import MinimalHeatmap from "./MinimalHeatmap";

const healthDistribution = [
  { name: 'Healthy', value: 87.7, color: '#16a34a' },
  { name: 'Unhealthy', value: 12.3, color: '#ea580c' },
];

const regionData = [
  { region: 'Nainital North', ndvi: 0.78, status: 'Healthy' },
  { region: 'Nainital South', ndvi: 0.52, status: 'Critical' },
  { region: 'Dehradun Valley', ndvi: 0.74, status: 'Healthy' },
  { region: 'Tehri Hills', ndvi: 0.68, status: 'Moderate' },
  { region: 'Haridwar East', ndvi: 0.71, status: 'Healthy' },
  { region: 'Pauri Forest', ndvi: 0.65, status: 'Moderate' },
];

export function AnalysisScreen() {
  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      'Healthy': 'bg-green-100 text-green-800 border-green-200',
      'Moderate': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Critical': 'bg-red-100 text-red-800 border-red-200',
    };
    return variants[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };


  return (
    <div className="min-h-screen bg-stone-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-green-900">Detailed Analysis</h1>
          <p className="text-green-700">Satellite Imagery & NDVI Assessment</p>
        </div>

        {/* Top Section - Maps */}
        <div className="grid lg:grid-cols-2 gap-6" style={{ position: 'relative', zIndex: 1 }}>
          <MinimalHeatmap />
          
          <WorkingHeatmap />
        </div>

        {/* Bottom Section - Charts and Table */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="bg-white border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900">Vegetation Health Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={healthDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {healthDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-900">Healthy Zones</span>
                  </div>
                  <span className="text-green-900">87.7%</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-orange-50 rounded">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-orange-600" />
                    <span className="text-sm text-orange-900">Unhealthy Zones</span>
                  </div>
                  <span className="text-orange-900">12.3%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 bg-white border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900">Regional NDVI Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-green-800">Region</TableHead>
                    <TableHead className="text-green-800">NDVI Score</TableHead>
                    <TableHead className="text-green-800">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {regionData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-green-900">{row.region}</TableCell>
                      <TableCell className="text-green-900">{row.ndvi.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(row.status)}>
                          {row.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
