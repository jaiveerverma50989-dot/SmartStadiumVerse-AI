"use client";

import React, { useState, useEffect } from "react";
import { InteractiveMap } from "../Map/InteractiveMap";
import { 
  ShieldAlert, ShieldCheck, MapPin, AlertCircle, RefreshCw, Flame, Navigation 
} from "lucide-react";

interface Incident {
  id: string;
  type: string;
  title: string;
  description: string;
  status: string;
  severity: string;
  location: string;
  created_at: number;
}

export const SecurityDashboard: React.FC<{ currentTab: string }> = ({ currentTab }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/emergency/incidents`);
      if (res.ok) {
        const data = await res.json();
        // filter security incidents
        setIncidents(data);
      }
    } catch (err) {
      console.warn("Backend emergency client failed. Simulating incidents.");
      setIncidents([
        {
          id: "inc_1",
          type: "security",
          title: "Suspicious Bag near Gate A",
          description: "Unattended black backpack located underneath sector A stairwells.",
          status: "in_progress",
          severity: "high",
          location: "Gate A",
          created_at: Date.now() - 300000
        },
        {
          id: "inc_2",
          type: "lost_child",
          title: "Lost 6-year-old Child",
          description: "Wearing green Brazil jersey, last seen near Gate C exits.",
          status: "reported",
          severity: "medium",
          location: "Gate C",
          created_at: Date.now() - 60000
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateIncident = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/emergency/incidents/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchIncidents();
      }
    } catch (err) {
      // local update fallback
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === id ? { ...inc, status } : inc))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  return (
    <div className="space-y-6">
      {currentTab === "alerts" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Incident queue */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-accent animate-pulse" />
                <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Active Security SOS Alerts</h3>
              </div>
              <button 
                onClick={fetchIncidents} 
                className="text-xs text-primary dark:text-secondary font-bold flex items-center space-x-1"
                disabled={loading}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
              {incidents.length === 0 ? (
                <div className="text-xs text-muted-foreground text-center py-10">No security incidents flagged. All systems nominal.</div>
              ) : (
                incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className={`border border-border p-4 rounded-xl space-y-3 cursor-pointer hover:border-primary transition-all ${
                      selectedLocation === inc.location ? "border-accent bg-red-600/5" : ""
                    }`}
                    onClick={() => setSelectedLocation(inc.location)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${
                          inc.severity === "critical" ? "bg-red-600/20 text-red-500 animate-pulse" :
                          inc.severity === "high" ? "bg-red-500/20 text-red-400" :
                          "bg-amber-500/20 text-amber-500"
                        }`}>
                          {inc.severity} Severity
                        </span>
                        <h4 className="text-sm font-bold text-foreground mt-1.5">{inc.title}</h4>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                        inc.status === "resolved" ? "bg-green-600/20 text-green-500" :
                        inc.status === "in_progress" ? "bg-amber-500/20 text-amber-500" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {inc.status}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">{inc.description}</p>
                    
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                      <div className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-secondary" />
                        <span className="font-bold text-foreground">Location: {inc.location}</span>
                      </div>
                      <span>Reported {new Date(inc.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t border-border/50">
                      {inc.status === "reported" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateIncident(inc.id, "in_progress");
                          }}
                          disabled={updatingId === inc.id}
                          className="bg-accent hover:bg-accent/95 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg"
                        >
                          Dispatch Responder
                        </button>
                      )}

                      {inc.status === "in_progress" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateIncident(inc.id, "resolved");
                          }}
                          disabled={updatingId === inc.id}
                          className="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1"
                        >
                          <ShieldCheck className="w-3 h-3 text-white" />
                          <span>Mark Resolved</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Incident location highlights map */}
          <div className="space-y-4">
            <InteractiveMap highlightItem={selectedLocation} emergencyRoute={selectedLocation ? "active" : null} />
            
            <div className="bg-card border border-border p-4 rounded-xl text-[10px] text-muted-foreground">
              <span className="font-bold text-foreground uppercase tracking-widest block mb-1">Evacuation Pathways Diagnostic</span>
              Selecting a safety warning calculates the fastest clearing vector. The dashboard draws exit corridors (red dashed lines) to ensure smooth flow.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
