"use client";

import React, { useState, useEffect } from "react";
import { InteractiveMap } from "../Map/InteractiveMap";
import { 
  MapPin, Coffee, Volume2, Landmark, ShieldCheck, Ticket, Sparkles, Navigation, Flame, RefreshCw 
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export const FanDashboard: React.FC<{ currentTab: string }> = ({ currentTab }) => {
  const { user } = useAuth();
  const [targetQuery, setTargetQuery] = useState("Seat A-120");
  const [wheelchairRoute, setWheelchairRoute] = useState(false);
  const [directionsData, setDirectionsData] = useState<{
    directions: string;
    route: string[];
    estimated_time_mins: number;
    accessibility_notes: string;
  } | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  
  // Translator variables
  const [phrase, setPhrase] = useState("");
  const [transLang, setTransLang] = useState("Spanish");
  const [translatedMsg, setTranslatedMsg] = useState("");
  const [translating, setTranslating] = useState(false);

  // Recommendations and telemetry
  const [concessionWaitTimes, setConcessionWaitTimes] = useState({
    "Green Pitch Eats": "3 min wait",
    "Taco Kickoff": "12 min wait",
    "World Cup Merchandise": "20 min wait"
  });

  const getDirections = async (queryStr: string) => {
    setLoadingRoute(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/navigation/route?query=${encodeURIComponent(queryStr)}&wheelchair_friendly=${wheelchairRoute}`);
      if (res.ok) {
        const data = await res.json();
        setDirectionsData(data);
      }
    } catch (err) {
      console.warn("Backend routing not active. Using mock local routing.", err);
      // Local fallback
      setDirectionsData({
        directions: wheelchairRoute 
          ? "Enter Gate A, proceed to Elevator 1, take to Level 2. Accessible platform A1 is directly in front."
          : "Enter through Gate A, pass the merchandise kiosk, turn right at Tunnel 3, walk up Section A1.",
        route: ["Gate A Entrance", "Main Concourse", "Tunnel 3", "Section A1", "Seat A-120"],
        estimated_time_mins: wheelchairRoute ? 8 : 4,
        accessibility_notes: wheelchairRoute ? "ADA Compliant: Direct ramp and elevator pathways, zero stairs." : "Includes 12 steps down Tunnel 3."
      });
    } finally {
      setLoadingRoute(false);
    }
  };

  useEffect(() => {
    getDirections(targetQuery);
  }, [wheelchairRoute]);

  const handleTranslateText = async () => {
    if (!phrase.trim()) return;
    setTranslating(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/assistant/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: phrase,
          target_language: transLang
        })
      });
      if (res.ok) {
        const data = await res.json();
        setTranslatedMsg(data.translated_text);
      }
    } catch (err) {
      setTranslatedMsg(`[${transLang}] ${phrase}`);
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tab */}
      {currentTab === "navigation" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel options */}
          <div className="space-y-6 lg:col-span-1">
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider flex items-center space-x-2">
                <Ticket className="w-4 h-4 text-secondary" />
                <span>Your Match Ticket</span>
              </h3>
              
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-border rounded-xl p-4 space-y-3 relative overflow-hidden">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-muted-foreground">Spectator Seat</span>
                    <h4 className="text-lg font-black text-primary dark:text-secondary">{user?.seat || "Seat A-120"}</h4>
                  </div>
                  <span className="bg-primary/20 text-primary dark:text-secondary text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                    Section A1
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs border-t border-border/50 pt-2.5">
                  <div>
                    <span className="text-[9px] text-muted-foreground block">Gate Entry</span>
                    <span className="font-bold">Gate A</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-muted-foreground block">Row</span>
                    <span className="font-bold">Row 12</span>
                  </div>
                </div>
              </div>

              {/* Navigation input query */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold text-foreground">Find Facility or Seat</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={targetQuery}
                    onChange={(e) => setTargetQuery(e.target.value)}
                    placeholder="e.g. Washroom, Concession, Seat A-120"
                    className="flex-1 bg-muted border-none rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:bg-card outline-none"
                  />
                  <button
                    onClick={() => getDirections(targetQuery)}
                    className="bg-primary hover:bg-primary/95 text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1"
                  >
                    <Navigation className="w-3.5 h-3.5 text-secondary" />
                    <span>Go</span>
                  </button>
                </div>

                {/* Accessibility toggle */}
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-muted-foreground font-semibold flex items-center space-x-1.5">
                    <span>Wheelchair Friendly Route</span>
                  </span>
                  <button
                    onClick={() => setWheelchairRoute(!wheelchairRoute)}
                    className={`w-10 h-6 rounded-full p-1 transition-all ${wheelchairRoute ? "bg-blue-600" : "bg-muted"}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-all ${wheelchairRoute ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Directions result */}
            {directionsData && (
              <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3">
                <span className="text-[9px] uppercase font-bold text-muted-foreground">AI Guided Directions</span>
                <p className="text-xs leading-relaxed text-foreground">{directionsData.directions}</p>
                <div className="border-t border-border/50 pt-2.5 space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">Estimated walk time:</span>
                    <span className="text-primary dark:text-secondary">{directionsData.estimated_time_mins} minutes</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground bg-muted p-2 rounded border border-border leading-relaxed">
                    <span className="font-bold text-foreground">Accessibility note: </span>
                    {directionsData.accessibility_notes}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right panel interactive map */}
          <div className="lg:col-span-2">
            <InteractiveMap highlightItem={targetQuery} wheelchairMode={wheelchairRoute} />
          </div>
        </div>
      )}

      {/* AI Translator Tab */}
      {currentTab === "assistant" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-secondary" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">AI Speech Translator</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Speak or write in your native language. Gemini will automatically detect it and translate to the chosen target language.
            </p>

            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-foreground">Target Translation Language</label>
              <select
                value={transLang}
                onChange={(e) => setTransLang(e.target.value)}
                className="w-full bg-muted border-none rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:bg-card outline-none font-semibold"
              >
                <option value="Spanish">Spanish (Español)</option>
                <option value="French">French (Français)</option>
                <option value="Arabic">Arabic (العربية)</option>
                <option value="Portuguese">Portuguese (Português)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="English">English</option>
              </select>

              <textarea
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="Type here to translate (e.g. 'Where is my seat?', 'I need medical help')..."
                rows={4}
                className="w-full bg-muted border-none rounded-xl p-3 text-xs focus:ring-1 focus:ring-primary focus:bg-card outline-none resize-none"
              />

              <button
                onClick={handleTranslateText}
                disabled={translating}
                className="w-full bg-primary text-white font-bold py-2.5 rounded-xl text-xs hover:bg-primary/95 transition-all flex items-center justify-center space-x-2"
              >
                {translating ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-secondary" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-secondary" />
                    <span>Translate Phrase</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest block">Translation Output</span>
              
              {translatedMsg ? (
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-border p-4 rounded-xl space-y-3">
                  <p className="text-base font-extrabold text-foreground italic">"{translatedMsg}"</p>
                  <div className="flex items-center space-x-2 border-t border-border/50 pt-2.5 text-[10px] text-muted-foreground">
                    <span className="bg-secondary text-primary-foreground font-black px-1.5 py-0.5 rounded">Detected: English</span>
                    <span>Target: {transLang}</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground italic h-32 flex items-center justify-center border border-dashed border-border rounded-xl">
                  Translated content will render here...
                </div>
              )}
            </div>

            <div className="bg-muted p-4 rounded-xl border border-border text-[10px] text-muted-foreground flex items-start space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="font-bold text-foreground block">Safety Announcement Translation</span>
                If an emergency evacuation occurs, broadcast announcements will translate automatically in your app.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offers & Concessions Tab */}
      {currentTab === "recommendations" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Live wait times */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider flex items-center space-x-2">
                <Coffee className="w-4 h-4 text-secondary" />
                <span>Food & Queue Times</span>
              </h3>
              <div className="space-y-3">
                {Object.entries(concessionWaitTimes).map(([name, wait]) => (
                  <div key={name} className="flex justify-between items-center text-xs border-b border-border/50 pb-2">
                    <span className="font-semibold">{name}</span>
                    <span className="bg-muted text-foreground font-bold px-2 py-0.5 rounded border border-border text-[10px]">
                      {wait}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI recommendations */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4 col-span-2">
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                <span>Personalized Offers for You</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-border p-4 rounded-xl space-y-2 hover:border-secondary transition-all cursor-pointer">
                  <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                    Upgrade Offer
                  </span>
                  <h4 className="text-xs font-extrabold text-foreground">Club Suite Seat Upgrade</h4>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Upgrade Seat A-120 to Club Box Level 1 for 40% off. FIFA VIP Hospitality access.
                  </p>
                </div>

                <div className="border border-border p-4 rounded-xl space-y-2 hover:border-secondary transition-all cursor-pointer">
                  <span className="bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                    Sustainability Rebate
                  </span>
                  <h4 className="text-xs font-extrabold text-foreground">Return Plastic Cup Promo</h4>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Return your empty souvenir plastic cup to Stall #4 for a $2 discount on merchandise.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
