import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from "recharts";
import { Brain, Download, RefreshCw, TrendingUp, Activity, AlertCircle } from "lucide-react";

interface LSTMData {
  columns: string[];
  data: Array<{
    Actual_Health: number;
    Pred_Health: number;
    Actual_Degradation: number;
    Pred_Degradation: number;
  }>;
  summary: {
    total_records: number;
    avg_values: Record<string, number>;
  };
}

interface LSTMAnalysis {
  current_prediction: {
    density: number;
    density_percent: number;
    status: string;
    timestamp: number;
  };
  model_info: {
    model_loaded: boolean;
    sequence_length: number;
    features_used: number;
  };
  report_available: {
    image: boolean;
    excel: boolean;
    notebook: boolean;
  };
}

export function LSTMReportModal() {
  const [lstmData, setLstmData] = useState<LSTMData | null>(null);
  const [lstmAnalysis, setLstmAnalysis] = useState<LSTMAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchLSTMData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch LSTM report data
      const dataResponse = await fetch('http://localhost:5000/api/lstm-report-data');
      if (!dataResponse.ok) throw new Error('Failed to fetch LSTM data');
      const data = await dataResponse.json();
      setLstmData(data);

      // Fetch LSTM analysis
      const analysisResponse = await fetch('http://localhost:5000/api/lstm-analysis');
      if (!analysisResponse.ok) throw new Error('Failed to fetch LSTM analysis');
      const analysis = await analysisResponse.json();
      setLstmAnalysis(analysis);

      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLSTMData();
    const interval = setInterval(fetchLSTMData, 8000); // Refresh every 8 seconds for live updates
    return () => clearInterval(interval);
  }, []);

  const getScatterData = () => {
    if (!lstmData) return [];
    return lstmData.data.slice(0, 20).map((item, index) => ({
      actual: item.Actual_Health,
      predicted: item.Pred_Health,
      index: index + 1,
    }));
  };

  const getDegradationData = () => {
    if (!lstmData) return [];
    return lstmData.data.slice(0, 15).map((item, index) => ({
      sample: index + 1,
      actual: item.Actual_Degradation,
      predicted: item.Pred_Degradation,
    }));
  };

  const calculateAccuracy = () => {
    if (!lstmData) return 0;
    const samples = lstmData.data.slice(0, 10);
    const totalError = samples.reduce((sum, item) => {
      return sum + Math.abs(item.Actual_Health - item.Pred_Health);
    }, 0);
    const avgError = totalError / samples.length;
    return Math.max(0, 100 - (avgError * 100));
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div>
          <Button 
            variant="outline" 
            className="w-full justify-start text-green-800 border-green-200 hover:bg-green-50"
          >
            <Brain className="w-4 h-4 mr-2" />
            LSTM Forest Health Report
            <Badge className="ml-auto bg-blue-100 text-blue-800">Real-time</Badge>
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-900">
            <Brain className="w-5 h-5" />
            LSTM Forest Health Analysis Report
            {lastUpdated && (
              <Badge variant="outline" className="ml-auto">
                Updated: {lastUpdated.toLocaleTimeString()}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button 
                onClick={fetchLSTMData} 
                disabled={loading}
                size="sm"
                variant="outline"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh Data
              </Button>
              <Button size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
            {lstmAnalysis?.model_info.model_loaded && (
              <Badge className="bg-green-100 text-green-800">
                <Activity className="w-3 h-3 mr-1" />
                Model Active
              </Badge>
            )}
          </div>

          {error && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle className="w-4 h-4" />
                  <span>Error: {error}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Summary Cards */}
          {lstmAnalysis && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-blue-700">Current Prediction</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-900">
                    {lstmAnalysis.current_prediction.density_percent.toFixed(1)}%
                  </div>
                  <div className="text-sm text-blue-600">
                    Forest Health: {lstmAnalysis.current_prediction.status}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-green-700">Model Accuracy</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-900">
                    {calculateAccuracy().toFixed(1)}%
                  </div>
                  <div className="text-sm text-green-600">Prediction Accuracy</div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-purple-700">Data Points</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-900">
                    {lstmData?.summary.total_records || 0}
                  </div>
                  <div className="text-sm text-purple-600">Training Samples</div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-orange-700">Features Used</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-900">
                    {lstmAnalysis.model_info.features_used}
                  </div>
                  <div className="text-sm text-orange-600">Input Features</div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Prediction Accuracy Scatter Plot */}
            <Card className="bg-white border-green-200">
              <CardHeader>
                <CardTitle className="text-green-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Prediction vs Actual (Forest Health)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart data={getScatterData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" />
                    <XAxis 
                      dataKey="actual" 
                      stroke="#374151" 
                      name="Actual Health"
                      label={{ value: 'Actual Health', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis 
                      dataKey="predicted" 
                      stroke="#374151" 
                      name="Predicted Health"
                      label={{ value: 'Predicted Health', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip 
                      formatter={(value, name) => [value, name === 'predicted' ? 'Predicted' : 'Actual']}
                    />
                    <Scatter dataKey="predicted" fill="#16a34a" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Degradation Trends */}
            <Card className="bg-white border-green-200">
              <CardHeader>
                <CardTitle className="text-green-900">Degradation Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getDegradationData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" />
                    <XAxis dataKey="sample" stroke="#374151" />
                    <YAxis stroke="#374151" />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="#dc2626" 
                      strokeWidth={2} 
                      name="Actual Degradation" 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#2563eb" 
                      strokeWidth={2} 
                      strokeDasharray="5 5"
                      name="Predicted Degradation" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* LSTM Report Image */}
          <Card className="bg-white border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900">LSTM Model Visualization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <img 
                  src="http://localhost:5000/api/lstm-report-image" 
                  alt="LSTM Forest Report Visualization"
                  className="max-w-full h-auto mx-auto border border-gray-200 rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const errorDiv = target.nextElementSibling as HTMLElement;
                    if (errorDiv) errorDiv.style.display = 'block';
                  }}
                />
                <div 
                  className="text-gray-500 p-8 border border-gray-200 rounded-lg bg-gray-50" 
                  style={{ display: 'none' }}
                >
                  📊 LSTM visualization image not available
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Table Preview */}
          {lstmData && (
            <Card className="bg-white border-green-200">
              <CardHeader>
                <CardTitle className="text-green-900">Recent Predictions (Sample)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-green-200">
                        <th className="text-left p-2 text-green-700">Sample</th>
                        <th className="text-left p-2 text-green-700">Actual Health</th>
                        <th className="text-left p-2 text-green-700">Predicted Health</th>
                        <th className="text-left p-2 text-green-700">Actual Degradation</th>
                        <th className="text-left p-2 text-green-700">Predicted Degradation</th>
                        <th className="text-left p-2 text-green-700">Accuracy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lstmData.data.slice(0, 8).map((row, index) => {
                        const accuracy = Math.max(0, 100 - Math.abs(row.Actual_Health - row.Pred_Health) * 100);
                        return (
                          <tr key={index} className="border-b border-gray-100 hover:bg-green-50">
                            <td className="p-2">{index + 1}</td>
                            <td className="p-2">{row.Actual_Health.toFixed(3)}</td>
                            <td className="p-2">{row.Pred_Health.toFixed(3)}</td>
                            <td className="p-2">{row.Actual_Degradation.toFixed(3)}</td>
                            <td className="p-2">{row.Pred_Degradation.toFixed(3)}</td>
                            <td className="p-2">
                              <Badge 
                                className={
                                  accuracy > 80 ? 'bg-green-100 text-green-800' :
                                  accuracy > 60 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }
                              >
                                {accuracy.toFixed(1)}%
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
