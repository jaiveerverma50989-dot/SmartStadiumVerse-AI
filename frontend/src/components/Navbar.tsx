"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Moon, Sun, Accessibility, LogOut, ChevronDown, UserCheck } from "lucide-react";
import Link from "next/link";

export const Navbar: React.FC = () => {
  const { user, activeRole, switchRole, logout } = useAuth();
  const { theme, highContrast, toggleTheme, toggleHighContrast } = useTheme();

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    switchRole(e.target.value);
  };

  return (
    <nav className="w-full bg-card/85 backdrop-blur-md border-b border-border sticky top-0 z-40 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-black bg-gradient-to-r from-secondary to-amber-500 bg-clip-text text-transparent uppercase tracking-wider">
                StadiumVerse AI
              </span>
              <span className="hidden sm:inline bg-primary text-white border border-border/20 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-widest">
                FIFA 2026
              </span>
            </Link>
          </div>

          {/* Action buttons & Role toggler */}
          <div className="flex items-center space-x-4">
            {/* Accessibility High Contrast Switch */}
            <button
              onClick={toggleHighContrast}
              className={`p-2 rounded-lg transition-all ${
                highContrast
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title="Toggle High Contrast (WCAG 2.1)"
            >
              <Accessibility className="w-4 h-4" />
            </button>

            {/* Light/Dark Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
              title="Toggle Theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Interactive Role Switcher - Hackathon Feature */}
            <div className="flex items-center space-x-1.5 bg-muted rounded-xl px-3 py-1.5 border border-border">
              <UserCheck className="w-3.5 h-3.5 text-primary dark:text-secondary" />
              <select
                value={activeRole || "fan"}
                onChange={handleRoleChange}
                className="bg-transparent border-none text-xs font-semibold text-foreground focus:ring-0 outline-none cursor-pointer pr-5"
                title="Switch Dashboard Roles"
              >
                <option value="fan">Fan View</option>
                <option value="volunteer">Volunteer View</option>
                <option value="organizer">Organizer View</option>
                <option value="security">Security View</option>
                <option value="medical">Medical View</option>
                <option value="admin">Admin View</option>
              </select>
            </div>

            {/* User Account info */}
            {user && (
              <div className="hidden md:flex flex-col items-end text-xs">
                <span className="font-bold text-foreground">{user.name}</span>
                <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                  {activeRole}
                </span>
              </div>
            )}
            
            {user && (
              <button
                onClick={logout}
                className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-all"
                title="Sign Out"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
