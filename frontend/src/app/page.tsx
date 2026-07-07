"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { AIAssistant } from "@/components/Chat/AIAssistant";
import { FanDashboard } from "@/components/Dashboard/FanDashboard";
import { VolunteerDashboard } from "@/components/Dashboard/VolunteerDashboard";
import { OrganizerDashboard } from "@/components/Dashboard/OrganizerDashboard";
import { SecurityDashboard } from "@/components/Dashboard/SecurityDashboard";
import { MedicalDashboard } from "@/components/Dashboard/MedicalDashboard";
import { AdminDashboard } from "@/components/Dashboard/AdminDashboard";
import { MultilingualAgent } from "@/components/Language/MultilingualAgent";
import { SmartSeatFinder } from "@/components/Ticket/SmartSeatFinder";
import { Clock, Sparkles, Zap } from "lucide-react";

export default function Home() {
  const { activeRole } = useAuth();
  const [currentTab, setCurrentTab] = useState("navigation");
  const [countdown, setCountdown] = useState("02:28:15");

  useEffect(() => {
    if (activeRole === "fan") setCurrentTab("navigation");
    if (activeRole === "volunteer") setCurrentTab("tasks");
    if (activeRole === "organizer") setCurrentTab("dashboard");
    if (activeRole === "security") setCurrentTab("alerts");
    if (activeRole === "medical") setCurrentTab("triage");
    if (activeRole === "admin") setCurrentTab("simulator");
  }, [activeRole]);

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => {
        const parts = prev.split(":").map(Number);
        let [h, m, s] = parts;
        s--;
        if (s < 0) { s = 59; m--; if (m < 0) { m = 59; h = Math.max(0, h - 1); } }
        const pad = (n: number) => String(n).padStart(2, "0");
        return `${pad(h)}:${pad(m)}:${pad(s)}`;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    // Universal tabs available to all roles
    if (currentTab === "multilingual") return <MultilingualAgent />;
    if (currentTab === "seat_finder")  return <SmartSeatFinder />;

    // Role-based dashboards
    switch (activeRole) {
      case "fan":       return <FanDashboard currentTab={currentTab} />;
      case "volunteer": return <VolunteerDashboard currentTab={currentTab} />;
      case "organizer": return <OrganizerDashboard currentTab={currentTab} />;
      case "security":  return <SecurityDashboard currentTab={currentTab} />;
      case "medical":   return <MedicalDashboard currentTab={currentTab} />;
      case "admin":     return <AdminDashboard currentTab={currentTab} />;
      default:          return <FanDashboard currentTab={currentTab} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      {/* Premium Hero banner */}
      <div className="w-full bg-gradient-to-r from-primary via-[#0a3328] to-[#07251e] border-b border-border/10 py-5 px-4 sm:px-6 lg:px-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(212,175,55,0.12)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-secondary text-xs font-black uppercase tracking-widest">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>Gemini AI Active • 12 Modules Online</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              StadiumVerse Arena Controller
            </h1>
            <div className="flex flex-wrap gap-2 mt-1">
              {["🌍 50+ Languages", "🎫 AI Seat Finder", "🚨 Live SOS", "♻️ Sustainability"].map(tag => (
                <span key={tag} className="text-[10px] bg-white/10 text-gray-200 px-2 py-0.5 rounded-full font-semibold">{tag}</span>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-3 bg-black/30 rounded-2xl p-3 border border-white/10 max-w-fit">
            <Clock className="w-4 h-4 text-secondary animate-spin [animation-duration:10s]" />
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">USA vs. England Kickoff</span>
              <span className="text-lg font-black tracking-widest text-white font-mono">{countdown}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">
            {renderContent()}
          </div>
        </main>
      </div>

      <AIAssistant />
    </div>
  );
}
