import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Leaf, Users, Award, GraduationCap, Lightbulb, Target } from "lucide-react";

const teamMembers = [
  { name: "Tanisha Pant" },
  { name: "Nisha Bisht" },
  { name: "Kriti V. Tandon" },
  { name: "Aayushi Upadhyay" },
  { name: "Riya Joshi" },
];

const features = [
  {
    icon: Leaf,
    title: "NDVI Analysis",
    description: "Advanced vegetation health monitoring using Normalized Difference Vegetation Index",
  },
  {
    icon: Target,
    title: "Real-time Alerts",
    description: "Instant notifications for critical deforestation and biodiversity threats",
  },
  {
    icon: Lightbulb,
    title: "AI-Powered Insights",
    description: "Machine learning algorithms for predictive forest health analysis",
  },
];

export function AboutScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-stone-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Leaf className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-green-900">About Our Project</h1>
          <p className="text-green-700 max-w-3xl mx-auto">
            Empowering Forest Conservation with AI
          </p>
        </div>

        {/* Project Overview */}
        <Card className="bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="text-green-900 text-center">AI-Driven Forest Health & Biodiversity Monitoring System</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-green-800 text-center">
              Our innovative system leverages artificial intelligence and satellite imagery to monitor and protect the precious forest ecosystems of Uttarakhand. By analyzing real-time data and detecting early signs of deforestation and biodiversity loss, we empower conservationists and policymakers to take timely action.
            </p>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 pt-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="text-center space-y-3">
                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                      <Icon className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-green-900">{feature.title}</h3>
                    <p className="text-sm text-green-700">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Team Section */}
        <Card className="bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="text-green-900 flex items-center justify-center gap-2">
              <Users className="w-6 h-6" />
              Our Team
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamMembers.map((member, index) => (
                <Card key={index} className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                  <CardContent className="pt-6 text-center">
                    <div className="w-16 h-16 rounded-full bg-green-200 flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl text-green-800">{member.name.charAt(0)}</span>
                    </div>
                    <p className="text-green-900">{member.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Institution & Recognition */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900 flex items-center gap-2">
                <GraduationCap className="w-6 h-6" />
                Institution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-green-900">Women Institute of Technology</p>
              <p className="text-green-700">Dehradun, Uttarakhand</p>
              <p className="text-sm text-green-600 pt-2">
                Committed to empowering women in technology and driving innovation for sustainable development and environmental conservation.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900 flex items-center gap-2">
                <Award className="w-6 h-6" />
                Hackathon Project
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-green-900">Environmental Conservation Challenge</p>
              <p className="text-green-700">October 2025</p>
              <p className="text-sm text-green-600 pt-2">
                Developed as part of a hackathon focused on leveraging technology to address climate change and protect our natural ecosystems.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Mission Statement */}
        <Card className="bg-gradient-to-br from-green-600 to-emerald-700 text-white border-0">
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            <Leaf className="w-12 h-12 mx-auto opacity-90" />
            <h2 className="text-white">Our Mission</h2>
            <p className="max-w-2xl mx-auto opacity-90">
              To harness the power of artificial intelligence and satellite technology in protecting Uttarakhand's forests, preserving biodiversity, and ensuring a sustainable future for generations to come.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                Sustainability
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                Conservation
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                Technology
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                Innovation
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Technology Stack */}
        <Card className="bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="text-green-900 text-center">Technology Stack</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Badge variant="outline" className="text-green-800 border-green-300">Satellite Imagery API</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">Machine Learning</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">NDVI Analysis</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">React & TypeScript</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">Data Visualization</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">Geospatial Analysis</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">Real-time Monitoring</Badge>
              <Badge variant="outline" className="text-green-800 border-green-300">Cloud Computing</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
