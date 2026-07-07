"use client";

import React, { useState, useEffect } from "react";
import { InteractiveMap } from "../Map/InteractiveMap";
import { 
  Award, Globe, ClipboardList, CheckCircle2, ChevronRight, MapPin, RefreshCw, Volume2 
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  location: string;
  created_at: number;
}

export const VolunteerDashboard: React.FC<{ currentTab: string }> = ({ currentTab }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [actioningTaskId, setActioningTaskId] = useState<string | null>(null);
  const [selectedTaskLocation, setSelectedTaskLocation] = useState<string | null>(null);

  // Translation helpers
  const [phrase, setPhrase] = useState("");
  const [transLang, setTransLang] = useState("Spanish");
  const [translatedResult, setTranslatedResult] = useState<any>(null);
  const [translating, setTranslating] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/volunteer/tasks`);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.warn("Backend unreached. Simulating tasks.");
      setTasks([
        {
          id: "task_1",
          title: "Guide Wheelchair Visitor",
          description: "Assist an elderly fan in wheelchair from Gate B entrance to Accessible Platform B1.",
          status: "assigned",
          priority: "high",
          location: "Gate B",
          created_at: Date.now() - 400000
        },
        {
          id: "task_2",
          title: "Baggage Translate Assist",
          description: "Help security officer at Gate D speak with French-speaking spectator regarding luggage restrictions.",
          status: "pending",
          priority: "medium",
          location: "Gate D",
          created_at: Date.now() - 100000
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: string) => {
    setActioningTaskId(taskId);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/volunteer/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          assigned_volunteer: user?.uid
        })
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (err) {
      // Offline fallback update
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus, assigned_volunteer: user?.uid || "" } : t))
      );
    } finally {
      setActioningTaskId(null);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleVoiceTranslate = async () => {
    if (!phrase.trim()) return;
    setTranslating(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiHost}/api/v1/assistant/voice-translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: phrase,
          target_language: transLang
        })
      });
      if (res.ok) {
        const data = await res.json();
        setTranslatedResult(data);
      }
    } catch (err) {
      setTranslatedResult({
        original_text: phrase,
        translated_text: `[Translated to ${transLang}] ${phrase}`,
        detected_language: "English",
        phonetic_hint: "Speech synthesizer ready"
      });
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Task Board Tab */}
      {currentTab === "tasks" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <ClipboardList className="w-5 h-5 text-secondary" />
                <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">AI Dispatched Tasks</h3>
              </div>
              <button 
                onClick={fetchTasks} 
                className="text-xs text-primary dark:text-secondary font-bold flex items-center space-x-1"
                disabled={loading}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
              {tasks.length === 0 ? (
                <div className="text-xs text-muted-foreground text-center py-10">No active tasks assigned to queue.</div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`border border-border p-4 rounded-xl space-y-3 cursor-pointer hover:border-primary transition-all ${
                      selectedTaskLocation === task.location ? "border-secondary bg-primary/5" : ""
                    }`}
                    onClick={() => setSelectedTaskLocation(task.location)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${
                          task.priority === "critical" ? "bg-red-500/25 text-red-600 dark:text-red-400" :
                          task.priority === "high" ? "bg-amber-500/25 text-amber-600 dark:text-amber-400" :
                          "bg-blue-500/25 text-blue-600 dark:text-blue-400"
                        }`}>
                          {task.priority} Priority
                        </span>
                        <h4 className="text-sm font-bold text-foreground mt-1.5">{task.title}</h4>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                        task.status === "completed" ? "bg-green-600/20 text-green-500" :
                        task.status === "assigned" || task.status === "in_progress" ? "bg-amber-500/20 text-amber-500" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {task.status}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">{task.description}</p>
                    
                    <div className="flex items-center text-[10px] text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-secondary" />
                      <span className="font-bold text-foreground">Location: {task.location}</span>
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t border-border/50">
                      {task.status === "pending" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateTaskStatus(task.id, "assigned");
                          }}
                          disabled={actioningTaskId === task.id}
                          className="bg-primary hover:bg-primary/95 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1"
                        >
                          <span>Claim Task</span>
                        </button>
                      )}
                      
                      {task.status === "assigned" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateTaskStatus(task.id, "in_progress");
                          }}
                          disabled={actioningTaskId === task.id}
                          className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1"
                        >
                          <span>Start Task</span>
                        </button>
                      )}

                      {task.status === "in_progress" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateTaskStatus(task.id, "completed");
                          }}
                          disabled={actioningTaskId === task.id}
                          className="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1"
                        >
                          <CheckCircle2 className="w-3 h-3 text-white" />
                          <span>Mark Done</span>
                        </button>
                      )}

                      <span className="text-[9px] text-muted-foreground ml-auto">
                        Created {new Date(task.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Interactive Routing Map */}
          <div className="space-y-4">
            <InteractiveMap highlightItem={selectedTaskLocation} />
            <div className="bg-card border border-border p-4 rounded-xl text-[10px] text-muted-foreground">
              <span className="font-bold text-foreground uppercase tracking-widest block mb-1">Navigation Assistance</span>
              Select any task in the queue to highlight the coordinates on the Arena Map blueprint above.
            </div>
          </div>
        </div>
      )}

      {/* Voice Translator helper */}
      {currentTab === "translator" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Globe className="w-5 h-5 text-secondary" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Volunteer Translator Companion</h3>
            </div>
            
            <div className="space-y-3">
              <label className="text-xs font-bold text-foreground">Target Language</label>
              <select
                value={transLang}
                onChange={(e) => setTransLang(e.target.value)}
                className="w-full bg-muted border-none rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:bg-card outline-none font-bold"
              >
                <option value="Spanish">Spanish (Español)</option>
                <option value="French">French (Français)</option>
                <option value="Arabic">Arabic (العربية)</option>
                <option value="Portuguese">Portuguese (Português)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </select>

              <textarea
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="Type what you want to say, or simulate speech text here..."
                rows={4}
                className="w-full bg-muted border-none rounded-xl p-3 text-xs focus:ring-1 focus:ring-primary focus:bg-card outline-none resize-none"
              />

              <button
                onClick={handleVoiceTranslate}
                disabled={translating}
                className="w-full bg-primary text-white font-bold py-2.5 rounded-xl text-xs hover:bg-primary/95 transition-all flex items-center justify-center space-x-2"
              >
                {translating ? <RefreshCw className="w-4 h-4 animate-spin text-secondary" /> : <span>Convert & Voice Stream</span>}
              </button>
            </div>
          </div>

          {/* Voice Translator Output */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest block">Voice Output Stream</span>
              
              {translatedResult ? (
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-border p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-border/50 pb-2">
                    <span className="text-[9px] font-bold bg-secondary text-primary-foreground px-2 py-0.5 rounded">
                      Detected: {translatedResult.detected_language}
                    </span>
                    <span className="text-[9px] text-muted-foreground">Target: {transLang}</span>
                  </div>
                  <p className="text-sm font-extrabold text-foreground italic">"{translatedResult.translated_text}"</p>
                  <div className="flex items-center space-x-2 text-[10px] text-muted-foreground pt-1 bg-black/5 p-2 rounded">
                    <Volume2 className="w-4 h-4 text-primary dark:text-secondary animate-pulse" />
                    <span>Phonetics: <span className="font-semibold text-foreground">{translatedResult.phonetic_hint || "Synthesizing stream..."}</span></span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground italic h-32 flex items-center justify-center border border-dashed border-border rounded-xl">
                  Audio transcript metadata will render here...
                </div>
              )}
            </div>

            <div className="bg-muted p-4 rounded-xl text-[10px] text-muted-foreground">
              <span className="font-bold text-foreground block mb-1">Voice Translator Guide</span>
              This dashboard helps you speak with fans from all over the world during ticketing disputes, gate directions, or concessions inquiries.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
