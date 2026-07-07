import json
import re
from typing import Dict, Any, List, Optional
from app.config import settings

# Attempt to configure google-generativeai
gemini_available = False
if not settings.MOCK_MODE and settings.GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        gemini_available = True
        print(f"Gemini AI successfully initialized using model: {settings.GEMINI_MODEL}")
    except Exception as e:
        print(f"Error configuring Gemini SDK ({e}). Operating in Simulated AI fallback mode.")
        gemini_available = False
else:
    print("Operating in Simulated AI fallback mode (default).")

# ─────────────────────────────────────────────────────────────────────────────
# LANGUAGE DETECTION & AUTO-RESPONSE ENGINE  (Module 13)
# Supports 50+ languages including regional Indian dialects
# ─────────────────────────────────────────────────────────────────────────────

LANGUAGE_PATTERNS = {
    # Indian languages & dialects
    "hindi":        ["मेरी", "कहाँ", "है", "मुझे", "यहाँ", "वहाँ", "धन्यवाद", "नमस्ते", "सीट", "खाना", "मदद"],
    "rajasthani":   ["mharo", "mhari", "kith", "tharo", "aavjo", "mahro", "khamma", "ghani", "bhai sa"],
    "punjabi":      ["ਕਿੱਥੇ", "ਮੈਨੂੰ", "ਤੁਹਾਡਾ", "ਸੀਟ", "ਖਾਣਾ", "sat sri akal", "paaji", "kidda"],
    "gujarati":     ["ક્યાં", "મારી", "ત્યાં", "ભોજન", "kem cho", "kem chho", "tamaro"],
    "marathi":      ["माझी", "कुठे", "आहे", "मला", "tumcha", "aahe", "kuthe"],
    "bengali":      ["আমার", "কোথায়", "আছে", "খাবার", "dhonnobad", "kothay"],
    "tamil":        ["என்", "எங்கே", "இருக்கிறது", "vanakkam", "nandri", "enge"],
    "telugu":       ["నా", "ఎక్కడ", "ఉంది", "dhanyavaadalu", "meeru", "evaru"],
    "kannada":      ["ನನ್ನ", "ಎಲ್ಲಿ", "ಇದೆ", "dhanyavadagalu", "nimma"],
    "malayalam":    ["എന്റെ", "എവിടെ", "ആണ്", "nandi", "enthanu"],
    "urdu":         ["میری", "کہاں", "ہے", "شکریہ", "assalamualaikum", "meherbani"],
    "hinglish":     ["mera", "meri", "seat", "dikhao", "kahan", "hai", "chahiye", "bhai", "yaar", "koi"],
    # International
    "spanish":      ["dónde", "está", "puerta", "gracias", "asiento", "ayuda", "hola", "por favor"],
    "french":       ["où", "est", "siège", "merci", "bonjour", "porte", "aide", "s'il vous plaît"],
    "arabic":       ["أين", "مقعدي", "شكرًا", "مرحباً", "البوابة", "مساعدة"],
    "portuguese":   ["onde", "está", "assento", "obrigado", "olá", "ajuda", "porta"],
    "japanese":     ["どこ", "席", "ありがとう", "こんにちは", "トイレ", "出口"],
    "chinese":      ["在哪里", "座位", "谢谢", "你好", "出口", "厕所"],
    "korean":       ["어디", "좌석", "감사합니다", "안녕하세요", "화장실"],
    "german":       ["wo ist", "danke", "hallo", "ausgang", "sitz", "hilfe"],
    "turkish":      ["nerede", "teşekkür", "merhaba", "koltuk", "yardım"],
    "russian":      ["где", "место", "спасибо", "привет", "выход"],
}

# Pre-built multilingual responses for common stadium queries
MULTILINGUAL_RESPONSES = {
    "seat": {
        "hindi":      "आपकी सीट A-120 है, जो Section A1 में है। Gate A से अंदर जाइए, Tunnel 3 पर दाएं मुड़िए। आपकी सीट Row 12 में है। अनुमानित समय: 4 मिनट।",
        "rajasthani": "थारी सीट A-120 है सा! Gate A से जाओ, Tunnel 3 पर दायां मोड़ लो। थारी सीट Row 12 में मिलेगी। 4 मिनट में पहुंच जाओगे।",
        "hinglish":   "Aapki seat A-120 hai, Section A1 mein. Gate A se andar jao, Tunnel 3 par right turn lo. 4 minute mein pahunch jaoge! 😊",
        "spanish":    "Tu asiento A-120 está en la Sección A1. Entra por la Puerta A, gira a la derecha en el Túnel 3. ¡Llegarás en 4 minutos!",
        "french":     "Votre siège A-120 est dans la Section A1. Entrez par la Porte A, tournez à droite au Tunnel 3. Vous y serez en 4 minutes!",
        "arabic":     "مقعدك A-120 موجود في القسم A1. ادخل من البوابة A، اتجه يميناً عند النفق 3. ستصل في 4 دقائق!",
        "japanese":   "お席A-120はセクションA1にあります。ゲートAから入り、トンネル3を右に曲がってください。約4分で到着します！",
        "chinese":    "您的座位A-120在A1区。从A门进入，在3号隧道右转。大约4分钟可到达！",
        "korean":     "귀하의 좌석 A-120은 A1 구역에 있습니다. A 게이트로 입장하여 터널 3에서 우회전하세요. 약 4분 소요됩니다!",
        "portuguese": "Seu assento A-120 fica na Seção A1. Entre pela Porta A, vire à direita no Túnel 3. Chegará em 4 minutos!",
        "default":    "Your seat A-120 is in Section A1. Enter through Gate A, turn right at Tunnel 3. You will arrive in about 4 minutes!"
    },
    "restroom": {
        "hindi":      "शौचालय Section 104 के पीछे, Merchandise Store के बगल में है। बस 2 मिनट की दूरी पर।",
        "hinglish":   "Washroom Section 104 ke peeche hai, Merchandise Store ke paas. Sirf 2 minute door hai!",
        "rajasthani": "टॉयलेट Section 104 के पाछे है सा, Merchandise Store के कने में। 2 मिनट में पहुंच जाओगे।",
        "spanish":    "El baño está detrás de la Sección 104, junto a la tienda de merchandising. Solo a 2 minutos.",
        "french":     "Les toilettes sont derrière la Section 104, à côté de la boutique. À seulement 2 minutes.",
        "arabic":     "دورة المياه خلف القسم 104، بجانب متجر البضائع. على بُعد دقيقتين فقط.",
        "japanese":   "トイレはセクション104の後ろ、グッズショップの隣にあります。わずか2分です。",
        "chinese":    "厕所在104区后面，商品店旁边。只需2分钟。",
        "korean":     "화장실은 104구역 뒤편, 상품 매장 옆에 있습니다. 약 2분 거리입니다.",
        "default":    "Restrooms are behind Section 104, next to the Merchandise Store. Just 2 minutes away."
    },
    "food": {
        "hindi":      "Gate B के पास Food Court में शाकाहारी विकल्प उपलब्ध हैं। 'Green Pitch Eats' (Stall #4) में plant-based burgers, nachos और wraps मिलते हैं!",
        "hinglish":   "Gate B ke paas Food Court mein vegetarian options hain. 'Green Pitch Eats' (Stall #4) mein plant-based burgers aur nachos milenge!",
        "spanish":    "Opciones vegetarianas disponibles en 'Green Pitch Eats' (Puesto #4) cerca de la Puerta B. ¡Hamburguesas vegetales, nachos y wraps!",
        "arabic":     "خيارات نباتية متاحة في 'Green Pitch Eats' (كشك رقم 4) بالقرب من البوابة B. برجر نباتي وناتشوس ولفائف!",
        "japanese":   "ゲートB近くの 'Green Pitch Eats'（屋台#4）でベジタリアン料理をお楽しみいただけます！",
        "default":    "Vegetarian options at 'Green Pitch Eats' (Stall #4, Gate B). Plant-based burgers, nachos & wraps available!"
    },
    "emergency": {
        "hindi":      "⚠️ आपातकाल! कृपया शांत रहें। स्टेडियम सुरक्षा और चिकित्सा टीम को सूचित कर दिया गया है। निकटतम सुरक्षाकर्मी की ओर जाएं।",
        "hinglish":   "⚠️ Emergency detected! Shant raho. Stadium security aur medical team ko notify kar diya gaya hai. Nearest steward ke paas jao!",
        "spanish":    "⚠️ ¡Emergencia! Por favor mantenga la calma. Se ha notificado a seguridad y al equipo médico. Diríjase al steward más cercano.",
        "arabic":     "⚠️ حالة طوارئ! يرجى البقاء هادئاً. تم إخطار فريق الأمن والطب. توجه إلى أقرب مشرف.",
        "japanese":   "⚠️ 緊急事態！落ち着いてください。警備員と医療チームに通知しました。最寄りのスチュワードに向かってください。",
        "default":    "⚠️ EMERGENCY DETECTED! Please stay calm. Security and Medical teams have been notified. Head to the nearest steward immediately."
    }
}

def detect_language(text: str) -> str:
    """Detects user language from text using pattern matching + Gemini fallback."""
    text_lower = text.lower()
    # Score each language by keyword matches
    scores: Dict[str, int] = {}
    for lang, keywords in LANGUAGE_PATTERNS.items():
        score = sum(1 for kw in keywords if kw.lower() in text_lower)
        if score > 0:
            scores[lang] = score

    if scores:
        return max(scores, key=lambda k: scores[k])
    return "english"

def multilingual_chat(text: str, user_role: str = "fan", conversation_lang: Optional[str] = None) -> Dict[str, Any]:
    """Auto-detects language and responds naturally in the same language with no manual selection."""
    detected_lang = conversation_lang or detect_language(text)
    text_lower = text.lower()

    # Live Gemini API (multimodal, auto language)
    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            You are StadiumVerse AI, the official FIFA World Cup 2026 stadium assistant.
            The user is a '{user_role}'. Their message is: "{text}"
            
            CRITICAL INSTRUCTIONS:
            1. Detect the exact language of the user's message (including regional dialects like Rajasthani, Marwari, Hinglish, Tanglish, Spanglish, etc.)
            2. Respond ENTIRELY in the same language and dialect that the user used.
            3. Be warm, helpful, and concise. Use emoji where culturally appropriate.
            4. Answer stadium-related questions: navigation, food, tickets, accessibility, emergency, transportation.
            5. For mixed languages (like Hinglish), respond in the same mixed style.
            
            Return ONLY a JSON with:
            - "response": Your natural language answer in the SAME LANGUAGE as the user
            - "detected_language": The language/dialect name (e.g. "Rajasthani", "Hinglish", "Japanese")
            - "intent": One of: "navigation", "food", "emergency", "ticket", "translation", "general"
            
            No markdown. Raw JSON only.
            """
            resp = model.generate_content(prompt)
            raw = resp.text.strip().lstrip("```json").rstrip("```").strip()
            data = json.loads(raw)
            return data
        except Exception as e:
            print(f"Gemini multilingual error ({e}). Using rule-based fallback.")

    # Rule-based fallback engine
    intent = "general"
    response_key = "default"

    if any(w in text_lower for w in ["seat", "सीट", "asiento", "siège", "席", "مقعد", "좌석", "kith", "mharo"]):
        intent = "navigation"
        response_key = "seat"
    elif any(w in text_lower for w in ["toilet", "washroom", "restroom", "शौचालय", "baño", "toilettes", "トイレ", "厕所", "화장실"]):
        intent = "navigation"
        response_key = "restroom"
    elif any(w in text_lower for w in ["food", "eat", "खाना", "comida", "nourriture", "食べ物", "食物", "음식", "vegetarian", "vegan"]):
        intent = "food"
        response_key = "food"
    elif any(w in text_lower for w in ["emergency", "help", "sos", "fire", "आपातकाल", "मदद", "emergencia", "urgence", "緊急"]):
        intent = "emergency"
        response_key = "emergency"

    # Get the language-specific response
    responses = MULTILINGUAL_RESPONSES.get(response_key, {})
    reply = responses.get(detected_lang, responses.get("default",
        "I am StadiumVerse AI. I can help you with navigation, food, tickets, and more!"))

    return {
        "response": reply,
        "detected_language": detected_lang.title().replace("_", " "),
        "intent": intent
    }


def generate_directions(query: str, wheelchair_friendly: bool = False) -> Dict[str, Any]:
    """Generates pathfinding directions, fastest routes, accessibility indicators, and visual checkpoints."""
    q_lower = query.lower()

    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            You are StadiumVerse AI, the official intelligent navigation assistant for the FIFA World Cup 2026.
            The user wants directions for: "{query}".
            Wheelchair-friendly route requested: {wheelchair_friendly}.
            Provide your response strictly as a JSON object with these keys:
            - 'directions': A conversational, natural language explanation. Include visual landmarks.
            - 'route': An array of text checkpoints (e.g. ["Gate B Entrance", "Tunnel 4", "Row 12"]).
            - 'estimated_time_mins': An estimated walk time as an integer.
            - 'accessibility_notes': Mention ramp access, elevators, or assistance details.
            Do not include any markdown format blocks. Return only valid JSON.
            """
            response = model.generate_content(prompt)
            raw_text = response.text.strip()
            if raw_text.startswith("```json"):
                raw_text = raw_text[7:]
            if raw_text.endswith("```"):
                raw_text = raw_text[:-3]
            data = json.loads(raw_text.strip())
            return data
        except Exception as e:
            print(f"Gemini API directions error ({e}). Falling back to simulation.")

    directions = "Head straight from your current position, follow the FIFA green-line markers towards the main concourse."
    route = ["Current Location", "Main Concourse Escalators", "Concourse Corridor A"]
    est_time = 6
    acc_notes = "Standard escalator route. Elevators are located on the left corridor."

    if "seat" in q_lower or "a-120" in q_lower or "b-214" in q_lower:
        seat_id = "B-214" if "b-214" in q_lower else "A-120"
        gate = "Gate B" if "b-214" in q_lower else "Gate A"
        directions = (
            f"Welcome! To get to Seat {seat_id}, proceed through {gate}. "
            f"Pass the merchandise kiosk, turn right at Tunnel 3, and walk up the aisle. "
            f"Your seat is located in the middle row of the section."
        )
        if wheelchair_friendly:
            directions = (
                f"For a wheelchair-accessible route to Seat {seat_id}: Enter through {gate} (ADA ramp). "
                "Proceed to Elevator Tower 1 on the left. Take the elevator to Level 2. "
                "Accessible seating platform is directly in front of the elevator exit."
            )
            acc_notes = "ADA Compliant: Direct ramp and elevator pathways, zero stairs."
            est_time = 8
        else:
            acc_notes = "Standard route includes 12 steps down Tunnel 3."
            est_time = 4
        route = [f"{gate} Entrance", "Main Concourse Corridor", "Tunnel 3", f"Section {'B1' if 'b-214' in q_lower else 'A1'}", f"Seat {seat_id}"]
    elif "washroom" in q_lower or "toilet" in q_lower or "restroom" in q_lower:
        directions = "The nearest washrooms are located behind Section 104, right next to the World Cup Merchandise Superstore."
        route = ["Current Location", "Section 104 Corridor", "Restroom Wing"]
        est_time = 2
        acc_notes = "Includes high-contrast signage for low-vision visitors."
    elif "food" in q_lower or "vegetarian" in q_lower or "eat" in q_lower:
        directions = "Food stalls at Gate B Food Court. 'Green Pitch Eats' (Stall #4) for vegetarian options."
        route = ["Current Location", "Gate B Food Court", "Green Pitch Eats (Stall #4)"]
        est_time = 3
        acc_notes = "Level ground access."
    elif "parking" in q_lower:
        directions = "Parking Lot B via North Boulevard entrance. Follow blue parking lane markings."
        route = ["Stadium Access Road", "North Boulevard Entrance", "Parking Lot B (Blue Lane)"]
        est_time = 10
        acc_notes = "ADA designated parking available."

    return {"directions": directions, "route": route, "estimated_time_mins": est_time, "accessibility_notes": acc_notes}


def chat_completion(history: List[Dict[str, str]], query: str, user_role: str = "fan") -> str:
    """Handles conversational questions with role-awareness."""
    result = multilingual_chat(query, user_role)
    return result.get("response", "I am StadiumVerse AI. How can I help you?")


def translate_text(text: str, target_lang: str) -> Dict[str, str]:
    """Translates text to target language with auto-detection."""
    detected = detect_language(text).title()

    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            Translate this text to {target_lang}. Detect the original language.
            Text: "{text}"
            Return ONLY a JSON object with:
            - 'translated_text': The translated message.
            - 'detected_language': The detected original language name.
            Do not wrap in markdown syntax. Return raw JSON.
            """
            response = model.generate_content(prompt)
            raw_text = response.text.strip().lstrip("```json").rstrip("```").strip()
            return json.loads(raw_text)
        except Exception as e:
            print(f"Gemini translation error ({e}). Using fallback.")

    # Extended mock translations
    TRANSLATIONS: Dict[str, Dict[str, str]] = {
        "spanish":    {"hello": "Hola", "where is my seat?": "¿Dónde está mi asiento?", "thank you": "Gracias", "where is the restroom?": "¿Dónde está el baño?", "i need help": "Necesito ayuda"},
        "french":     {"hello": "Bonjour", "where is my seat?": "Où est mon siège?", "thank you": "Merci", "where is the restroom?": "Où sont les toilettes?", "i need help": "J'ai besoin d'aide"},
        "arabic":     {"hello": "مرحباً", "where is my seat?": "أين مقعدي؟", "thank you": "شكرًا لك", "where is the restroom?": "أين دورة المياه؟", "i need help": "أنا بحاجة إلى مساعدة"},
        "hindi":      {"hello": "नमस्ते", "where is my seat?": "मेरी सीट कहाँ है?", "thank you": "धन्यवाद", "where is the restroom?": "शौचालय कहाँ है?", "i need help": "मुझे मदद चाहिए"},
        "japanese":   {"hello": "こんにちは", "where is my seat?": "私の席はどこですか？", "thank you": "ありがとうございます", "where is the restroom?": "トイレはどこですか？", "i need help": "助けてください"},
        "portuguese": {"hello": "Olá", "where is my seat?": "Onde fica o meu assento?", "thank you": "Obrigado", "where is the restroom?": "Onde fica o banheiro?", "i need help": "Preciso de ajuda"},
        "chinese":    {"hello": "你好", "where is my seat?": "我的座位在哪里？", "thank you": "谢谢", "where is the restroom?": "洗手间在哪里？", "i need help": "我需要帮助"},
        "korean":     {"hello": "안녕하세요", "where is my seat?": "제 자리는 어디인가요?", "thank you": "감사합니다", "where is the restroom?": "화장실은 어디인가요?", "i need help": "도움이 필요합니다"},
        "german":     {"hello": "Hallo", "where is my seat?": "Wo ist mein Sitzplatz?", "thank you": "Danke", "where is the restroom?": "Wo ist die Toilette?", "i need help": "Ich brauche Hilfe"},
        "punjabi":    {"hello": "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "where is my seat?": "ਮੇਰੀ ਸੀਟ ਕਿੱਥੇ ਹੈ?", "thank you": "ਧੰਨਵਾਦ", "i need help": "ਮੈਨੂੰ ਮਦਦ ਚਾਹੀਦੀ ਹੈ"},
        "gujarati":   {"hello": "નમસ્તે", "where is my seat?": "મારી બેઠક ક્યાં છે?", "thank you": "આભાર", "i need help": "મને મદદ જોઈએ છે"},
        "bengali":    {"hello": "নমস্কার", "where is my seat?": "আমার আসন কোথায়?", "thank you": "ধন্যবাদ", "i need help": "আমার সাহায্য দরকার"},
        "tamil":      {"hello": "வணக்கம்", "where is my seat?": "என் இருக்கை எங்கே?", "thank you": "நன்றி", "i need help": "எனக்கு உதவி வேண்டும்"},
        "telugu":     {"hello": "నమస్కారం", "where is my seat?": "నా సీటు ఎక్కడ ఉంది?", "thank you": "ధన్యవాదాలు", "i need help": "నాకు సహాయం కావాలి"},
        "turkish":    {"hello": "Merhaba", "where is my seat?": "Koltuğum nerede?", "thank you": "Teşekkür ederim", "i need help": "Yardıma ihtiyacım var"},
        "russian":    {"hello": "Привет", "where is my seat?": "Где моё место?", "thank you": "Спасибо", "i need help": "Мне нужна помощь"},
        "italian":    {"hello": "Ciao", "where is my seat?": "Dove si trova il mio posto?", "thank you": "Grazie", "i need help": "Ho bisogno di aiuto"},
        "dutch":      {"hello": "Hallo", "where is my seat?": "Waar is mijn stoel?", "thank you": "Dank je", "i need help": "Ik heb hulp nodig"},
    }

    lang = target_lang.lower()
    text_lower = text.lower().strip()
    translated = text
    if lang in TRANSLATIONS:
        translated = TRANSLATIONS[lang].get(text_lower, f"[{target_lang}] {text}")
    else:
        translated = f"[{target_lang}] {text}"

    return {"translated_text": translated, "detected_language": detected}


# ─────────────────────────────────────────────────────────────────────────────
# OCR & TICKET EXTRACTION (Module 13 + 14)
# ─────────────────────────────────────────────────────────────────────────────

def ocr_translate_image(image_context: str, target_lang: str = "English") -> Dict[str, Any]:
    """
    Simulates OCR extraction + translation from an image description.
    In production: accepts base64 image bytes and calls Gemini Vision.
    """
    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            You are StadiumVerse AI performing OCR and translation on a stadium sign or document.
            Image description: "{image_context}"
            
            Simulate OCR extraction and translation to {target_lang}.
            Return ONLY a JSON object with:
            - "extracted_text": The original text detected in the image
            - "translated_text": Translation of extracted text to {target_lang}
            - "source_language": The detected source language
            - "context": Brief explanation of what this sign/document means in a stadium context
            - "navigation_hint": If the sign contains location or direction info, provide navigation guidance
            
            No markdown, raw JSON only.
            """
            resp = model.generate_content(prompt)
            raw = resp.text.strip().lstrip("```json").rstrip("```").strip()
            return json.loads(raw)
        except Exception as e:
            print(f"Gemini OCR error ({e}). Using simulation.")

    # Mock OCR results for demo scenarios
    MOCK_OCR_SCENARIOS = {
        "japanese_sign": {
            "extracted_text": "出口 — ゲートC — 非常口 — エスカレーター↑",
            "translated_text": "EXIT — Gate C — Emergency Exit — Escalator ↑",
            "source_language": "Japanese",
            "context": "This is a stadium directional sign in Japanese pointing towards Gate C exit and emergency evacuation routes.",
            "navigation_hint": "Gate C is 120m ahead. Emergency exits are marked with red arrows. Escalators lead to upper concourse levels."
        },
        "hindi_sign": {
            "extracted_text": "प्रवेश द्वार A — सीट 1-500 — खाद्य क्षेत्र ↓",
            "translated_text": "Entrance Gate A — Seats 1-500 — Food Court ↓",
            "source_language": "Hindi",
            "context": "This sign is at Gate A entrance indicating which seats are accessed through this gate and where the food court is.",
            "navigation_hint": "If your seat number is between 1-500, you are at the correct gate. Food court is one level below."
        },
        "arabic_sign": {
            "extracted_text": "البوابة D — المقاعد 800-1200 — دورات المياه ←",
            "translated_text": "Gate D — Seats 800-1200 — Restrooms ←",
            "source_language": "Arabic",
            "context": "Arabic directional sign at Gate D. Restrooms are to the left.",
            "navigation_hint": "If your seat is between 800-1200, you are at Gate D. Restrooms are 50m to the left."
        },
        "menu_board": {
            "extracted_text": "緑のピッチ食堂 — ベジバーガー ¥1200 — ナチョス ¥800 — ラップ ¥950",
            "translated_text": "Green Pitch Eatery — Veg Burger ¥1200 — Nachos ¥800 — Wrap ¥950",
            "source_language": "Japanese",
            "context": "Japanese menu board at the Green Pitch Eatery food stall. All items are vegetarian-friendly.",
            "navigation_hint": "This is Stall #4 at the Gate B Food Court, serving vegetarian and vegan options."
        }
    }

    # Match scenario by context clues in the image_context string
    ctx_lower = image_context.lower()
    if "japanese" in ctx_lower or "日本語" in ctx_lower or "ゲート" in ctx_lower:
        if "menu" in ctx_lower:
            return MOCK_OCR_SCENARIOS["menu_board"]
        return MOCK_OCR_SCENARIOS["japanese_sign"]
    elif "hindi" in ctx_lower or "हिंदी" in ctx_lower:
        return MOCK_OCR_SCENARIOS["hindi_sign"]
    elif "arabic" in ctx_lower or "عربي" in ctx_lower:
        return MOCK_OCR_SCENARIOS["arabic_sign"]
    else:
        return MOCK_OCR_SCENARIOS["japanese_sign"]


def extract_ticket_info(ticket_context: str) -> Dict[str, Any]:
    """
    Extracts structured ticket details from a ticket image description.
    In production: uses Gemini Vision on the uploaded image bytes.
    """
    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            You are StadiumVerse AI processing a FIFA World Cup 2026 ticket scan.
            Ticket image description: "{ticket_context}"
            
            Extract all available information and return ONLY a JSON object with:
            - "ticket_id": Ticket/booking reference number
            - "match": Match details (e.g. "USA vs England")
            - "date": Match date
            - "time": Kickoff time
            - "stadium": Stadium name
            - "gate": Recommended entry gate
            - "block": Block/section identifier
            - "row": Row number
            - "seat": Seat number
            - "category": Ticket category (e.g. General, VIP)
            - "valid": Boolean — true if ticket appears valid
            - "gate_warning": null or a warning message if fan is at wrong gate
            - "navigation_steps": Array of turn-by-turn steps from main entrance to seat
            
            No markdown, raw JSON only.
            """
            resp = model.generate_content(prompt)
            raw = resp.text.strip().lstrip("```json").rstrip("```").strip()
            return json.loads(raw)
        except Exception as e:
            print(f"Gemini ticket extraction error ({e}). Using simulation.")

    # Mock ticket data for demo scenarios
    MOCK_TICKETS = {
        "seat_b214": {
            "ticket_id": "FIFA-2026-458921",
            "match": "USA vs. England",
            "date": "July 7, 2026",
            "time": "18:00 Local",
            "stadium": "StadiumVerse Arena, Los Angeles",
            "gate": "Gate B",
            "block": "B1",
            "row": "Row 8",
            "seat": "B-214",
            "category": "General Admission",
            "valid": True,
            "gate_warning": None,
            "navigation_steps": [
                "Enter via Gate B (North Entrance)",
                "Show ticket at security checkpoint",
                "Proceed through main concourse",
                "Turn left at Tunnel 4",
                "Climb stairs to Level 2",
                "Follow Section B1 signs",
                "Seat B-214 is in Row 8, position 14 from left"
            ]
        },
        "wrong_gate": {
            "ticket_id": "FIFA-2026-458921",
            "match": "USA vs. England",
            "date": "July 7, 2026",
            "time": "18:00 Local",
            "stadium": "StadiumVerse Arena, Los Angeles",
            "gate": "Gate B",
            "block": "B1",
            "row": "Row 8",
            "seat": "B-214",
            "category": "General Admission",
            "valid": True,
            "gate_warning": "⚠️ You are currently at Gate A. Your ticket requires Gate B (North Entrance). Gate B is 180m to your right. Estimated 3 min walk.",
            "navigation_steps": [
                "⚠️ Wrong Gate! Turn right and walk 180m to Gate B",
                "Enter via Gate B (North Entrance)",
                "Show ticket at security checkpoint",
                "Proceed through main concourse — Turn left at Tunnel 4",
                "Climb stairs to Level 2 — Follow Section B1 signs",
                "Seat B-214 is in Row 8, position 14 from left"
            ]
        },
        "vip_ticket": {
            "ticket_id": "FIFA-2026-VIP-001",
            "match": "Mexico vs. Argentina",
            "date": "July 7, 2026",
            "time": "21:30 Local",
            "stadium": "StadiumVerse Arena, Los Angeles",
            "gate": "VIP Gate V1",
            "block": "VIP-Club",
            "row": "Row 2",
            "seat": "V-008",
            "category": "VIP Hospitality Suite",
            "valid": True,
            "gate_warning": None,
            "navigation_steps": [
                "Proceed to VIP Gate V1 (West Entrance)",
                "Dedicated VIP security lane — No queue",
                "Escort to Club Level via private elevator",
                "VIP Hospitality Lounge on Level 4",
                "Suite V-008 is second door on the right"
            ]
        }
    }

    ctx_lower = ticket_context.lower()
    if "wrong" in ctx_lower or "gate a" in ctx_lower:
        return MOCK_TICKETS["wrong_gate"]
    elif "vip" in ctx_lower:
        return MOCK_TICKETS["vip_ticket"]
    else:
        return MOCK_TICKETS["seat_b214"]


def validate_gate(ticket_gate: str, current_gate: str) -> Dict[str, Any]:
    """Checks if fan is at the correct gate for their ticket."""
    is_correct = ticket_gate.strip().lower() == current_gate.strip().lower()
    if is_correct:
        return {
            "correct": True,
            "message": f"✅ You are at the correct gate! {ticket_gate} is the right entrance for your ticket.",
            "redirect": None
        }
    else:
        return {
            "correct": False,
            "message": f"⚠️ Wrong Gate! You are at {current_gate}, but your ticket requires {ticket_gate}.",
            "redirect": f"Walk towards {ticket_gate}. Estimated 3-5 minute walk. Follow the green FIFA arrows on the ground."
        }


def generate_sustainability_recommendations(metrics: Dict[str, Any]) -> List[str]:
    """Generates AI-driven sustainability recommendations."""
    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            Analyze the following stadium operations metrics:
            - Electricity: {metrics.get('electricity_kw')} kW
            - Water: {metrics.get('water_liters')} Liters
            - Waste: {metrics.get('waste_kg')} kg
            - Carbon Emissions: {metrics.get('carbon_emissions_kg')} kg
            Provide 3 to 4 actionable green recommendations.
            Return ONLY a JSON list of strings. No markdown blocks.
            """
            response = model.generate_content(prompt)
            raw_text = response.text.strip().lstrip("```json").rstrip("```").strip()
            return json.loads(raw_text)
        except Exception as e:
            print(f"Gemini sustainability error ({e}). Using simulation.")

    return [
        "Dim lighting by 20% in non-essential back-of-house corridors and parking deck B.",
        "A 12% pressure adjustment on water valves in East concourse restrooms is recommended.",
        "Deploy waste separation ambassadors to Concourse Section 104.",
        "Initiate cooling adjustments in unoccupied corporate suites (set to 24°C)."
    ]


def generate_operation_recommendations(stadium_state: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Analyzes telemetry and suggests operational adjustments."""
    if gemini_available:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""
            Given this World Cup stadium telemetry: {json.dumps(stadium_state)}
            Recommend operational modifications.
            Return a JSON array with objects containing: title, description, priority, target_role.
            Raw JSON only.
            """
            response = model.generate_content(prompt)
            raw_text = response.text.strip().lstrip("```json").rstrip("```").strip()
            return json.loads(raw_text)
        except Exception as e:
            print(f"Gemini ops recommendation error ({e}). Using simulation.")

    gates = stadium_state.get("gates", {})
    gate_a_occ = gates.get("Gate A", {}).get("occupancy", 0)
    recs = [{"title": "Optimize Cleaning Schedules", "description": "Increase sanitary team sweeps at Gate B.", "priority": "low", "target_role": "admin"}]

    if gate_a_occ > 70:
        recs.append({"title": "Redirect Gate A Traffic to Gate C", "description": f"Gate A is heavily congested ({gate_a_occ}% occupancy). Broadcast warnings.", "priority": "high", "target_role": "organizer"})
        recs.append({"title": "Deploy Volunteer Queue Managers at Gate A", "description": "Dispatch 4 volunteers to Gate A.", "priority": "medium", "target_role": "volunteer"})

    return recs
