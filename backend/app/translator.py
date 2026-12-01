from langdetect import DetectorFactory, LangDetectException, detect

DetectorFactory.seed = 0

try:
    from deep_translator import GoogleTranslator
    HAS_TRANSLATOR = True
except ImportError:
    HAS_TRANSLATOR = False


def has_korean(text: str) -> bool:
    """Détecte la présence de caractères coréens (Hangul)."""
    return any("\uac00" <= ch <= "\ud7af" or "\u1100" <= ch <= "\u11ff" for ch in text)


def has_arabic(text: str) -> bool:
    """Détecte la présence de caractères arabes."""
    return any("\u0600" <= ch <= "\u06ff" for ch in text)


def detect_language(text: str) -> str:
    """Détecte 'ko', 'ar', 'fr', 'en' ou 'unknown'."""
    cleaned = text.strip()
    if not cleaned:
        return "unknown"
    if has_korean(cleaned):
        return "ko"
    if has_arabic(cleaned):
        return "ar"
    try:
        return detect(cleaned)
    except LangDetectException:
        return "unknown"


def translate_text(text: str, source: str = "auto", target: str = "en") -> str:
    """Traduit un texte vers la langue cible ('en', 'fr', 'ar', 'ko')."""
    cleaned = text.strip()
    if not cleaned or not HAS_TRANSLATOR or source == target:
        return text
    try:
        translated = GoogleTranslator(source=source, target=target).translate(cleaned)
        return translated if translated else text
    except Exception:
        return text


def prepare_question_for_model(question: str) -> tuple[str, str]:
    """
    Retourne (question_en_anglais, langue_detectee).
    Supporte FR, AR, KO et EN.
    """
    lang = detect_language(question)
    if lang in {"fr", "ar", "ko"}:
        return translate_text(question, source=lang, target="en"), lang
    return question, "en"


def format_response_for_user(answer_en: str, target_lang: str) -> str:
    """Retraduit la réponse du modèle dans la langue d'origine si nécessaire."""
    if target_lang in {"fr", "ar", "ko"}:
        return translate_text(answer_en, source="en", target=target_lang)
    return answer_en