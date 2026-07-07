"use client";

import React, { useState, useRef } from "react";
import { 
  Globe, Mic, MicOff, Volume2, Languages, Sparkles, Camera, 
  RefreshCw, CheckCircle2, X, ArrowRight, AlertCircle
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ── Supported Languages (Module 13) ──────────────────────────────────────────
const SUPPORTED_LANGUAGES = [
  // International
  { code: "english",    label: "English",              flag: "🇬🇧", script: "English" },
  { code: "spanish",    label: "Español",              flag: "🇪🇸", script: "¿Hola!" },
  { code: "french",     label: "Français",             flag: "🇫🇷", script: "Bonjour!" },
  { code: "portuguese", label: "Português",            flag: "🇧🇷", script: "Olá!" },
  { code: "arabic",     label: "العربية",             flag: "🇸🇦", script: "مرحباً" },
  { code: "japanese",   label: "日本語",               flag: "🇯🇵", script: "こんにちは" },
  { code: "chinese",    label: "中文",                 flag: "🇨🇳", script: "你好" },
  { code: "korean",     label: "한국어",               flag: "🇰🇷", script: "안녕하세요" },
  { code: "german",     label: "Deutsch",              flag: "🇩🇪", script: "Hallo!" },
  { code: "russian",    label: "Русский",              flag: "🇷🇺", script: "Привет" },
  { code: "turkish",    label: "Türkçe",               flag: "🇹🇷", script: "Merhaba" },
  { code: "italian",    label: "Italiano",             flag: "🇮🇹", script: "Ciao!" },
  { code: "dutch",      label: "Nederlands",           flag: "🇳🇱", script: "Hallo!" },
  // Indian
  { code: "hindi",      label: "हिन्दी",              flag: "🇮🇳", script: "नमस्ते" },
  { code: "hinglish",   label: "Hinglish",             flag: "🇮🇳", script: "Kaise ho?" },
  { code: "punjabi",    label: "ਪੰਜਾਬੀ",             flag: "🇮🇳", script: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ" },
  { code: "gujarati",   label: "ગુજરાતી",             flag: "🇮🇳", script: "નમસ્તે" },
  { code: "marathi",    label: "मराठी",               flag: "🇮🇳", script: "नमस्कार" },
  { code: "bengali",    label: "বাংলা",               flag: "🇮🇳", script: "নমস্কার" },
  { code: "tamil",      label: "தமிழ்",               flag: "🇮🇳", script: "வணக்கம்" },
  { code: "telugu",     label: "తెలుగు",              flag: "🇮🇳", script: "నమస్కారం" },
  { code: "kannada",    label: "ಕನ್ನಡ",               flag: "🇮🇳", script: "ನಮಸ್ಕಾರ" },
  { code: "malayalam",  label: "മലയാളം",             flag: "🇮🇳", script: "നമസ്കാരം" },
  { code: "urdu",       label: "اردو",                flag: "🇵🇰", script: "السلام" },
  { code: "rajasthani", label: "Rajasthani",           flag: "🇮🇳", script: "Khamma Ghani" },
];

// ── Demo interactions for each language ────────────────────────────────────
const DEMO_INTERACTIONS: Record<string, { query: string; response: string }> = {
  hindi:      { query: "मेरी सीट कहाँ है?", response: "आपकी सीट A-120 है, जो Section A1 में है। Gate A से अंदर जाइए, Tunnel 3 पर दाएं मुड़िए। आपकी सीट Row 12 में है। अनुमानित समय: 4 मिनट। 🏟️" },
  rajasthani: { query: "Mharo seat kith hai?", response: "थारी सीट A-120 है सा! Gate A से जाओ, Tunnel 3 पर दायां मोड़ लो। थारी सीट Row 12 में मिलेगी। 4 मिनट में पहुंच जाओगे। 😊" },
  hinglish:   { query: "Mera ticket dikhao, seat kahan hai?", response: "Aapki seat A-120 hai, Section A1 mein! Gate A se andar jao, Tunnel 3 par right turn lo. 4 minute mein pahunch jaoge. Koi problem ho toh bolo! 🙌" },
  spanish:    { query: "¿Dónde está la puerta C?", response: "¡Hola! La Puerta C está al oeste del estadio, a 200m de aquí. Siga las flechas verdes de la FIFA en el suelo. ¡Llegarás en 3 minutos! 🏟️" },
  japanese:   { query: "トイレはどこですか？", response: "トイレはセクション104の後ろ、グッズショップの隣にあります。わずか2分です！車椅子対応のトイレは左の廊下にあります。🚻" },
  arabic:     { query: "أين مقعدي؟", response: "مقعدك A-120 موجود في القسم A1. ادخل من البوابة A، اتجه يميناً عند النفق 3. ستصل في 4 دقائق! مرحباً بك في كأس العالم 2026 ⚽" },
  french:     { query: "Où est la porte B?", response: "La Porte B est au nord du stade, à 150m. Suivez les flèches vertes FIFA. Vous y serez en 2 minutes! Des stewards sont disponibles pour vous aider. 🏟️" },
  punjabi:    { query: "ਮੇਰੀ ਸੀਟ ਕਿੱਥੇ ਹੈ?", response: "ਤੁਹਾਡੀ ਸੀਟ A-120 ਹੈ, Section A1 ਵਿੱਚ। Gate A ਤੋਂ ਅੰਦਰ ਜਾਓ, Tunnel 3 ਤੇ ਸੱਜੇ ਮੁੜੋ। 4 ਮਿੰਟ ਵਿੱਚ ਪਹੁੰਚ ਜਾਓਗੇ! ਸਤ ਸ੍ਰੀ ਅਕਾਲ 🙏" },
  chinese:    { query: "我的座位在哪里？", response: "您的座位A-120在A1区。从A门进入，在3号隧道右转。大约4分钟可到达！欢迎来到2026年世界杯⚽" },
  korean:     { query: "화장실은 어디 있나요?", response: "화장실은 104구역 뒤편, 상품 매장 옆에 있습니다. 약 2분 거리입니다! 장애인용 화장실은 왼쪽 복도에 있습니다. 🚻" },
  german:     { query: "Wo ist Tor B?", response: "Tor B ist im Norden des Stadions, ca. 150m von hier. Folgen Sie den grünen FIFA-Pfeilen. Sie werden in 2 Minuten dort sein! 🏟️" },
  tamil:      { query: "என் இருக்கை எங்கே?", response: "உங்கள் இருக்கை A-120, Section A1ல் உள்ளது. Gate A வழியாக உள்ளே சென்று, Tunnel 3ல் வலது புறம் திரும்புங்கள். 4 நிமிடங்களில் சேர்வீர்கள்! வணக்கம் 🙏" },
  gujarati:   { query: "મારી સીટ ક્યાં છે?", response: "તમારી સીટ A-120, Section A1 માં છે. Gate A થી અંદર જાઓ, Tunnel 3 પર જમણે વળો. 4 મિનિટ માં પહોંચી જશો! 😊" },
  english:    { query: "Where is Gate B?", response: "Gate B (North Entrance) is 150m ahead, follow the green FIFA arrows on the ground. Estimated 2 minutes walk. Stewards are available to assist. Welcome to FIFA World Cup 2026! ⚽" },
};

// ── OCR Demo Scenarios ─────────────────────────────────────────────────────
const OCR_SCENARIOS = [
  { id: "japanese_sign", label: "🇯🇵 Japanese Stadium Sign", desc: "出口・ゲートC・非常口", context: "Japanese exit and emergency sign" },
  { id: "arabic_sign",   label: "🇸🇦 Arabic Gate Sign",     desc: "البوابة D — المقاعد", context: "Arabic gate and seating sign" },
  { id: "hindi_sign",    label: "🇮🇳 Hindi Entry Sign",     desc: "प्रवेश द्वार A — सीट 1-500", context: "Hindi entrance sign" },
  { id: "menu_board",    label: "🇯🇵 Japanese Menu Board",  desc: "ベジバーガー・ナチョス", context: "Japanese menu at food stall" },
];

export const MultilingualAgent: React.FC = () => {
  const { activeRole } = useAuth();
  const [activeTab, setActiveTab] = useState<"chat" | "ocr" | "translate">("chat");
  const [inputText, setInputText] = useState("");
  const [chatResult, setChatResult] = useState<{ detected: string; response: string; intent: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [demoLang, setDemoLang] = useState<string | null>(null);

  // OCR state
  const [ocrScenario, setOcrScenario] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrTargetLang, setOcrTargetLang] = useState("English");

  // Translate state
  const [translateText, setTranslateText] = useState("");
  const [translateTarget, setTranslateTarget] = useState("Spanish");
  const [translateResult, setTranslateResult] = useState<any>(null);
  const [translateLoading, setTranslateLoading] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const handleChat = async (text?: string, langOverride?: string) => {
    const query = text || inputText;
    if (!query.trim()) return;
    setLoading(true);
    setChatResult(null);
    try {
      const res = await fetch(`${API}/api/v1/assistant/multilingual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query, user_role: activeRole || "fan", conversation_lang: langOverride })
      });
      if (res.ok) {
        const data = await res.json();
        setChatResult({ detected: data.detected_language, response: data.response, intent: data.intent });
      }
    } catch {
      // Local fallback using demo data
      const demo = langOverride ? DEMO_INTERACTIONS[langOverride] : null;
      if (demo) {
        setChatResult({ detected: langOverride?.charAt(0).toUpperCase() + langOverride!.slice(1) || "Unknown", response: demo.response, intent: "navigation" });
      } else {
        setChatResult({ detected: "English", response: "I am StadiumVerse AI — your FIFA 2026 multilingual assistant. I can detect and respond in 50+ languages and regional dialects automatically!", intent: "general" });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLang = (lang: string) => {
    setDemoLang(lang);
    const demo = DEMO_INTERACTIONS[lang];
    if (demo) {
      setInputText(demo.query);
      handleChat(demo.query, lang);
    }
  };

  const handleOCR = async (scenario: any) => {
    setOcrScenario(scenario.id);
    setOcrLoading(true);
    setOcrResult(null);
    try {
      const res = await fetch(`${API}/api/v1/assistant/ocr-translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_context: scenario.context, target_language: ocrTargetLang })
      });
      if (res.ok) {
        setOcrResult(await res.json());
      }
    } catch {
      // Offline mock data
      const MOCK: Record<string, any> = {
        japanese_sign: { extracted_text: "出口 — ゲートC — 非常口 — エスカレーター↑", translated_text: "EXIT — Gate C — Emergency Exit — Escalator ↑", source_language: "Japanese", context: "Directional sign pointing towards Gate C exit and emergency evacuation routes.", navigation_hint: "Gate C is 120m ahead. Emergency exits are marked with red arrows." },
        arabic_sign:   { extracted_text: "البوابة D — المقاعد 800-1200 — دورات المياه ←", translated_text: "Gate D — Seats 800-1200 — Restrooms ←", source_language: "Arabic", context: "Gate D directional sign. Restrooms are to the left.", navigation_hint: "If your seat is 800-1200, you're at the right gate. Restrooms 50m left." },
        hindi_sign:    { extracted_text: "प्रवेश द्वार A — सीट 1-500 — खाद्य क्षेत्र ↓", translated_text: "Entrance Gate A — Seats 1-500 — Food Court ↓", source_language: "Hindi", context: "Gate A entrance sign showing seat range and food court location.", navigation_hint: "Seats 1-500 use Gate A. Food court is one level below." },
        menu_board:    { extracted_text: "緑のピッチ食堂 — ベジバーガー ¥1200 — ナチョス ¥800 — ラップ ¥950", translated_text: "Green Pitch Eatery — Veg Burger ¥1200 — Nachos ¥800 — Wrap ¥950", source_language: "Japanese", context: "Vegetarian food stall menu.", navigation_hint: "Stall #4, Gate B Food Court. All items are vegetarian." },
      };
      setOcrResult(MOCK[scenario.id] || MOCK["japanese_sign"]);
    } finally {
      setOcrLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!translateText.trim()) return;
    setTranslateLoading(true);
    setTranslateResult(null);
    try {
      const res = await fetch(`${API}/api/v1/assistant/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: translateText, target_language: translateTarget })
      });
      if (res.ok) setTranslateResult(await res.json());
    } catch {
      setTranslateResult({ translated_text: `[${translateTarget}] ${translateText}`, detected_language: "English" });
    } finally {
      setTranslateLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-[#0a3a2d] rounded-2xl p-6 border border-border relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_right,rgba(212,175,55,0.15)_0%,transparent_70%)]" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-secondary text-xs font-black uppercase tracking-widest">
              <Globe className="w-4 h-4 animate-spin [animation-duration:8s]" />
              <span>Module 13 — Universal Multilingual AI Agent</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">🌍 Speak Any Language, Get Instant Help</h2>
            <p className="text-xs text-gray-300">Auto-detects 50+ languages & dialects • Hinglish • Rajasthani • Japanese • Arabic • and more</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {["🇮🇳", "🇪🇸", "🇯🇵", "🇸🇦", "🇧🇷", "🇰🇷", "🇨🇳", "🇩🇪", "🇫🇷", "🇷🇺"].map(f => (
              <span key={f} className="text-xl">{f}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex space-x-1 bg-muted rounded-xl p-1 border border-border">
        {([
          { id: "chat", label: "🤖 Auto Language Chat", desc: "Type in any language" },
          { id: "ocr",  label: "📷 Sign Scanner & OCR", desc: "Translate stadium signs" },
          { id: "translate", label: "🔤 Text Translator", desc: "50+ language translation" },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold transition-all text-center ${
              activeTab === tab.id
                ? "bg-primary text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <div>{tab.label}</div>
            <div className={`text-[10px] font-normal mt-0.5 ${activeTab === tab.id ? "text-gray-300" : "text-muted-foreground"}`}>{tab.desc}</div>
          </button>
        ))}
      </div>

      {/* ── TAB: AUTO LANGUAGE CHAT ── */}
      {activeTab === "chat" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Language quick-demo grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <div className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">
                Try Demo — Click a Language
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
                {SUPPORTED_LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => handleDemoLang(lang.code)}
                    className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs font-semibold transition-all text-left ${
                      demoLang === lang.code
                        ? "border-secondary bg-secondary/10 text-foreground"
                        : "border-border bg-muted/50 text-muted-foreground hover:border-primary hover:text-foreground"
                    }`}
                  >
                    <span className="text-base">{lang.flag}</span>
                    <div className="min-w-0">
                      <div className="truncate font-bold text-[11px]">{lang.label}</div>
                      <div className="text-[9px] text-muted-foreground truncate">{lang.script}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat area */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-foreground uppercase tracking-wider flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-secondary animate-pulse" />
                  <span>AI Auto-Language Response</span>
                </span>
                {chatResult && (
                  <span className="text-[9px] font-black bg-secondary/20 text-secondary px-2 py-0.5 rounded uppercase tracking-widest">
                    Detected: {chatResult.detected}
                  </span>
                )}
              </div>

              {/* Input */}
              <div className="space-y-3">
                <textarea
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleChat(); } }}
                  placeholder={"Type in ANY language...\n• मेरी सीट कहाँ है? (Hindi)\n• ¿Dónde está la puerta C? (Spanish)\n• トイレはどこですか？ (Japanese)\n• Mharo seat kith hai? (Rajasthani)"}
                  rows={5}
                  className="w-full bg-muted border-none rounded-xl p-3.5 text-xs font-medium focus:ring-1 focus:ring-primary focus:bg-card outline-none resize-none leading-relaxed"
                />
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIsRecording(!isRecording)}
                    className={`p-2.5 rounded-xl transition-all ${isRecording ? "bg-red-600 text-white animate-pulse" : "bg-muted text-muted-foreground hover:bg-secondary hover:text-primary"}`}
                    title="Voice Input (Simulation)"
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleChat()}
                    disabled={loading || !inputText.trim()}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 animate-spin text-secondary" /> : <><Sparkles className="w-4 h-4 text-secondary" /><span>Detect Language & Respond</span></>}
                  </button>
                </div>
              </div>

              {/* Response */}
              {chatResult && (
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-border rounded-xl p-4 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase font-black text-muted-foreground tracking-widest">Gemini Response</span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${
                        chatResult.intent === "emergency" ? "bg-red-500/20 text-red-500" :
                        chatResult.intent === "navigation" ? "bg-blue-500/20 text-blue-400" :
                        chatResult.intent === "food" ? "bg-amber-500/20 text-amber-500" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        Intent: {chatResult.intent}
                      </span>
                      <button className="p-1.5 bg-muted rounded-lg hover:bg-secondary hover:text-primary transition-all" title="Play Audio">
                        <Volume2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-foreground leading-relaxed">{chatResult.response}</p>
                </div>
              )}

              {!chatResult && !loading && (
                <div className="border border-dashed border-border rounded-xl p-6 text-center text-xs text-muted-foreground italic">
                  Click any language flag above or type your message to see auto-detection in action
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: OCR SIGN SCANNER ── */}
      {activeTab === "ocr" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center space-x-2">
              <Camera className="w-5 h-5 text-secondary" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">Stadium Sign Scanner</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Point your camera at any stadium sign in Japanese, Arabic, Hindi, or any language. 
              Gemini Vision extracts the text, translates it, and provides navigation guidance.
            </p>

            {/* Target language selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Translate to</label>
              <select
                value={ocrTargetLang}
                onChange={e => setOcrTargetLang(e.target.value)}
                className="w-full bg-muted border-none rounded-xl px-3 py-2 text-xs font-bold focus:ring-1 focus:ring-primary outline-none"
              >
                {["English","Spanish","French","Hindi","Arabic","Japanese","Chinese","Korean","German","Portuguese","Tamil","Gujarati","Bengali"].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            {/* Demo scenario picker */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Select Demo Image</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OCR_SCENARIOS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => handleOCR(s)}
                    disabled={ocrLoading}
                    className={`p-3 rounded-xl border text-left transition-all space-y-0.5 ${
                      ocrScenario === s.id
                        ? "border-secondary bg-secondary/10"
                        : "border-border bg-muted/30 hover:border-primary"
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground">{s.label}</div>
                    <div className="text-[9px] text-muted-foreground font-mono">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Mock camera upload */}
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center space-y-2 hover:border-primary transition-all cursor-pointer">
              <Camera className="w-8 h-8 mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground font-medium">Or upload a real image</p>
              <p className="text-[10px] text-muted-foreground">JPG, PNG up to 10MB • Live Gemini Vision OCR</p>
              <span className="text-[9px] bg-muted text-muted-foreground px-2 py-0.5 rounded">Powered by Gemini 1.5 Flash Vision</span>
            </div>
          </div>

          {/* OCR Results */}
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <span className="text-[9px] uppercase font-black text-muted-foreground tracking-widest block">OCR Extraction & Translation Result</span>

            {ocrLoading && (
              <div className="flex flex-col items-center justify-center py-16 space-y-3">
                <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-muted-foreground font-medium">Gemini Vision processing image...</span>
              </div>
            )}

            {ocrResult && !ocrLoading && (
              <div className="space-y-4 animate-fade-in">
                {/* Extracted text */}
                <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black text-muted-foreground uppercase">Original Text Extracted</span>
                    <span className="text-[9px] bg-secondary/20 text-secondary font-bold px-2 py-0.5 rounded">{ocrResult.source_language}</span>
                  </div>
                  <p className="text-base font-bold text-foreground leading-relaxed">{ocrResult.extracted_text}</p>
                </div>

                {/* Translated */}
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-border rounded-xl p-4 space-y-2">
                  <span className="text-[9px] font-black text-muted-foreground uppercase">Translation ({ocrTargetLang})</span>
                  <p className="text-sm font-extrabold text-foreground">{ocrResult.translated_text}</p>
                </div>

                {/* Context */}
                <div className="border border-border rounded-xl p-3.5 space-y-1.5">
                  <span className="text-[9px] font-black text-muted-foreground uppercase">AI Context Explanation</span>
                  <p className="text-xs text-muted-foreground leading-relaxed">{ocrResult.context}</p>
                </div>

                {/* Navigation hint */}
                {ocrResult.navigation_hint && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 space-y-1.5 flex items-start space-x-2.5">
                    <ArrowRight className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase block">Navigation Hint</span>
                      <p className="text-xs text-foreground leading-relaxed">{ocrResult.navigation_hint}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!ocrResult && !ocrLoading && (
              <div className="border border-dashed border-border rounded-xl p-10 flex flex-col items-center justify-center text-center space-y-2">
                <Globe className="w-10 h-10 text-muted-foreground opacity-40" />
                <p className="text-xs text-muted-foreground">Select a demo image scenario on the left to see OCR translation in action</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB: TEXT TRANSLATOR ── */}
      {activeTab === "translate" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center space-x-2">
              <Languages className="w-5 h-5 text-secondary" />
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wider">50+ Language Translator</h3>
            </div>
            <p className="text-xs text-muted-foreground">Type in any language. The source is auto-detected. Select a target language to translate instantly.</p>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Translate to</label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-44 overflow-y-auto">
                {SUPPORTED_LANGUAGES.filter(l => l.code !== "hinglish" && l.code !== "rajasthani").map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => setTranslateTarget(lang.label)}
                    className={`p-1.5 rounded-lg border text-center transition-all ${
                      translateTarget === lang.label
                        ? "border-secondary bg-secondary/10 text-foreground"
                        : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
                    }`}
                  >
                    <div className="text-base">{lang.flag}</div>
                    <div className="text-[8px] font-bold truncate">{lang.label.split(" ")[0]}</div>
                  </button>
                ))}
              </div>

              <textarea
                value={translateText}
                onChange={e => setTranslateText(e.target.value)}
                placeholder="Type any text in any language to translate..."
                rows={4}
                className="w-full bg-muted border-none rounded-xl p-3.5 text-xs focus:ring-1 focus:ring-primary focus:bg-card outline-none resize-none"
              />

              <button
                onClick={handleTranslate}
                disabled={translateLoading || !translateText.trim()}
                className="w-full bg-primary text-white font-bold py-2.5 rounded-xl text-xs hover:bg-primary/90 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {translateLoading ? <RefreshCw className="w-4 h-4 animate-spin text-secondary" /> : <><Languages className="w-4 h-4 text-secondary" /><span>Translate Now</span></>}
              </button>
            </div>
          </div>

          {/* Translation output */}
          <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <span className="text-[9px] uppercase font-black text-muted-foreground tracking-widest">Translation Output</span>

            {translateResult ? (
              <div className="flex-1 space-y-4">
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-border rounded-xl p-5 space-y-3">
                  <div className="flex justify-between items-center border-b border-border/50 pb-2">
                    <span className="text-[9px] bg-secondary text-primary font-black px-2 py-0.5 rounded">
                      Detected: {translateResult.detected_language}
                    </span>
                    <span className="text-[9px] text-muted-foreground">→ {translateTarget}</span>
                  </div>
                  <p className="text-lg font-extrabold text-foreground leading-relaxed italic">"{translateResult.translated_text}"</p>
                  <div className="flex items-center space-x-2 pt-2">
                    <button className="flex items-center space-x-1.5 text-[10px] bg-muted hover:bg-secondary hover:text-primary text-muted-foreground px-3 py-1.5 rounded-lg font-bold transition-all">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Play Audio</span>
                    </button>
                    <button
                      onClick={() => navigator.clipboard?.writeText(translateResult.translated_text)}
                      className="flex items-center space-x-1.5 text-[10px] bg-muted hover:bg-secondary hover:text-primary text-muted-foreground px-3 py-1.5 rounded-lg font-bold transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center border border-dashed border-border rounded-xl text-xs text-muted-foreground italic">
                Translation will appear here...
              </div>
            )}

            <div className="bg-muted p-3.5 rounded-xl border border-border text-[10px] text-muted-foreground">
              <span className="font-bold text-foreground block mb-0.5">🌏 Emergency Broadcasting</span>
              All stadium evacuation announcements broadcast automatically in the detected language of each visitor.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
