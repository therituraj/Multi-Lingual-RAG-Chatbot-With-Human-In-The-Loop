"""Question normalisation and lightweight language detection."""
import hashlib
import re
import unicodedata

_EDGE_PUNCTUATION = "?!.,;:\"'()[]…।॥؟،“”‘’"

# (first code point, last code point, language code). Hindi and Marathi share a
# script, as do Bengali and Assamese; the more widely spoken language is used.
_SCRIPTS = [
    (0x0900, 0x097F, "hi"),
    (0x0980, 0x09FF, "bn"),
    (0x0A00, 0x0A7F, "pa"),
    (0x0A80, 0x0AFF, "gu"),
    (0x0B00, 0x0B7F, "or"),
    (0x0B80, 0x0BFF, "ta"),
    (0x0C00, 0x0C7F, "te"),
    (0x0C80, 0x0CFF, "kn"),
    (0x0D00, 0x0D7F, "ml"),
    (0x0600, 0x06FF, "ur"),
]

LANGUAGE_NAMES = {
    "en": "English / Latin script",
    "hi": "Hindi / Marathi",
    "bn": "Bengali",
    "pa": "Punjabi",
    "gu": "Gujarati",
    "or": "Odia",
    "ta": "Tamil",
    "te": "Telugu",
    "kn": "Kannada",
    "ml": "Malayalam",
    "ur": "Urdu",
}

_ESCALATION_MESSAGES = {
    "en": "I've passed your question to our team, and their reply will appear here.",
    "hi": "मैंने आपका प्रश्न हमारी टीम को भेज दिया है, उनका उत्तर यहीं दिखाई देगा।",
    "bn": "আমি আপনার প্রশ্নটি আমাদের টিমের কাছে পাঠিয়েছি, তাদের উত্তর এখানেই দেখা যাবে।",
    "pa": "ਮੈਂ ਤੁਹਾਡਾ ਸਵਾਲ ਸਾਡੀ ਟੀਮ ਨੂੰ ਭੇਜ ਦਿੱਤਾ ਹੈ, ਉਨ੍ਹਾਂ ਦਾ ਜਵਾਬ ਇੱਥੇ ਹੀ ਦਿਖਾਈ ਦੇਵੇਗਾ।",
    "gu": "મેં તમારો પ્રશ્ન અમારી ટીમને મોકલ્યો છે, તેમનો જવાબ અહીં દેખાશે.",
    "ta": "உங்கள் கேள்வியை எங்கள் குழுவிற்கு அனுப்பியுள்ளேன், அவர்களின் பதில் இங்கே தோன்றும்.",
    "te": "మీ ప్రశ్నను మా బృందానికి పంపాను, వారి సమాధానం ఇక్కడే కనిపిస్తుంది.",
    "kn": "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಿದ್ದೇನೆ, ಅವರ ಉತ್ತರ ಇಲ್ಲಿಯೇ ಕಾಣಿಸುತ್ತದೆ.",
    "ml": "നിങ്ങളുടെ ചോദ്യം ഞങ്ങളുടെ ടീമിന് അയച്ചിട്ടുണ്ട്, അവരുടെ മറുപടി ഇവിടെ കാണാം.",
}


def normalize_question(text: str) -> str:
    """Fold case, spacing and surrounding punctuation, but keep the words.

    Punctuation inside or attached to a word (B.Tech, C++) is kept, because
    dropping it can turn one question into a different one.
    """
    folded = unicodedata.normalize("NFKC", text).casefold()
    words = (word.strip(_EDGE_PUNCTUATION) for word in folded.split())
    return " ".join(word for word in words if word)


def question_key(text: str) -> str:
    return hashlib.sha256(normalize_question(text).encode()).hexdigest()


def _count_letters(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for char in text:
        code_point = ord(char)
        for first, last, code in _SCRIPTS:
            if first <= code_point <= last:
                counts[code] = counts.get(code, 0) + 1
                break
        else:
            if char.isalpha():
                counts["en"] = counts.get("en", 0) + 1
    return counts


def detect_language(text: str) -> str:
    """Guess the language from the script most of the letters belong to."""
    counts = _count_letters(text)
    return max(counts, key=counts.get) if counts else "en"


def same_script(answer: str, question: str) -> bool:
    """Whether an answer is written in the script of its question.

    Only part of the letters must match, because names and course codes such
    as "B.Tech CSE" stay in Latin letters in an answer in any language.
    """
    counts = _count_letters(re.sub(r"\S+(?:://|@)\S+", "", answer))
    total = sum(counts.values())
    return total == 0 or counts.get(detect_language(question), 0) / total >= 0.3


def escalation_message(language: str) -> str:
    return _ESCALATION_MESSAGES.get(language, _ESCALATION_MESSAGES["en"])
