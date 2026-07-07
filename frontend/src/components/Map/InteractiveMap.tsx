"use client";

import React, { useState } from "react";
import { MapPin, Navigation, ToggleLeft, ToggleRight, Accessibility, Flame, ShieldAlert, HeartPulse } from "lucide-react";

interface InteractiveMapProps {
  highlightItem?: string | null;
  wheelchairMode?: boolean;
  emergencyRoute?: string | null;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  highlightItem = null,
  wheelchairMode = false,
  emergencyRoute = null
}) => {
  const [viewMode, setViewMode] = useState<"svg" | "google">("svg");
  const [selectedFacility, setSelectedFacility] = useState<string | null>(highlightItem);

  // SVG dimensions: 600x400 representing StadiumVerse Arena
  // Facility coordinate references on the blueprint
  const facilities = [
    { id: "gate_a", label: "Gate A", x: 120, y: 70, color: "text-amber-500", type: "gate" },
    { id: "gate_b", label: "Gate B", x: 480, y: 70, color: "text-emerald-500", type: "gate" },
    { id: "gate_c", label: "Gate C", x: 120, y: 330, color: "text-emerald-500", type: "gate" },
    { id: "gate_d", label: "Gate D", x: 480, y: 330, color: "text-amber-500", type: "gate" },
    { id: "seat_a120", label: "Seat A-120", x: 300, y: 140, color: "text-secondary", type: "seat" },
    { id: "concession_a", label: "Green Pitch Eats", x: 200, y: 200, color: "text-secondary", type: "food" },
    { id: "restroom", label: "Restroom Sec 104", x: 400, y: 200, color: "text-blue-500", type: "washroom" },
    { id: "first_aid", label: "First Aid Room", x: 300, y: 270, color: "text-red-500", type: "medical" },
    { id: "parking_lot", label: "Parking B Bridge", x: 300, y: 30, color: "text-blue-400", type: "parking" }
  ];

  const handleSelectFacility = (id: string) => {
    setSelectedFacility(id === selectedFacility ? null : id);
  };

  const activeHighlight = highlightItem || selectedFacility;

  return (
    <div className="w-full bg-card rounded-xl border border-border overflow-hidden relative shadow-lg">
      {/* Header controls */}
      <div className="p-4 bg-primary flex items-center justify-between border-b border-border">
        <div className="flex items-center space-x-2 text-white">
          <Navigation className="w-5 h-5 text-secondary animate-bounce" />
          <span className="font-bold text-sm tracking-wider uppercase">StadiumVerse Navigation Radar</span>
        </div>
        
        <div className="flex items-center space-x-4">
          {wheelchairMode && (
            <div className="flex items-center space-x-1.5 bg-blue-600/30 text-blue-300 text-xs px-2.5 py-1 rounded-full border border-blue-500/50 animate-pulse">
              <Accessibility className="w-3.5 h-3.5" />
              <span>Accessible Routing Enabled</span>
            </div>
          )}

          <div className="flex items-center space-x-2 bg-black/30 rounded-lg p-1 text-xs">
            <button
              onClick={() => setViewMode("svg")}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                viewMode === "svg"
                  ? "bg-secondary text-primary font-semibold"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Blueprint View
            </button>
            <button
              onClick={() => setViewMode("google")}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                viewMode === "google"
                  ? "bg-secondary text-primary font-semibold"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Satellite Map
            </button>
          </div>
        </div>
      </div>

      {viewMode === "svg" ? (
        <div className="p-6 flex flex-col items-center justify-center bg-muted/30">
          <div className="relative w-full max-w-[600px] border border-border bg-card rounded-lg overflow-hidden shadow-inner p-1">
            <svg
              viewBox="0 0 600 400"
              className="w-full h-auto bg-gradient-to-br from-primary/5 to-primary/10 dark:from-black/40 dark:to-primary/10 rounded"
            >
              {/* Outer boundary stadium shape */}
              <rect x="50" y="50" width="500" height="300" rx="150" fill="none" stroke="var(--primary)" strokeWidth="8" opacity="0.3" />
              <rect x="70" y="70" width="460" height="260" rx="130" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5,5" />
              
              {/* Soccer field in the center */}
              <rect x="200" y="130" width="200" height="140" fill="none" stroke="var(--border)" strokeWidth="3" opacity="0.4" />
              <circle cx="300" cy="200" r="30" fill="none" stroke="var(--border)" strokeWidth="3" opacity="0.4" />
              <line x1="300" y1="130" x2="300" y2="270" stroke="var(--border)" strokeWidth="3" opacity="0.4" />

              {/* Seating Sectors layout */}
              <path d="M120,90 Q300,40 480,90" fill="none" stroke="var(--border)" strokeWidth="15" strokeLinecap="round" opacity="0.1" />
              <path d="M120,310 Q300,360 480,310" fill="none" stroke="var(--border)" strokeWidth="15" strokeLinecap="round" opacity="0.1" />
              
              {/* Emergency evacuation route path overlay */}
              {emergencyRoute === "active" && (
                <path
                  d="M 300 270 Q 200 300 120 330"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="6"
                  strokeDasharray="10, 5"
                  className="animate-pulse"
                />
              )}

              {/* Wheelchair friendly pathway overlay */}
              {wheelchairMode && (
                <path
                  d="M 120 70 Q 200 60 300 140"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="4"
                  strokeDasharray="8, 4"
                />
              )}

              {/* Facility Markers */}
              {facilities.map((fac) => {
                const isActive = activeHighlight === fac.id || activeHighlight === fac.label;
                return (
                  <g
                    key={fac.id}
                    className="cursor-pointer group"
                    onClick={() => handleSelectFacility(fac.id)}
                  >
                    {/* Ring highlight animation */}
                    {isActive && (
                      <circle
                        cx={fac.x}
                        cy={fac.y}
                        r="18"
                        className="fill-none stroke-secondary animate-ping"
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      cx={fac.x}
                      cy={fac.y}
                      r="10"
                      className={`transition-all duration-300 ${
                        isActive
                          ? "fill-secondary stroke-primary scale-125"
                          : "fill-primary stroke-border group-hover:fill-secondary"
                      }`}
                      strokeWidth="2"
                    />
                    {/* Visual icon marker */}
                    {fac.type === "gate" && (
                      <text x={fac.x - 4} y={fac.y + 4} className="fill-white text-[10px] font-bold">G</text>
                    )}
                    {fac.type === "seat" && (
                      <text x={fac.x - 3} y={fac.y + 4} className="fill-white text-[10px] font-bold">S</text>
                    )}
                    {fac.type === "food" && (
                      <text x={fac.x - 3} y={fac.y + 4} className="fill-white text-[10px] font-bold">F</text>
                    )}
                    {fac.type === "washroom" && (
                      <text x={fac.x - 4} y={fac.y + 4} className="fill-white text-[10px] font-bold">W</text>
                    )}
                    {fac.type === "medical" && (
                      <text x={fac.x - 4} y={fac.y + 4} className="fill-white text-[10px] font-bold">M</text>
                    )}
                    
                    {/* Label background card */}
                    <rect
                      x={fac.x - 45}
                      y={fac.y - 32}
                      width="90"
                      height="18"
                      rx="3"
                      className={`fill-card/90 stroke-border ${isActive ? "stroke-secondary" : "hidden group-hover:block"}`}
                      strokeWidth="1"
                    />
                    <text
                      x={fac.x}
                      y={fac.y - 19}
                      textAnchor="middle"
                      className={`text-[9px] font-bold fill-foreground tracking-wider select-none ${
                        isActive ? "block" : "hidden group-hover:block"
                      }`}
                    >
                      {fac.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            
            {/* Compass rose */}
            <div className="absolute bottom-3 right-3 text-[10px] text-muted-foreground bg-card/80 border border-border px-2 py-1 rounded select-none">
              Compass: NORTH ▲
            </div>
          </div>

          <div className="w-full mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2 text-[11px] font-medium border-t border-border pt-4">
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span><span>Heavy Gate</span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span><span>Normal Gate</span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-secondary block"></span><span>Selected Seat</span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600 block"></span><span>First Aid / SOS</span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 block"></span><span>Hydration / Toilet</span></div>
          </div>
        </div>
      ) : (
        <div className="h-[350px] w-full bg-muted/40 relative flex items-center justify-center overflow-hidden">
          {/* Simulated Google satellite rendering with radar circles */}
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://api.stadiumverse.com/v1/mock/maps/satellite.png')" }}>
            {/* Simulated Satellite Map Grid */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />
          </div>
          
          <div className="z-10 p-6 max-w-sm bg-card/95 border border-border rounded-xl shadow-2xl text-center space-y-3">
            <MapPin className="w-8 h-8 mx-auto text-secondary animate-bounce" />
            <h4 className="font-bold text-sm text-foreground uppercase tracking-wide">Google Maps Platform</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Standard GPS Satellite map is loaded. Custom overlays are synchronized for gates coordinates mapping to Los Angeles Stadium (FIFA 2026).
            </p>
            <div className="text-[10px] font-mono text-muted-foreground bg-muted p-2 rounded border border-border">
              LAT: 34.052234 / LNG: -118.243684
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
