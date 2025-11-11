import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Leaf, Satellite, BarChart3 } from "lucide-react";

interface LandingScreenProps {
  onStartAnalysis: () => void;
}

export function LandingScreen({ onStartAnalysis }: LandingScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-stone-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Leaf className="w-12 h-12 text-green-600" />
            <Satellite className="w-12 h-12 text-emerald-600" />
            <BarChart3 className="w-12 h-12 text-green-700" />
          </div>
          
          <h1 className="text-green-800">
            AI-Driven Forest Health and Biodiversity Monitoring System
          </h1>
          
          <p className="text-green-700 max-w-2xl mx-auto">
            Monitoring forest health using AI and satellite imagery to protect and preserve the biodiversity of Uttarakhand's precious ecosystems
          </p>
        </div>

        <Card className="p-8 bg-white/80 backdrop-blur-sm border-green-200 shadow-xl">
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <Satellite className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-green-900">Satellite Imagery Analysis</p>
                <p className="text-sm text-green-600">Real-time monitoring using advanced AI algorithms</p>
              </div>
              
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                  <Leaf className="w-8 h-8 text-emerald-600" />
                </div>
                <p className="text-emerald-900">NDVI Health Metrics</p>
                <p className="text-sm text-emerald-600">Vegetation health tracking and trend analysis</p>
              </div>
              
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <BarChart3 className="w-8 h-8 text-green-700" />
                </div>
                <p className="text-green-900">Biodiversity Insights</p>
                <p className="text-sm text-green-600">Data-driven conservation recommendations</p>
              </div>
            </div>

            <div className="flex justify-center pt-4">
              <Button 
                onClick={onStartAnalysis}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-6"
              >
                Start Analysis
              </Button>
            </div>
          </div>
        </Card>

        <div className="text-center text-sm text-green-700">
          <p>Women Institute of Technology, Dehradun</p>
          <p className="text-green-600 mt-1">Empowering Forest Conservation with AI</p>
        </div>
      </div>
    </div>
  );
}
