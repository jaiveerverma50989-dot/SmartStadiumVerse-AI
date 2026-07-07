"use client";

import React, { useState } from "react";
import { InteractiveMap } from "../Map/InteractiveMap";
import {
  Ticket, QrCode, Scan, MapPin, Navigation, AlertCircle, CheckCircle2,
  Share2, Clock, Users, Sparkles, RefreshCw, ArrowRight, Mic, Volume2,
  Star, Coffee, Accessibility
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ── Demo Tickets ──────────────────────────────────────────────────────────
const DEMO_TICKETS = [
  {
    id: "scan_b214",
    label: "🎫 Scan Ticket — Seat B-214",
    sublabel: "Gate B / Section B1 / Row 8",
    context: "FIFA World Cup 2026 ticket for seat B-214",
    gate: "Gate B",
  },
  {
    id: "wrong_gate",
    label: "⚠️ Scan Ticket (Wrong Gate Alert)",
    sublabel: "At Gate A, but ticket needs Gate B",
    context: "wrong gate scenario at Gate A for ticket requiring Gate B",
    gate: "Gate B",
  },
  {
    id: "vip_ticket",
    label: "⭐ VIP Suite Ticket — Seat V-008",
    sublabel: "VIP Gate V1 / Club Hospitality",
    context: "vip FIFA World Cup hospitality ticket",
    gate: "VIP Gate V1",
  },
];

interface TicketData {
  ticket_id: string;
  match: string;
  date: string;
  time: string;
  stadium: string;
  gate: string;
  block: string;
  row: string;
  seat: string;
  category: string;
  valid: boolean;
  gate_warning: string | null;
  navigation_steps: string[];
}

// ── Nearby facility pins relative to each seat ────────────────────────────
const NEARBY_FACILITIES = [
  { icon: "🚻", name: "Restroom", dist: "45m", time: "~1 min" },
  { icon: "🍔", name: "Green Pitch Eats", dist: "80m", time: "~2 min" },
  { icon: "💊", name: "First Aid Room", dist: "120m", time: "~3 min" },
  { icon: "🏧", name: "ATM", dist: "95m", time: "~2 min" },
  { icon: "🛒", name: "Merchandise Store", dist: "60m", time: "~1 min" },
  { icon: "🚪", name: "Nearest Exit", dist: "55m", time: "~1 min" },
];

export const SmartSeatFinder: React.FC<{ currentTab?: string }> = ({ currentTab }) => {
  const { user } = useAuth();
  const [ticketData, setTicketData] = useState<TicketData | null>(null);
  const [scanning, setScanning] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const [manualSeat, setManualSeat] = useState("");
  const [shareSuccess, setShareSuccess] = useState(false);
  const [voiceGuiding, setVoiceGuiding] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const scanTicket = async (context: string, demoId: string) => {
    setScanning(true);
    setSelectedDemo(demoId);
    setTicketData(null);
    setCurrentStep(0);
    try {
      const res = await fetch(`${API}/api/v1/navigation/ticket-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket_context: context })
      });
      if (res.ok) setTicketData(await res.json());
    } catch {
      // Offline fallback
      const MOCKS: Record<string, TicketData> = {
        scan_b214: {
          ticket_id: "FIFA-2026-458921", match: "USA vs. England",
          date: "July 7, 2026", time: "18:00 Local",
          stadium: "StadiumVerse Arena, Los Angeles",
          gate: "Gate B", block: "B1", row: "Row 8", seat: "B-214",
          category: "General Admission", valid: true, gate_warning: null,
          navigation_steps: [
            "Enter via Gate B (North Entrance)",
            "Show ticket at security checkpoint",
            "Proceed through main concourse",
            "Turn left at Tunnel 4",
            "Climb stairs to Level 2",
            "Follow Section B1 signs",
            "Seat B-214 — Row 8, position 14 from left"
          ]
        },
        wrong_gate: {
          ticket_id: "FIFA-2026-458921", match: "USA vs. England",
          date: "July 7, 2026", time: "18:00 Local",
          stadium: "StadiumVerse Arena, Los Angeles",
          gate: "Gate B", block: "B1", row: "Row 8", seat: "B-214",
          category: "General Admission", valid: true,
          gate_warning: "⚠️ You are currently at Gate A. Your ticket requires Gate B (North Entrance). Gate B is 180m to your right. Estimated 3 min walk.",
          navigation_steps: [
            "⚠️ Wrong Gate! Turn right and walk 180m to Gate B",
            "Enter via Gate B (North Entrance)",
            "Show ticket at security checkpoint",
            "Proceed through main concourse — Turn left at Tunnel 4",
            "Climb stairs to Level 2 — Follow Section B1 signs",
            "Seat B-214 — Row 8, position 14 from left"
          ]
        },
        vip_ticket: {
          ticket_id: "FIFA-2026-VIP-001", match: "Mexico vs. Argentina",
          date: "July 7, 2026", time: "21:30 Local",
          stadium: "StadiumVerse Arena, Los Angeles",
          gate: "VIP Gate V1", block: "VIP-Club", row: "Row 2", seat: "V-008",
          category: "VIP Hospitality Suite", valid: true, gate_warning: null,
          navigation_steps: [
            "Proceed to VIP Gate V1 (West Entrance)",
            "Dedicated VIP security lane — No queue",
            "Escort to Club Level via private elevator",
            "VIP Hospitality Lounge on Level 4",
            "Suite V-008 — second door on the right"
          ]
        }
      };
      setTicketData(MOCKS[demoId] || MOCKS["scan_b214"]);
    } finally {
      setScanning(false);
    }
  };

  const handleManualSearch = () => {
    if (!manualSeat.trim()) return;
    const isB = manualSeat.toLowerCase().includes("b-");
    scanTicket(manualSeat.toLowerCase().includes("b-214") ? "seat b-214" : "seat a-120", isB ? "scan_b214" : "scan_b214");
  };

  const handleShare = () => {
    const shareText = ticketData
      ? `🏟️ My FIFA 2026 seat: ${ticketData.seat} (${ticketData.block}, ${ticketData.row})\nGate: ${ticketData.gate}\nMatch: ${ticketData.match}`
      : "";
    navigator.clipboard?.writeText(shareText).then(() => {
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    });
  };

  const handleVoiceGuide = () => {
    setVoiceGuiding(true);
    // Simulate walking through navigation steps one by one
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setCurrentStep(step);
      if (!ticketData || step >= ticketData.navigation_steps.length - 1) {
        clearInterval(interval);
        setVoiceGuiding(false);
      }
    }, 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-[#0a3a2d] to-primary rounded-2xl p-6 border border-border overflow-hidden relative">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-secondary/10 rounded-full blur-2xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-secondary text-xs font-black uppercase tracking-widest">
              <QrCode className="w-4 h-4" />
              <span>Module 14 — AI Smart Seat Finder</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">🎫 Scan Ticket → Find Your Seat Instantly</h2>
            <p className="text-xs text-gray-300">OCR ticket extraction • Wrong-gate alerts • Voice navigation • Nearby facilities</p>
          </div>
          <div className="flex flex-col items-start md:items-end space-y-1">
            <span className="text-xs text-gray-300 font-semibold">Logged-in seat</span>
            <span className="text-lg font-black text-secondary">{user?.seat || "Seat A-120"}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── Left: Ticket Scanner Panel ── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Manual seat lookup */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Search by Seat / Ticket ID</span>
            <div className="flex space-x-2">
              <input
                value={manualSeat}
                onChange={e => setManualSeat(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleManualSearch()}
                placeholder='e.g. "Seat B-214" or "FIFA-2026-458921"'
                className="flex-1 bg-muted border-none rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-primary outline-none"
              />
              <button
                onClick={handleManualSearch}
                className="bg-primary text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1 hover:bg-primary/90 transition-all"
              >
                <Navigation className="w-3.5 h-3.5 text-secondary" />
              </button>
            </div>
          </div>

          {/* Demo ticket scanner */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Scan Demo Ticket</span>
            <div className="space-y-2">
              {DEMO_TICKETS.map(demo => (
                <button
                  key={demo.id}
                  onClick={() => scanTicket(demo.context, demo.id)}
                  disabled={scanning}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all space-y-0.5 ${
                    selectedDemo === demo.id
                      ? "border-secondary bg-secondary/10"
                      : "border-border bg-muted/30 hover:border-primary hover:bg-muted/60"
                  }`}
                >
                  <div className="text-xs font-bold text-foreground">{demo.label}</div>
                  <div className="text-[10px] text-muted-foreground">{demo.sublabel}</div>
                </button>
              ))}
            </div>

            {/* Simulated camera view */}
            <div className="border-2 border-dashed border-border rounded-xl p-5 text-center space-y-2 hover:border-secondary transition-all cursor-pointer group">
              <div className="relative mx-auto w-12 h-12">
                <Scan className="w-12 h-12 text-muted-foreground group-hover:text-secondary transition-all" />
                {scanning && <div className="absolute inset-0 border-2 border-secondary rounded-lg animate-ping opacity-60" />}
              </div>
              <p className="text-xs text-muted-foreground font-medium">
                {scanning ? "Scanning ticket with Gemini Vision..." : "Open camera to scan printed or digital ticket"}
              </p>
              <span className="text-[9px] bg-muted text-muted-foreground px-2 py-0.5 rounded">OCR + Gemini Vision</span>
            </div>
          </div>
        </div>

        {/* ── Right: Ticket Info + Map ── */}
        <div className="lg:col-span-3 space-y-4">
          {/* Scanning animation */}
          {scanning && (
            <div className="bg-card border border-border rounded-2xl p-8 flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
              <div className="text-center space-y-1">
                <p className="text-sm font-bold text-foreground">Gemini Vision Analyzing Ticket...</p>
                <p className="text-xs text-muted-foreground">Extracting match, gate, seat, and block information</p>
              </div>
            </div>
          )}

          {/* ── Ticket extracted data ── */}
          {ticketData && !scanning && (
            <div className="space-y-4">
              {/* Gate warning banner */}
              {ticketData.gate_warning && (
                <div className="bg-red-600/15 border border-red-500/40 rounded-2xl p-4 flex items-start space-x-3 animate-pulse">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-xs font-black text-red-500 uppercase">Wrong Gate Detected!</span>
                    <p className="text-xs text-foreground leading-relaxed">{ticketData.gate_warning}</p>
                  </div>
                </div>
              )}

              {/* Ticket card */}
              <div className={`rounded-2xl p-5 border relative overflow-hidden ${
                ticketData.category.includes("VIP")
                  ? "bg-gradient-to-br from-amber-900/30 to-amber-800/10 border-amber-500/40"
                  : "bg-gradient-to-br from-primary/15 to-primary/5 border-border"
              }`}>
                {ticketData.category.includes("VIP") && (
                  <div className="absolute top-3 right-3"><Star className="w-5 h-5 text-amber-400 fill-amber-400" /></div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest block">Ticket ID</span>
                    <span className="text-xs font-black text-foreground font-mono">{ticketData.ticket_id}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest block">Match</span>
                    <span className="text-xs font-black text-foreground">{ticketData.match}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest block">Kickoff</span>
                    <span className="text-xs font-black text-foreground">{ticketData.time}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest block">Your Gate</span>
                    <span className={`text-sm font-black ${ticketData.gate_warning ? "text-red-500" : "text-secondary"}`}>{ticketData.gate}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest block">Seat</span>
                    <span className="text-xl font-black text-primary dark:text-secondary">{ticketData.seat}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest block">Block / Row</span>
                    <span className="text-xs font-black text-foreground">{ticketData.block} · {ticketData.row}</span>
                  </div>
                </div>

                {/* Valid badge */}
                <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="text-[10px] font-black text-emerald-500 uppercase">Ticket Valid</span>
                    <span className="text-[9px] text-muted-foreground">• {ticketData.category}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleShare}
                      className="flex items-center space-x-1.5 text-[10px] bg-muted hover:bg-secondary hover:text-primary text-muted-foreground px-2.5 py-1.5 rounded-lg font-bold transition-all"
                    >
                      {shareSuccess ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{shareSuccess ? "Copied!" : "Share Seat"}</span>
                    </button>
                    <button
                      onClick={handleVoiceGuide}
                      disabled={voiceGuiding}
                      className="flex items-center space-x-1.5 text-[10px] bg-primary text-white px-2.5 py-1.5 rounded-lg font-bold hover:bg-primary/90 transition-all"
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${voiceGuiding ? "animate-pulse text-secondary" : ""}`} />
                      <span>{voiceGuiding ? "Guiding..." : "Voice Guide"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Turn-by-turn navigation */}
              <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Turn-by-Turn Navigation</span>
                  {voiceGuiding && (
                    <span className="text-[9px] text-secondary font-black animate-pulse flex items-center space-x-1">
                      <Volume2 className="w-3 h-3" />
                      <span>Voice Active</span>
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {ticketData.navigation_steps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start space-x-3 p-2.5 rounded-xl transition-all ${
                        voiceGuiding && idx === currentStep
                          ? "bg-secondary/20 border border-secondary/40 scale-[1.02]"
                          : voiceGuiding && idx < currentStep
                          ? "opacity-50"
                          : "bg-muted/30"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[9px] font-black mt-0.5 ${
                        step.includes("⚠️") ? "bg-red-500 text-white" :
                        voiceGuiding && idx === currentStep ? "bg-secondary text-primary" :
                        voiceGuiding && idx < currentStep ? "bg-emerald-500 text-white" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {voiceGuiding && idx < currentStep ? "✓" : idx + 1}
                      </div>
                      <p className={`text-xs leading-relaxed font-medium ${step.includes("⚠️") ? "text-red-500 font-bold" : "text-foreground"}`}>
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Map with seat highlight */}
              <InteractiveMap highlightItem={ticketData.seat} wheelchairMode={false} />

              {/* Nearby facilities */}
              <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Nearby Facilities from Your Seat</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {NEARBY_FACILITIES.map(fac => (
                    <div key={fac.name} className="bg-muted/50 border border-border p-2.5 rounded-xl flex items-center space-x-2 hover:border-secondary transition-all cursor-pointer">
                      <span className="text-lg">{fac.icon}</span>
                      <div>
                        <div className="text-[10px] font-bold text-foreground leading-none">{fac.name}</div>
                        <div className="text-[9px] text-muted-foreground mt-0.5">{fac.dist} · {fac.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!ticketData && !scanning && (
            <div className="bg-card border border-dashed border-border rounded-2xl p-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <QrCode className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Scan or Search a Ticket</p>
                <p className="text-xs text-muted-foreground mt-1">Select a demo ticket on the left or enter a seat number above</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
