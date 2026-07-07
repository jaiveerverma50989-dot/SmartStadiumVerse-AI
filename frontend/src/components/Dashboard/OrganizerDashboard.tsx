"use client";

import React, { useState, useEffect } from "react";
import { 
  BarChart2, Zap, ShieldAlert, Sparkles, RefreshCw, Users, Database, Globe 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";

interface SustainabilityMetrics {
  electricity_kw: number;
  water_liters: number;
  waste_kg: number;
  carbon_emissions_kg: number;
  plastic_saved_kg: number;
}

interface OperationalAlert {
  title: string;
  description: string;
  priority: string;
  target_role: string;
}

export const OrganizerDashboard: React.FC<{ currentTab: string }> = ({ currentTab }) => {
  const [metrics, setMetrics] = useState<SustainabilityMetrics | null>(null);
  const [operationsAlerts, setOperationsAlerts] = useState<OperationalAlert[]>([]);
  const [sustainabilityScore, setSustainabilityScore] = useState(82);
  const [loading, setLoading] = useState(false);

  // Recharts simulation data
  const [chartData, setChartData] = useState<Array<{ name: string; power: number; water: number }>>([]);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const metricsRes = await fetch(`${apiHost}/api/v1/sustainability/metrics`);
      
      if (metricsRes.ok) {
        const metData = await metricsRes.json();
        setMetrics(metData);
        
        // Populate chart buffer
        setChartData((prev) => {
          const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const newPoint = { name: timestamp, power: metData.electricity_kw, water: metData.water_liters };
          const buffered = [...prev, newPoint];
          if (buffered.length > 8) buffered.shift();
          return buffered;
        });
      }

      // Fetch operational alerts
      const crowdRes = await fetch(`${apiHost}/api/v1/crowd/status`);
      if (crowdRes.ok) {
        const crowdData = await crowdRes.json();
        
        // Feed into simulated operational recommendations
        const opsRecommendationsRes = await fetch(`${apiHost}/api/v1/sustainability/audit`);
        if (opsRecommendationsRes.ok) {
          const auditData = await opsRecommendationsRes.json();
          setSustainabilityScore(auditData.score || 82);
        }

        // Mock operational summaries
        const items = [
          {
            title: "Gate A Congestion Mitigation",
            description: "Gate A wait times have reached 25 mins. Broadcast navigation warnings redirecting transit arrivals to Gate C.",
            priority: "high",
            target_role: "organizer"
          },
          {
            title: "Dim Non-Essential Lighting",
            description: "Reduce electricity load by 15%. Dim back-of-house parking corridors and corporate suites during peak hours.",
            priority: "medium",
            target_role: "admin"
          }
        ];
        setOperationsAlerts(items);
      }
    } catch (err) {
      console.warn("Backend metrics failed. Simulating locally.");
      const mockMet = {
        electricity_kw: 4850 + Math.floor(Math.random() * 100) - 50,
        water_liters: 12400 + Math.floor(Math.random() * 200) - 100,
        waste_kg: 3420,
        carbon_emissions_kg: 1560,
        plastic_saved_kg: 513
      };
      setMetrics(mockMet);
      
      setChartData((prev) => {
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newPoint = { name: timestamp, power: mockMet.electricity_kw, water: mockMet.water_liters };
        const buffered = [...prev, newPoint];
        if (buffered.length > 8) buffered.shift();
        return buffered;
      });

      setOperationsAlerts([
        {
          title: "Gate A Congestion Mitigation",
          description: "Gate A wait times have reached 25 mins. Broadcast navigation warnings redirecting transit arrivals to Gate C.",
          priority: "high",
          target_role: "organizer"
        },
        {
          title: "Dim Non-Essential Lighting",
          description: "Reduce electricity load by 15%. Dim back-of-house parking corridors and corporate suites during peak hours.",
          priority: "medium",
          target_role: "admin"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Poll metrics every 6 seconds to keep charts moving
  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Live Power Load</span>
          <div className="flex items-baseline space-x-1.5 mt-2">
            <span className="text-xl sm:text-2xl font-black text-foreground">
              {metrics ? `${metrics.electricity_kw} kW` : "---"}
            </span>
          </div>
          <Zap className="w-8 h-8 text-amber-500 opacity-15 absolute right-3 bottom-3" />
        </div>

        <div className="bg-card border border-border p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Water Consumption</span>
          <div className="flex items-baseline space-x-1.5 mt-2">
            <span className="text-xl sm:text-2xl font-black text-foreground">
              {metrics ? `${metrics.water_liters} L` : "---"}
            </span>
          </div>
          <Database className="w-8 h-8 text-blue-500 opacity-15 absolute right-3 bottom-3" />
        </div>

        <div className="bg-card border border-border p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Waste Sorted</span>
          <div className="flex items-baseline space-x-1.5 mt-2">
            <span className="text-xl sm:text-2xl font-black text-foreground">
              {metrics ? `${metrics.waste_kg} kg` : "---"}
            </span>
          </div>
          <BarChart2 className="w-8 h-8 text-emerald-500 opacity-15 absolute right-3 bottom-3" />
        </div>

        <div className="bg-card border border-border p-4 rounded-2xl shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Carbon Emissions</span>
          <div className="flex items-baseline space-x-1.5 mt-2">
            <span className="text-xl sm:text-2xl font-black text-foreground">
              {metrics ? `${metrics.carbon_emissions_kg} kg` : "---"}
            </span>
          </div>
          <Globe className="w-8 h-8 text-secondary opacity-15 absolute right-3 bottom-3" />
        </div>
      </div>

      {/* Main content grid */}
      {currentTab === "dashboard" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recharts chart visualization */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm lg:col-span-2 space-y-4 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Stadium Operations Telemetry</h3>
                <span className="text-[10px] text-muted-foreground">Electricity & water grid live status</span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded uppercase flex items-center space-x-1 animate-pulse">
                <span>Live Feed</span>
              </span>
            </div>
            
            <div className="h-64 w-full">
              {chartData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground italic">Buffering telemetry sensors...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#d4af37" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                    <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} />
                    <Tooltip contentStyle={{ background: "#0b221b", color: "#ffffff", border: "none", borderRadius: "8px", fontSize: "11px" }} />
                    <Area type="monotone" dataKey="power" name="Power (kW)" stroke="#d4af37" fillOpacity={1} fill="url(#colorPower)" />
                    <Area type="monotone" dataKey="water" name="Water (L)" stroke="#3b82f6" fillOpacity={1} fill="url(#colorWater)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* AI recommendations feed */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-foreground uppercase tracking-wider flex items-center space-x-2">
              <Sparkles className="w-4.5 h-4.5 text-secondary animate-pulse" />
              <span>AI Operations Companion</span>
            </h3>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {operationsAlerts.length === 0 ? (
                <div className="text-xs text-muted-foreground italic text-center py-10">Running operations analytics...</div>
              ) : (
                operationsAlerts.map((alert, i) => (
                  <div key={i} className="border border-border p-3.5 rounded-xl space-y-2 bg-muted/20">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-black text-foreground leading-tight">{alert.title}</h4>
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                        alert.priority === "high" ? "bg-red-500/25 text-red-500" : "bg-amber-500/25 text-amber-500"
                      }`}>
                        {alert.priority}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">{alert.description}</p>
                    <div className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider flex items-center">
                      <span>Action Target: {alert.target_role}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sustainability audit tab */}
      {currentTab === "sustainability" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Score card */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center space-y-4">
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Sustainability Score</span>
            <div className="w-32 h-32 rounded-full border-8 border-secondary/20 border-t-secondary flex items-center justify-center animate-spin [animation-duration:12s] relative">
              <div className="absolute inset-2 bg-card rounded-full flex flex-col items-center justify-center font-bold animate-none">
                <span className="text-3xl font-black">{sustainabilityScore}</span>
                <span className="text-[9px] text-muted-foreground uppercase">Excellent</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              StadiumVerse Arena ranks in the top 15% of green FIFA stadiums due to our smart solar grid and resource audits.
            </p>
          </div>

          {/* Audit recommendations */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4.5 h-4.5 text-secondary" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">AI Sustainability Audit</h3>
            </div>
            
            <div className="space-y-3.5 text-xs text-foreground">
              <div className="flex items-start space-x-3 border border-border p-3.5 rounded-xl bg-primary/5">
                <span className="bg-secondary text-primary-foreground text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                <div>
                  <span className="font-bold block">Dim Corridor Lights</span>
                  Adjust light fixtures by 20% in parking lot B and lower concourse decks based on lower foot density.
                </div>
              </div>

              <div className="flex items-start space-x-3 border border-border p-3.5 rounded-xl bg-primary/5">
                <span className="bg-secondary text-primary-foreground text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                <div>
                  <span className="font-bold block">Valve Adjustments</span>
                  Calibrate flush valve sensors in East concourse restrooms to optimize high water volume spikes.
                </div>
              </div>

              <div className="flex items-start space-x-3 border border-border p-3.5 rounded-xl bg-primary/5">
                <span className="bg-secondary text-primary-foreground text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                <div>
                  <span className="font-bold block">Waste separation advocates</span>
                  Deploy volunteer sorting stewards to Sector 104 concession exits to increase circular recycling rates.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default OrganizerDashboard;
