import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { LandingScreen } from "./components/LandingScreen";
import { DashboardScreen } from "./components/DashboardScreen";
import { AnalysisScreen } from "./components/AnalysisScreen";
import { AlertsScreen } from "./components/AlertsScreen";
import { AboutScreen } from "./components/AboutScreen";
import { LayoutDashboard, LineChart, FileText, Info, Leaf } from "lucide-react";

export default function App() {
  const [showLanding, setShowLanding] = useState(true);

  if (showLanding) {
    return <LandingScreen onStartAnalysis={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-emerald-700 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Leaf className="w-8 h-8" />
              <div>
                <h1 className="text-xl text-white">Forest Health Monitoring</h1>
                <p className="text-sm text-green-100">Uttarakhand AI System</p>
              </div>
            </div>
            <button
              onClick={() => setShowLanding(true)}
              className="text-sm text-white hover:text-green-100 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with Tabs */}
      <Tabs defaultValue="dashboard" className="w-full">
        <div className="bg-white border-b border-green-200 sticky top-[88px] z-40">
          <div className="max-w-7xl mx-auto px-6">
            <TabsList className="w-full justify-start bg-transparent h-auto p-0 border-b-0">
              <TabsTrigger
                value="dashboard"
                className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-green-600 rounded-none data-[state=active]:bg-transparent data-[state=active]:text-green-900 text-green-700 px-4 py-3"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger
                value="analysis"
                className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-green-600 rounded-none data-[state=active]:bg-transparent data-[state=active]:text-green-900 text-green-700 px-4 py-3"
              >
                <LineChart className="w-4 h-4" />
                Detailed Analysis
              </TabsTrigger>
              <TabsTrigger
                value="reports"
                className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-green-600 rounded-none data-[state=active]:bg-transparent data-[state=active]:text-green-900 text-green-700 px-4 py-3"
              >
                <FileText className="w-4 h-4" />
                Reports
              </TabsTrigger>
              <TabsTrigger
                value="about"
                className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-green-600 rounded-none data-[state=active]:bg-transparent data-[state=active]:text-green-900 text-green-700 px-4 py-3"
              >
                <Info className="w-4 h-4" />
                About
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="dashboard" className="m-0">
          <DashboardScreen />
        </TabsContent>

        <TabsContent value="analysis" className="m-0">
          <AnalysisScreen />
        </TabsContent>

        <TabsContent value="reports" className="m-0">
          <AlertsScreen />
        </TabsContent>

        <TabsContent value="about" className="m-0">
          <AboutScreen />
        </TabsContent>
      </Tabs>
    </div>
  );
}
