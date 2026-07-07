from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Optional
from app.services.gemini import multilingual_chat, translate_text, ocr_translate_image

router = APIRouter()

class Message(BaseModel):
    role: str
    parts: str

class ChatRequest(BaseModel):
    query: str
    history: List[Message]
    user_role: str = "fan"
    detected_language: Optional[str] = None  # Optional: carry detected lang across turns

class TranslateRequest(BaseModel):
    text: str
    target_language: str

class MultilingualChatRequest(BaseModel):
    text: str
    user_role: str = "fan"
    conversation_lang: Optional[str] = None  # Persist detected language across session

class OCRTranslateRequest(BaseModel):
    image_context: str   # Image description or simulated OCR text
    target_language: str = "English"

@router.post("/chat")
def get_chat_response(payload: ChatRequest):
    """Smart multilingual chat — auto-detects language, responds in same language."""
    result = multilingual_chat(payload.query, payload.user_role, payload.detected_language)
    return {
        "response": result.get("response"),
        "detected_language": result.get("detected_language"),
        "intent": result.get("intent", "general")
    }

@router.post("/multilingual")
def multilingual_endpoint(payload: MultilingualChatRequest):
    """
    Universal Multilingual AI Agent — Module 13.
    Automatically detects language/dialect (incl. Hinglish, Rajasthani, etc.)
    and responds naturally in the same language.
    """
    result = multilingual_chat(payload.text, payload.user_role, payload.conversation_lang)
    return result

@router.post("/translate")
def translate_message(payload: TranslateRequest):
    """Translates message to target language with auto source detection."""
    return translate_text(payload.text, payload.target_language)

@router.post("/ocr-translate")
def ocr_translate(payload: OCRTranslateRequest):
    """
    OCR + Translation — Module 13.
    Extracts text from uploaded image description (simulated OCR via Gemini Vision).
    """
    return ocr_translate_image(payload.image_context, payload.target_language)

@router.post("/voice-translate")
def voice_translate_message(payload: TranslateRequest):
    """Mocks voice pipeline (Speech-to-Text → Translate → Text-to-Speech)."""
    translation = translate_text(payload.text, payload.target_language)
    return {
        "original_text": payload.text,
        "translated_text": translation["translated_text"],
        "detected_language": translation["detected_language"],
        "audio_url": f"https://api.stadiumverse.com/v1/tts?text={translation['translated_text']}&lang={payload.target_language}",
        "phonetic_hint": f"Pronunciation guide for: {translation['translated_text']}"
    }
