"use client";

import React, { useState } from "react";
import { Sliders, ShieldAlert, Award, Zap, RefreshCw, Sparkles, CheckCircle2 } from "lucide-react";

export const AdminDashboard: React.FC<{ currentTab: string }> = ({ currentTab }) => {
  const [triggering, setTriggering] = useState<string | null>(null);
  const [triggerSuccess, setTriggerSuccess] = useState<string | null>(null);

  // Triggering simulation events
  const handleTriggerSOS = async (type: string, location: string, details: string) => {
    setTriggering(type);
    setTriggerSuccess(null);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/emergency/sos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "system_admin",
          type,
          location,
          details
        })
      });
      if (res.ok) {
        setTriggerSuccess(`Successfully triggered ${type.toUpperCase()} alarm drill!`);
      }
    } catch (err) {
      console.warn("Backend unreached. Triggered local simulation.");
      setTriggerSuccess(`Simulated ${type.toUpperCase()} alarm event locally!`);
    } finally {
      setTriggering(null);
    }
  };

  const handleCreateVolunteerTask = async (title: string, description: string, priority: string, location: string) => {
    setTriggering("task");
    setTriggerSuccess(null);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/volunteer/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, priority, location })
      });
      if (res.ok) {
        setTriggerSuccess(`Successfully added '${title}' to volunteer queue!`);
      }
    } catch (err) {
      setTriggerSuccess(`Simulated task dispatch locally!`);
    } finally {
      setTriggering(null);
    }
  };

  return (
    <div className="space-y-6">
      {currentTab === "simulator" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Emergency trigger panel */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-accent animate-pulse" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Trigger Emergency SOS Drills</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Artificially raise safety flags inside the stadium database. Responders and volunteers will immediately receive coordinates highlights.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                disabled={triggering !== null}
                onClick={() => handleTriggerSOS("lost_child", "Gate C", "Lost 6-year-old wearing green jersey.")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                👶 Lost Child Drill (Gate C)
              </button>

              <button
                disabled={triggering !== null}
                onClick={() => handleTriggerSOS("medical", "Concession A", "Heat exhaustion palpitation emergency.")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                🚑 Medical Emergency (Concession A)
              </button>

              <button
                disabled={triggering !== null}
                onClick={() => handleTriggerSOS("security", "Gate A", "Unattended bag report underneath Sector A stairwell.")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                🎒 Suspicious Bag (Gate A)
              </button>

              <button
                disabled={triggering !== null}
                onClick={() => handleTriggerSOS("crowd_stampede", "Gate B", "Gate B queue flow bottlenecks reported.")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                ⚠️ Congestion Stampede Drill
              </button>
            </div>
          </div>

          {/* Volunteer task triggers */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-secondary" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Dispatch Volunteer Duties</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Inject tasks into the volunteer assignment board to manage stadium queue bottlenecks.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                disabled={triggering !== null}
                onClick={() => handleCreateVolunteerTask("Guide wheelchair visitor", "Elderly fan needs ramp routing from Gate B.", "high", "Gate B")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                ♿ Guide Wheelchair (Gate B)
              </button>

              <button
                disabled={triggering !== null}
                onClick={() => handleCreateVolunteerTask("Translate baggage inquiry", "Help security speak French at Gate D.", "medium", "Gate D")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                🗣 Translation Assist (Gate D)
              </button>

              <button
                disabled={triggering !== null}
                onClick={() => handleCreateVolunteerTask("Water station replenishment", "Section 104 hydration deck reports empty cups.", "low", "Section 104")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                🥤 Refill Hydration (Sec 104)
              </button>

              <button
                disabled={triggering !== null}
                onClick={() => handleCreateVolunteerTask("Manage Entry Queue A", "Direct foot traffic to minimize Gate A bottlenecks.", "high", "Gate A")}
                className="bg-muted hover:bg-secondary hover:text-primary-foreground font-bold p-3 text-xs rounded-xl border border-border text-left transition-all"
              >
                🚶 Queue Flow Bottleneck A
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulator logs and indicators */}
      {triggerSuccess && (
        <div className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl border border-emerald-500/30 flex items-center space-x-2 text-xs font-bold animate-pulse">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <span>{triggerSuccess}</span>
        </div>
      )}

      {currentTab === "users" && (
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-secondary" />
            <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Stadium Simulation Parameters</h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Adjust global simulator coefficients. Sensor data feeds water, power, and gate queue metrics automatically.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="border border-border p-4 rounded-xl space-y-2">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Electricity Usage</span>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold">Grid Margin</span>
                <span className="text-amber-500 font-bold">Standard Load (4.8 MW)</span>
              </div>
            </div>

            <div className="border border-border p-4 rounded-xl space-y-2">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Water Supply Flow</span>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold">Water Valves</span>
                <span className="text-blue-500 font-bold">95% capacity</span>
              </div>
            </div>

            <div className="border border-border p-4 rounded-xl space-y-2">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest block">Carbon Diagnostics</span>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold">Offset Rate</span>
                <span className="text-emerald-500 font-bold">1.5 Tons offset</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
