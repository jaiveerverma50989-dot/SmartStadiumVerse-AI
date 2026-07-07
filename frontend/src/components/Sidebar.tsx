"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { 
  Users, Map, HeartPulse, ShieldAlert, Award, Sliders, Globe, BarChart2, Zap, Ticket, Languages
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const { activeRole } = useAuth();

  const getTabsByRole = () => {
    switch (activeRole) {
      case "fan":
        return [
          { id: "navigation",    label: "Smart Map & Seats",          icon: Map },
          { id: "seat_finder",   label: "AI Seat Finder & Ticket",    icon: Ticket },
          { id: "multilingual",  label: "Universal AI Translator",    icon: Globe },
          { id: "recommendations", label: "Offers & Concessions",     icon: Zap },
        ];
      case "volunteer":
        return [
          { id: "tasks",         label: "Task Board",                 icon: Award },
          { id: "map",           label: "Incident Mapping",           icon: Map },
          { id: "translator",    label: "Voice Translation",          icon: Languages },
          { id: "multilingual",  label: "Universal AI Translator",    icon: Globe },
        ];
      case "organizer":
        return [
          { id: "dashboard",     label: "Operations Command",         icon: BarChart2 },
          { id: "sustainability","label": "Sustainability Audit",      icon: Zap },
          { id: "incidents",     label: "Incident Dashboard",         icon: ShieldAlert },
          { id: "multilingual",  label: "Multilingual Broadcast",     icon: Globe },
        ];
      case "security":
        return [
          { id: "alerts",        label: "Security SOS Logs",          icon: ShieldAlert },
          { id: "map",           label: "Incident Map Overlay",       icon: Map },
          { id: "multilingual",  label: "Language Assist",            icon: Globe },
        ];
      case "medical":
        return [
          { id: "triage",        label: "Triage & First Aid",         icon: HeartPulse },
          { id: "map",           label: "Responder Map Overlay",      icon: Map },
          { id: "multilingual",  label: "Language Assist",            icon: Globe },
        ];
      case "admin":
        return [
          { id: "simulator",     label: "Telemetry Simulator",        icon: Sliders },
          { id: "users",         label: "User Management",            icon: Users },
        ];
      default:
        return [];
    }
  };

  const tabs = getTabsByRole();

  return (
    <aside className="w-full md:w-64 bg-card border-r border-border p-4 space-y-2 flex flex-col transition-all duration-300 md:h-[calc(100vh-4rem)]">
      <div className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
        Control Center Modules
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? "bg-primary text-white shadow-md shadow-primary/20 scale-[1.02]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-secondary" : "text-muted-foreground"}`} />
              <span className="truncate">{tab.label}</span>
              {tab.id === "seat_finder" && (
                <span className="ml-auto text-[8px] bg-secondary text-primary font-black px-1 py-0.5 rounded uppercase">NEW</span>
              )}
              {tab.id === "multilingual" && (
                <span className="ml-auto text-[8px] bg-emerald-500 text-white font-black px-1 py-0.5 rounded uppercase">🌍</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="p-3 bg-muted/50 rounded-xl border border-border/50 text-[10px] text-muted-foreground text-center">
        Role: <span className="font-bold text-foreground uppercase">{activeRole}</span>
      </div>
    </aside>
  );
};

export default Sidebar;
